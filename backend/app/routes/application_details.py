"""The Application Details page: campaign info, Quick Questions and Negotiation.

Only the creator who applied and the brand that owns the campaign can reach
any of these endpoints. Everyone else gets a 404, so ids cannot be probed.
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import Application, Campaign, Contract, NegotiationOffer, User
from app.services import negotiation as n

router = APIRouter(prefix="/api/applications", tags=["Application details"])

def _quick_questions(application: Application, campaign: Campaign) -> list[dict]:
    """The three preset questions, answered from the campaign's saved details."""
    due = application.deliverable_deadline or campaign.end_date
    deadline = (
        f"Please submit your content by {due:%d %b %Y}." if due
        else "No content deadline has been set for this campaign."
    )

    parts = [f"• {item}" for item in campaign.deliverables or []]
    parts += [text for text in (campaign.requirements, campaign.responsibilities) if text]
    requirements = "\n".join(parts) or "No specific content requirements were listed for this campaign."

    if n.is_negotiable(campaign):
        budget_range = n.budget_range(campaign)
        limits = f" between NPR {budget_range[0]:,.0f} and NPR {budget_range[1]:,.0f}" if budget_range else ""
        negotiable = f"Yes. You can send an offer{limits} in the Negotiation section."
    else:
        price = f" of NPR {float(campaign.budget):,.0f}" if campaign.budget is not None else ""
        negotiable = f"No. This campaign has a fixed price{price}."

    return [
        {"question": "What is the deadline for submitting the content?", "answer": deadline},
        {"question": "What are the specific content requirements for this campaign?", "answer": requirements},
        {"question": "Is the campaign budget negotiable?", "answer": negotiable},
    ]


class OfferCreate(BaseModel):
    amount: float = Field(..., gt=0, le=n.MAX_AMOUNT)
    message: Optional[str] = Field(default=None, max_length=n.MAX_NOTE_LENGTH)


def _load(db: Session, application_id: int, user: User, lock: bool = False):
    query = db.query(Application).filter(Application.id == application_id)
    if lock:
        # Serialises concurrent actions on the same application.
        query = query.with_for_update()
    application = query.first()
    campaign = db.get(Campaign, application.campaign_id) if application else None
    if not campaign or user.id not in (application.creator_id, campaign.business_id):
        raise HTTPException(status_code=404, detail="Application not found.")
    is_brand = user.id == campaign.business_id
    if is_brand and application.status in ("range_review", "range_declined"):
        raise HTTPException(status_code=404, detail="Application not found.")
    return application, campaign, is_brand


def _require_unrestricted(user: User) -> None:
    if user.role != "admin" and user.is_restricted:
        raise HTTPException(status_code=403, detail="Your account is restricted. Please contact CreatorHub support.")


def _iso(value):
    return value.isoformat() if value else None


def _money(value):
    return float(value) if value is not None else None


def _details(db: Session, application: Application, campaign: Campaign, user: User) -> dict:
    is_brand = user.id == campaign.business_id
    brand = campaign.business
    brand_profile = (brand.profile or {}) if brand else {}
    creator = application.creator
    offers = (
        db.query(NegotiationOffer)
        .filter(NegotiationOffer.application_id == application.id)
        .order_by(NegotiationOffer.id)
        .all()
    )
    contract = db.query(Contract).filter(Contract.application_id == application.id).first()
    names = {application.creator_id: n.display_name(creator), campaign.business_id: n.display_name(brand)}

    closed = n.closed_reason(db, application, campaign)
    restricted = user.role != "admin" and bool(user.is_restricted)
    pending = next((o for o in offers if o.status == "pending"), None)
    accepted = next((o for o in offers if o.status == "accepted"), None)
    proposal = next((o for o in offers if o.is_proposal), None)
    brand_offer = next((o for o in reversed(offers) if o.sender_id == campaign.business_id), None)
    can_act = closed is None and not restricted

    def offer_out(o: NegotiationOffer) -> dict:
        return {
            "id": o.id,
            "sender_id": o.sender_id,
            "sender_name": names.get(o.sender_id, "User"),
            "receiver_id": o.receiver_id,
            "mine": o.sender_id == user.id,
            "amount": float(o.amount),
            "message": o.message,
            "status": o.status,
            "is_proposal": o.is_proposal,
            "created_at": _iso(o.created_at),
            "updated_at": _iso(o.updated_at),
        }

    agreed = float(accepted.amount) if accepted else _money(application.agreed_rate)
    negotiation = {
        "negotiable": n.is_negotiable(campaign),
        "status": n.status_for(accepted or (offers[-1] if offers else None), user.id),
        "closed_reason": closed,
        "can_offer": can_act and (pending is None or pending.sender_id != user.id),
        "can_respond": can_act and pending is not None and pending.sender_id != user.id,
        "pending_offer_id": pending.id if pending else None,
        "brand_offer": offer_out(brand_offer) if brand_offer else None,
        "offers": [offer_out(o) for o in offers],
        "agreed": n.totals(campaign, agreed) if agreed else None,
    }
    budget_range = n.budget_range(campaign)

    return {
        "viewer_role": "brand" if is_brand else "creator",
        "negotiation": negotiation,
        "application": {
            "id": application.id,
            "status": application.status,
            "created_at": _iso(application.created_at),
            "creator_id": application.creator_id,
            "creator_name": names[application.creator_id],
            "proposed_rate": _money(proposal.amount if proposal else application.rate),
            "proposal": application.proposal,
            "message": application.message,
            "answers": application.application_answers or [],
            "portfolio": application.selected_portfolio or [],
            "social_link": application.social_link,
            # Creators see a contract only once it is live (matches the tracker).
            "contract_id": contract.id if contract and (is_brand or contract.status in ("active", "completed")) else None,
        },
        "campaign": {
            "id": campaign.id,
            "title": campaign.title,
            "brand_name": "CreatorHub" if brand and brand.role == "admin" else brand_profile.get("company_name") or names[campaign.business_id],
            "description": campaign.description,
            "responsibilities": campaign.responsibilities,
            "requirements": campaign.requirements,
            "deliverables": campaign.deliverables or [],
            "required_skills": campaign.required_skills or [],
            "application_deadline": _iso(campaign.application_deadline),
            "content_deadline": _iso(application.deliverable_deadline or campaign.end_date),
            "budget": _money(campaign.budget),
            "budget_min": budget_range[0] if budget_range else None,
            "budget_max": budget_range[1] if budget_range else None,
        },
        "quick_questions": [] if is_brand else _quick_questions(application, campaign),
    }


