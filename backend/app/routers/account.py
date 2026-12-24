from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import Booking, Enquiry, User
from ..schemas import ProfileUpdate
from ..serializers import booking_public, enquiry_public, profile_public

router = APIRouter(prefix="/customers", tags=["account"])


def _owned_enquiries(db: Session, user: User):
    return (
        db.query(Enquiry)
        .filter(or_(Enquiry.customer_id == user.id, Enquiry.email == user.email))
        .order_by(Enquiry.created_at.desc())
        .all()
    )


def _owned_bookings(db: Session, user: User):
    return (
        db.query(Booking)
        .filter(or_(Booking.customer_id == user.id, Booking.customer_email == user.email))
        .order_by(Booking.created_at.desc())
        .all()
    )


@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return profile_public(user)


@router.patch("/me")
def update_me(payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    data = payload.model_dump(exclude_unset=True)
    if "name" in data and data["name"]:
        user.name = data["name"].strip()
    if "phone" in data:
        user.phone = (data["phone"] or "").strip()
    if "city" in data:
        user.city = (data["city"] or "").strip()
    if "dietary" in data:
        user.dietary = (data["dietary"] or "").strip()
    if "pace" in data:
        user.pace = (data["pace"] or "").strip()
    if "roomPreference" in data:
        user.room_preference = (data["roomPreference"] or "").strip()
    db.commit()
    db.refresh(user)
    return profile_public(user)


@router.get("/me/enquiries")
def my_enquiries(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [enquiry_public(e) for e in _owned_enquiries(db, user)]


@router.get("/me/bookings")
def my_bookings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [booking_public(b) for b in _owned_bookings(db, user)]
