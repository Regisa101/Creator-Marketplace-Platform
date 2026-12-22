from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Campaign, SavedCampaign
from app.schemas.saved_campaign import SavedCampaignCreate, SavedCampaignResponse
from app.dependencies.auth import get_current_creator

router = APIRouter(prefix="/api/saved-campaigns", tags=["Saved Campaigns"])


def _with_brand(db: Session, saved: SavedCampaign) -> SavedCampaign:
    """Attach the brand's public name and logo so the saved list can show it."""
    campaign = saved.campaign
    business = (
        db.query(User).filter(User.id == campaign.business_id).first()
        if campaign
        else None
    )
    profile = business.business_profile if business else None

    if business is not None and business.role == "admin":
        saved.brand_name = "CreatorHub"
    elif profile is not None:
        saved.brand_name = profile.company_name
    else:
        saved.brand_name = business.full_name if business else None

    saved.brand_logo = profile.logo_url if profile is not None else None
    return saved


@router.post("/", response_model=SavedCampaignResponse)
async def save_campaign(
    data: SavedCampaignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_creator)
):
    campaign = db.query(Campaign).filter(Campaign.id == data.campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    existing = db.query(SavedCampaign).filter(
        SavedCampaign.creator_id == current_user.id,
        SavedCampaign.campaign_id == data.campaign_id
    ).first()
    if existing:
        # Idempotent rather than a 400 — the frontend just wants "this
        # is saved" to be true afterwards, whether or not it already was.
        return _with_brand(db, existing)

    saved = SavedCampaign(creator_id=current_user.id, campaign_id=data.campaign_id)
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return _with_brand(db, saved)


@router.get("/", response_model=list[SavedCampaignResponse])
async def get_saved_campaigns(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_creator)
):
    rows = (
        db.query(SavedCampaign)
        .filter(SavedCampaign.creator_id == current_user.id)
        .order_by(SavedCampaign.created_at.desc())
        .all()
    )
    return [_with_brand(db, row) for row in rows]


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unsave_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_creator)
):
    saved = db.query(SavedCampaign).filter(
        SavedCampaign.creator_id == current_user.id,
        SavedCampaign.campaign_id == campaign_id
    ).first()
    if not saved:
        raise HTTPException(status_code=404, detail="This campaign isn't saved")

    db.delete(saved)
    db.commit()
    return None