from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_optional_user
from ..models import ContactMessage, Enquiry, Package, User
from ..ratelimit import rate_limit
from ..schemas import ContactCreate, EnquiryCreate
from ..serializers import enquiry_public

router = APIRouter(tags=["enquiries"])


def next_enquiry_id(db: Session) -> str:
    rows = db.query(Enquiry.id).filter(Enquiry.id.like("ENQ-%")).all()
    highest = 0
    for (eid,) in rows:
        try:
            highest = max(highest, int(eid.split("-")[1]))
        except (IndexError, ValueError):
            continue
    return f"ENQ-{highest + 1:04d}"


@router.post("/enquiries", status_code=status.HTTP_201_CREATED)
def create_enquiry(
    payload: EnquiryCreate,
    request: Request,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    rate_limit(request, "enquiry", max_attempts=20)
    package = None
    if payload.packageSlug:
        package = db.query(Package).filter(Package.slug == payload.packageSlug).first()

    # Link to the signed-in account, or to an existing account with the same email.
    customer = user or db.query(User).filter(User.email == payload.email).first()

    enquiry = Enquiry(
        id=next_enquiry_id(db),
        reference="",
        customer_id=customer.id if customer else None,
        customer_name=payload.name.strip(),
        email=payload.email,
        phone=payload.phone.strip(),
        package_name=(package.name if package else payload.packageName) or "General enquiry",
        package_slug=payload.packageSlug,
        destination=(package.destination if package else "") or "",
        travellers=payload.travellers,
        travel_date=date.fromisoformat(payload.travelDate[:10]),
        budget=payload.budget,
        message=payload.message.strip(),
        status="new",
        source="website",
    )
    enquiry.reference = enquiry.id
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return {"id": enquiry.id, "reference": enquiry.reference}


@router.post("/contact", status_code=status.HTTP_201_CREATED)
def create_contact_message(payload: ContactCreate, request: Request, db: Session = Depends(get_db)):
    rate_limit(request, "contact", max_attempts=20)
    message = ContactMessage(
        name=payload.name.strip(),
        email=payload.email,
        phone=payload.phone.strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(message)
    db.commit()
    return {"id": message.id, "message": "Thank you — your message has been received."}
