"""API tests for Quick Questions, Negotiation and the hand-off to contract + Khalti.

Needs a disposable PostgreSQL database (it is wiped):

    TEST_DATABASE_URL=postgresql+psycopg://user:pass@localhost/creatorhub_test \
        python -m pytest tests

Khalti's two network calls are faked; everything else is the real app.
"""
import os
from datetime import datetime, timedelta, timezone

import pytest

TEST_URL = os.getenv("TEST_DATABASE_URL")
if not TEST_URL:
    pytest.skip("set TEST_DATABASE_URL to a disposable PostgreSQL database", allow_module_level=True)
os.environ["DATABASE_URL"] = TEST_URL

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.auth import create_access_token, hash_password  # noqa: E402
from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Application, Campaign, Notification, User  # noqa: E402
from app.models.campaign import CampaignStatus  # noqa: E402
from app.routes import contracts, payments  # noqa: E402


@pytest.fixture()
def client():
    with engine.begin() as connection:
        connection.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public"))
    Base.metadata.create_all(engine)
    with TestClient(app) as c:
        yield c


def make_user(email, role):
    db = SessionLocal()
    user = User(email=email, full_name=email.split("@")[0], password=hash_password("Passw0rd!"), role=role)
    db.add(user)
    db.commit()
    uid = user.id
    db.close()
    return uid, {"Authorization": f"Bearer {create_access_token({'user_id': uid})}"}


def make_campaign(business_id, **overrides):
    values = dict(
        business_id=business_id, title="Dashain launch", category="Fashion", description="A short campaign for Dashain.",
        requirements="One reel and two stories", price_type="negotiable", compensation_type="Negotiable",
        budget=6000, budget_min=5000, budget_max=9000, creators_needed=1, status=CampaignStatus.PUBLISHED,
        is_active=True, application_deadline=datetime.now(timezone.utc) + timedelta(days=7),
    )
    values.update(overrides)
    db = SessionLocal()
    campaign = Campaign(**values)
    db.add(campaign)
    db.commit()
    cid = campaign.id
    db.close()
    return cid


def apply(client, headers, campaign_id, rate):
    return client.post("/api/applications", headers=headers, json={
        "campaign_id": campaign_id, "rate": rate, "social_link": "instagram.com/creator",
        "selected_portfolio": [{"media_url": "/static/uploads/a.png"}],
    })


@pytest.fixture()
def world(client):
    brand_id, brand = make_user("brand@example.com", "business")
    creator_id, creator = make_user("creator@example.com", "creator")
    _, other_creator = make_user("other@example.com", "creator")
    _, other_brand = make_user("rival@example.com", "business")
    campaign_id = make_campaign(brand_id)
    app_id = apply(client, creator, campaign_id, 8000).json()["id"]
    return dict(client=client, brand=brand, creator=creator, other_creator=other_creator, other_brand=other_brand,
                brand_id=brand_id, creator_id=creator_id, app=app_id, url=f"/api/applications/{app_id}")


def details(w, who):
    response = w["client"].get(f"{w['url']}/details", headers=w[who])
    assert response.status_code == 200, response.text
    return response.json()


def post(w, who, path, body=None):
    return w["client"].post(f"{w['url']}{path}", headers=w[who], json=body)


def test_only_the_two_participants_have_access(world):
    w = world
    for who in ("other_creator", "other_brand"):
        assert w["client"].get(f"{w['url']}/details", headers=w[who]).status_code == 404
        assert post(w, who, "/offers", {"amount": 7000}).status_code == 404
        assert post(w, who, "/offers/1/accept").status_code == 404
        assert post(w, who, "/offers/1/reject").status_code == 404
    assert w["client"].get(f"{w['url']}/details").status_code == 401
    _, admin = make_user("admin@example.com", "admin")
    assert w["client"].get(f"{w['url']}/details", headers=admin).status_code == 404


def test_quick_questions_answer_themselves_for_the_creator_only(world):
    w = world
    deadline, requirements, negotiable = details(w, "creator")["quick_questions"]
    assert "No content deadline" in deadline["answer"]
    assert requirements["answer"] == "One reel and two stories"
    assert negotiable["answer"].startswith("Yes.") and "NPR 5,000" in negotiable["answer"]
    assert details(w, "brand")["quick_questions"] == []


