"""Negotiation offers, owned by one application.

Deleting an application (or a participant's account) removes its rows.
"""
from sqlalchemy import Boolean, Column, DateTime, DECIMAL, ForeignKey, Index, Integer, String, Text, text
from sqlalchemy.sql import func

from app.database import Base


def _fk(target: str):
    return ForeignKey(target, ondelete="CASCADE")


class NegotiationOffer(Base):
    """One offer or counteroffer. status = pending | countered | accepted | rejected"""

    __tablename__ = "negotiation_offers"

    id = Column(Integer, primary_key=True)
    application_id = Column(Integer, _fk("applications.id"), nullable=False, index=True)
    sender_id = Column(Integer, _fk("users.id"), nullable=False)
    receiver_id = Column(Integer, _fk("users.id"), nullable=False)
    amount = Column(DECIMAL(10, 2), nullable=False)
    message = Column(Text, nullable=True)
    status = Column(String(12), nullable=False, default="pending")
    # True for the compensation the creator proposed when applying.
    is_proposal = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # The database itself guarantees one open offer and one accepted offer at most.
    __table_args__ = (
        Index("uq_offer_one_pending", "application_id", unique=True, postgresql_where=text("status = 'pending'")),
        Index("uq_offer_one_accepted", "application_id", unique=True, postgresql_where=text("status = 'accepted'")),
    )
