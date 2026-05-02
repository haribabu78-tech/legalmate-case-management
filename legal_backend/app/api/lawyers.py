from fastapi import APIRouter, Depends, HTTPException
from app.database import get_session
from app import models, schemas

from sqlmodel import Session, select
from app.models import Lawyer, LawyerRating
from app.schemas import LawyerSearchRequest
from app.services.lawyer_retriever import recommend_lawyers



router = APIRouter()

@router.post("/register")
def register_lawyer(
    lawyer: schemas.LawyerCreate,
    db: Session = Depends(get_session)
):
    new_lawyer = models.Lawyer(
        **lawyer.dict(exclude={"practice_areas", "strengths", "languages"}),
        practice_areas=",".join(lawyer.practice_areas),
        strengths=",".join(lawyer.strengths) if lawyer.strengths else None,
        languages=",".join(lawyer.languages),
        is_published=True
    )

    db.add(new_lawyer)
    db.commit()
    db.refresh(new_lawyer)

    return {"message": "Lawyer registered. Pending publication."}

@router.post("/rate")
def rate_lawyer(
    rating: schemas.LawyerRatingCreate,
    user_id: int,
    db: Session = Depends(get_session)
):
    lawyer = db.query(models.Lawyer).filter(models.Lawyer.id == rating.lawyer_id).first()
    if not lawyer:
        raise HTTPException(status_code=404, detail="Lawyer not found")

    existing = db.query(models.LawyerRating).filter_by(
        user_id=user_id,
        lawyer_id=rating.lawyer_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="You already rated this lawyer")

    new_rating = models.LawyerRating(
        user_id=user_id,
        lawyer_id=rating.lawyer_id,
        rating=rating.rating,
        reason=rating.reason,
        comment=rating.comment
    )

    lawyer.rating_count += 1
    lawyer.avg_rating = (
        (lawyer.avg_rating * (lawyer.rating_count - 1)) + rating.rating
    ) / lawyer.rating_count

    db.add(new_rating)
    db.commit()

    return {"message": "Rating submitted"}

@router.get("/")
def list_all_lawyers(
    session: Session = Depends(get_session)
):
    lawyers = session.exec(
        select(Lawyer)
        .where(Lawyer.is_published == True)
        .order_by(Lawyer.created_at.desc())
    ).all()

    return [
        {
            "id": l.id,
            "full_name": l.full_name,
            "profile_image": l.profile_image,
            "city": l.city,
            "years_of_experience": l.years_of_experience,
            "practice_areas": l.practice_areas.split(","),
            "languages": l.languages.split(","),
            "fee_min": l.fee_min,
            "fee_max": l.fee_max,
            "available_online": l.available_online,
            "available_offline": l.available_offline,
            "avg_rating": l.avg_rating,
            "rating_count": l.rating_count
        }
        for l in lawyers
    ]


@router.post("/search")
def search_lawyers(
    filters: LawyerSearchRequest,
    session: Session = Depends(get_session)
):
    lawyers = session.exec(
        select(Lawyer).where(Lawyer.is_published == True)
    ).all()

    if not lawyers:
        return []

    recommended = recommend_lawyers(filters, lawyers)

    return [
        {
            "id": l.id,
            "full_name": l.full_name,
            "profile_image": l.profile_image,
            "city": l.city,
            "years_of_experience": l.years_of_experience,
            "practice_areas": l.practice_areas.split(","),
            "languages": l.languages.split(","),
            "fee_min": l.fee_min,
            "fee_max": l.fee_max,
            "available_online": l.available_online,
            "available_offline": l.available_offline,
            "avg_rating": l.avg_rating,
            "rating_count": l.rating_count
        }
        for l in recommended
    ]


@router.delete("/{lawyer_id}")
def delete_lawyer(
    lawyer_id: int,
    session: Session = Depends(get_session)
):
    lawyer = session.get(Lawyer, lawyer_id)

    if not lawyer:
        raise HTTPException(status_code=404, detail="Lawyer not found")

    # 1️⃣ Delete related ratings first
    ratings = session.exec(
        select(LawyerRating).where(LawyerRating.lawyer_id == lawyer_id)
    ).all()

    for r in ratings:
        session.delete(r)

    # 2️⃣ Delete lawyer
    session.delete(lawyer)
    session.commit()

    return {"message": "Lawyer deleted successfully"}