def test_counter_reject_accept_then_select_and_pay(world, monkeypatch):
    w = world
    start = details(w, "brand")["negotiation"]
    assert start["offers"][0]["is_proposal"] and start["status"] == "pending" and start["can_respond"]
    # Cannot select before a price is agreed.
    assert post(w, "brand", "/select").status_code == 400

    proposal = start["pending_offer_id"]
    assert post(w, "creator", f"/offers/{proposal}/accept").status_code == 400  # own offer
    assert post(w, "creator", "/offers", {"amount": 8500}).status_code == 409  # not their turn

    data = post(w, "brand", "/offers", {"amount": 6500, "message": "Our budget is tight"}).json()
    brand_offer = data["negotiation"]["pending_offer_id"]
    assert details(w, "creator")["negotiation"]["status"] == "counteroffer_received"
    assert post(w, "creator", "/offers", {"amount": 20000}).status_code == 400  # outside range
    assert post(w, "brand", f"/offers/{proposal}/accept").status_code == 409  # stale offer

    assert post(w, "creator", f"/offers/{brand_offer}/reject").json()["negotiation"]["status"] == "rejected"
    counter = post(w, "creator", "/offers", {"amount": 7000, "message": "Includes editing"}).json()
    offer_id = counter["negotiation"]["pending_offer_id"]

    done = post(w, "brand", f"/offers/{offer_id}/accept").json()["negotiation"]
    assert done["status"] == "completed"
    assert done["agreed"] == {"agreed_amount": 7000, "agreed_total": 7000, "platform_fee": 700, "brand_total": 7700}
    assert [o["status"] for o in done["offers"]] == ["countered", "rejected", "accepted"]
    assert [o["sender_name"] for o in done["offers"]] == ["creator", "brand", "creator"]
    assert not done["can_offer"] and not done["can_respond"]
    for who in ("creator", "brand"):
        assert post(w, who, "/offers", {"amount": 6000}).status_code == 400
        assert post(w, who, f"/offers/{offer_id}/reject").status_code == 400

    # Existing flow: select -> finalize -> Khalti fee -> verify.
    async def initiate(**kwargs):
        assert kwargs["amount_npr"] == 700
        return {"pidx": "PIDX1", "payment_url": "https://khalti.test/pay"}

    async def lookup(pidx):
        return {"status": "Completed", "total_amount": 70000, "transaction_id": "T1"}

    monkeypatch.setattr(contracts, "initiate_payment", initiate)
    monkeypatch.setattr(contracts, "is_configured", lambda: True)
    monkeypatch.setattr(payments, "lookup_payment", lookup)
    monkeypatch.setattr(payments, "send_creator_selected_email", lambda **kwargs: None)

    c = w["client"]
    contract_id = post(w, "brand", "/select").json()["contract_id"]
    # A tampered amount is ignored: the accepted offer is what gets contracted.
    final = c.put(f"/api/contracts/{contract_id}/finalize", headers=w["brand"], json={"agreed_rate": 1}).json()
    assert (final["agreed_rate"], final["total_value"], final["platform_fee_amount"]) == (7000, 7000, 700)
    assert c.post(f"/api/contracts/{contract_id}/checkout", headers=w["brand"]).json()["amount"] == 700
    assert c.get("/api/payments/verify?pidx=PIDX1", headers=w["brand"]).json()["status"] == "completed"
    after = details(w, "creator")
    assert after["application"]["status"] == "accepted" and after["application"]["contract_id"] == contract_id
    assert after["application"]["proposed_rate"] == 8000  # original proposal is preserved

    db = SessionLocal()
    links = {n.link for n in db.query(Notification).filter(Notification.type.in_(["price_counter", "price_agreed"]))}
    db.close()
    assert links == {f"/applications/{w['app']}"}


def test_creator_can_accept_the_brands_offer(world):
    w = world
    sent = post(w, "brand", "/offers", {"amount": 7500})
    assert sent.status_code == 200, sent.text
    offer = sent.json()["negotiation"]["pending_offer_id"]
    done = post(w, "creator", f"/offers/{offer}/accept").json()
    assert done["negotiation"]["status"] == "completed" and done["negotiation"]["agreed"]["agreed_amount"] == 7500


def test_fixed_price_and_closed_applications(world):
    w = world
    fixed = make_campaign(w["brand_id"], price_type="fixed", compensation_type="Custom amount", budget=4000)
    app_id = apply(w["client"], w["creator"], fixed, 9999).json()["id"]
    url = f"/api/applications/{app_id}"
    data = w["client"].get(f"{url}/details", headers=w["creator"]).json()
    assert data["negotiation"]["negotiable"] is False and data["negotiation"]["offers"] == []
    assert data["application"]["proposed_rate"] == 4000
    assert w["client"].post(f"{url}/offers", headers=w["brand"], json={"amount": 5000}).status_code == 400

    assert w["client"].put(w["url"], headers=w["brand"], json={"status": "rejected"}).status_code == 200
    assert post(w, "brand", "/offers", {"amount": 6000}).status_code == 400


def test_out_of_range_application_is_refused(world):
    w = world
    campaign = make_campaign(w["brand_id"])
    response = apply(w["client"], w["creator"], campaign, 20000)
    assert response.status_code == 400 and "budget range" in response.json()["detail"]


def test_chat_endpoints_are_gone_and_accounts_still_delete(world):
    w = world
    assert w["client"].get("/api/conversations", headers=w["creator"]).status_code == 404
    response = w["client"].request("DELETE", "/api/auth/account", headers=w["creator"], json={"password": "Passw0rd!"})
    assert response.status_code == 204, response.text
    db = SessionLocal()
    assert db.query(Application).filter(Application.id == w["app"]).count() == 0
    db.close()