@router.get("/{application_id}/details")
def get_details(application_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    application, campaign, _ = _load(db, application_id, user)
    return _details(db, application, campaign, user)


def _require_open(db: Session, application: Application, campaign: Campaign, user: User) -> None:
    _require_unrestricted(user)
    reason = n.closed_reason(db, application, campaign)
    if reason:
        raise HTTPException(status_code=400, detail=reason)


@router.post("/{application_id}/offers")
def send_offer(
    application_id: int, data: OfferCreate,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    """Send an offer, or a counteroffer to the other side's open offer."""
    application, campaign, is_brand = _load(db, application_id, user, lock=True)
    _require_open(db, application, campaign, user)
    amount = round(data.amount, 2)
    if amount <= 0:
        raise HTTPException(status_code=422, detail="Enter a valid amount.")
    if not is_brand:
        error = n.creator_amount_error(campaign, amount)
        if error:
            raise HTTPException(status_code=400, detail=error)

    pending = db.query(NegotiationOffer).filter(
        NegotiationOffer.application_id == application.id, NegotiationOffer.status == "pending"
    ).first()
    if pending:
        if pending.sender_id == user.id:
            raise HTTPException(status_code=409, detail="Wait for a response to your last offer.")
        pending.status = "countered"
        db.flush()  # frees the one-pending-offer slot before the insert

    receiver_id = application.creator_id if is_brand else campaign.business_id
    offer = NegotiationOffer(
        application_id=application.id, sender_id=user.id, receiver_id=receiver_id,
        amount=amount, message=(data.message or "").strip() or None,
    )
    db.add(offer)
    db.flush()
    kind = "Counteroffer" if pending else "Offer"
    n.notify(
        db, receiver_id, application, "price_counter", f"{kind} received",
        f"{n.display_name(user)} sent NPR {amount:,.2f} for {campaign.title}.", f"offer:{offer.id}",
    )
    db.commit()
    return _details(db, application, campaign, user)


def _open_offer_from_other(db: Session, application: Application, offer_id: int, user: User) -> NegotiationOffer:
    offer = db.query(NegotiationOffer).filter(
        NegotiationOffer.id == offer_id, NegotiationOffer.application_id == application.id
    ).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found.")
    if offer.status != "pending":
        raise HTTPException(status_code=409, detail="This offer is no longer open.")
    if offer.sender_id == user.id:
        raise HTTPException(status_code=400, detail="You cannot respond to your own offer.")
    return offer


@router.post("/{application_id}/offers/{offer_id}/accept")
def accept_offer(
    application_id: int, offer_id: int,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    application, campaign, _ = _load(db, application_id, user, lock=True)
    _require_open(db, application, campaign, user)
    offer = _open_offer_from_other(db, application, offer_id, user)

    offer.status = "accepted"
    # The final agreed compensation; the contract and Khalti fee are built from it.
    application.agreed_rate = offer.amount
    application.rate_locked = 1
    result = n.totals(campaign, float(offer.amount))
    n.notify(
        db, offer.sender_id, application, "price_agreed", "Offer accepted",
        f"{n.display_name(user)} accepted NPR {float(offer.amount):,.2f} for {campaign.title}.",
        f"accepted:{offer.id}",
    )
    if user.id != campaign.business_id:
        message = f"Select the creator to continue. Your CreatorHub fee will be NPR {result['platform_fee']:,.2f}."
    else:
        message = f"You agreed a price for {campaign.title}. Select the creator to continue."
    n.notify(db, campaign.business_id, application, "price_agreed", "Price agreed", message, f"agreed-brand:{offer.id}")
    db.commit()
    return _details(db, application, campaign, user)


@router.post("/{application_id}/offers/{offer_id}/reject")
def reject_offer(
    application_id: int, offer_id: int,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    """Rejects the offer only. The application stays open and either side may send a new one."""
    application, campaign, _ = _load(db, application_id, user, lock=True)
    _require_open(db, application, campaign, user)
    offer = _open_offer_from_other(db, application, offer_id, user)
    offer.status = "rejected"
    n.notify(
        db, offer.sender_id, application, "offer_rejected", "Offer rejected",
        f"{n.display_name(user)} rejected NPR {float(offer.amount):,.2f} for {campaign.title}.",
        f"rejected:{offer.id}",
    )
    db.commit()
    return _details(db, application, campaign, user)
