"""Rules for the price negotiation on one application.

Every offer is typed by a person: nothing here answers on anyone's behalf.
Functions add to the session; the caller commits.
"""
from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from app.models import Application, Campaign, Contract, NegotiationOffer, User
from app.models.campaign import CampaignStatus
from app.services.notifications import create_notification
from app.services.pricing import (
    PRICE_NEGOTIABLE,
    campaign_fee_rate,
    derive_price_type,
    platform_fee_for,
    total_for_rate,
)

MAX_AMOUNT = 99_999_999.99  # applications.agreed_rate is NUMERIC(10,2)
MAX_NOTE_LENGTH = 500


def is_negotiable(campaign: Campaign) -> bool:
    return derive_price_type(campaign.price_type, campaign.compensation_type) == PRICE_NEGOTIABLE


def budget_range(campaign: Campaign) -> Optional[tuple[float, float]]:
    lo, hi = campaign.budget_min, campaign.budget_max
    if lo is None or hi is None or float(lo) <= 0 or float(hi) < float(lo):
        return None
    return float(lo), float(hi)


def creator_amount_error(campaign: Campaign, amount: float) -> Optional[str]:
    """A creator's price must stay inside the brand's budget range, if there is one."""
    rng = budget_range(campaign)
    if rng and not rng[0] <= amount <= rng[1]:
        return f"Enter an amount within the budget range: NPR {rng[0]:,.0f} to NPR {rng[1]:,.0f}."
    return None


def accepted_offer(db: Session, application_id: int) -> Optional[NegotiationOffer]:
    return (
        db.query(NegotiationOffer)
        .filter(NegotiationOffer.application_id == application_id, NegotiationOffer.status == "accepted")
        .first()
    )


def latest_offer(db: Session, application_id: int) -> Optional[NegotiationOffer]:
    return (
        db.query(NegotiationOffer)
        .filter(NegotiationOffer.application_id == application_id)
        .order_by(NegotiationOffer.id.desc())
        .first()
    )


def closed_reason(db: Session, application: Application, campaign: Campaign) -> Optional[str]:
    """Why no further offers or responses are allowed, or None while open."""
    if not is_negotiable(campaign):
        return "This campaign has a fixed price, so the amount is not negotiable."
    if accepted_offer(db, application.id):
        return "An offer was accepted. The negotiation is complete."
    if (application.status or "").lower() != "pending":
        return "This application is no longer pending."
    if campaign.status == CampaignStatus.CANCELLED or campaign.is_restricted:
        return "This campaign is no longer available."
    if db.query(Contract.id).filter(Contract.application_id == application.id).first():
        return "A contract has already been started for this application."
    return None


def status_for(offer: Optional[NegotiationOffer], viewer_id: int) -> str:
    """pending | counteroffer_received | rejected | completed, from the viewer's side."""
    if offer is None:
        return "pending"
    if offer.status == "accepted":
        return "completed"
    if offer.status == "rejected":
        return "rejected"
    if offer.sender_id != viewer_id and not offer.is_proposal:
        return "counteroffer_received"
    return "pending"


def totals(campaign: Campaign, rate: float) -> dict:
    """The creator gets the full total; the brand pays the platform fee on top."""
    total = total_for_rate(rate, campaign)
    fee = platform_fee_for(total, campaign_fee_rate(campaign))
    return {"agreed_amount": rate, "agreed_total": total, "platform_fee": fee, "brand_total": round(total + fee, 2)}


def summary(db: Session, application: Application, campaign: Campaign, viewer_id: int) -> dict:
    """Short form used by the brand's applications list."""
    offer = accepted_offer(db, application.id) or latest_offer(db, application.id)
    out = {"status": status_for(offer, viewer_id)}
    if offer and offer.status == "accepted":
        out.update(totals(campaign, float(offer.amount)))
    return out


def display_name(user: Optional[User]) -> str:
    if not user:
        return "User"
    profile = user.profile or {}
    return profile.get("display_name") or profile.get("company_name") or user.full_name or "User"


def notify(db: Session, user_id: int, application: Application, type: str, title: str, message: str, event_key: str) -> None:
    create_notification(
        db, user_id=user_id, type=type, title=title, message=message,
        link=f"/applications/{application.id}", reference_id=application.id, event_key=event_key,
    )
