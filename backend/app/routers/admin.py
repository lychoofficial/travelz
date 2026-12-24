"""Admin console API. Every endpoint requires a staff/admin bearer token."""

import re
import uuid
from collections import Counter
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_staff_user
from ..models import (
    Booking,
    Conversation,
    Departure,
    Enquiry,
    Lead,
    Notification,
    Package,
    Payment,
    PricingRule,
    Refund,
    Setting,
    StaffMember,
    Supplier,
    User,
)
from ..schemas import (
    AdminPackageUpsert,
    BookingUpdate,
    ConversationMessageCreate,
    ConversationUpdate,
    EnquiryUpdate,
    PricingRuleCreate,
    PricingRuleUpdate,
)
from ..serializers import (
    booking_public,
    conversation_public,
    customer_public,
    departure_public,
    enquiry_public,
    lead_public,
    notification_public,
    package_admin,
    payment_public,
    pricing_rule_public,
    refund_public,
    staff_public,
    supplier_public,
)

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(get_staff_user)])

BOOKING_STATUS_LABELS = {
    "requested": "Requested",
    "pending_review": "Pending review",
    "payment_pending": "Payment pending",
    "payment_verification": "Payment verification",
    "confirmed": "Confirmed",
    "rejected": "Rejected",
    "cancelled": "Cancelled",
    "refunded": "Refunded",
}
ENQUIRY_STATUS_LABELS = {
    "new": "New", "contacted": "Contacted", "quoted": "Quoted",
    "converted": "Converted", "closed": "Closed",
}
ACTIVE_LEAD_STAGES = {"new", "qualified", "proposal", "negotiation"}
INACTIVE_BOOKING_STATUSES = {"cancelled", "rejected", "refunded"}


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or f"package-{uuid.uuid4().hex[:6]}"


def _unique_slug(db: Session, base: str, exclude_id: str | None = None) -> str:
    slug = base
    counter = 2
    while True:
        query = db.query(Package).filter(Package.slug == slug)
        if exclude_id:
            query = query.filter(Package.id != exclude_id)
        if not query.first():
            return slug
        slug = f"{base}-{counter}"
        counter += 1


def _unique_package_id(db: Session, slug: str) -> str:
    candidate = f"pkg-{slug}"
    if not db.get(Package, candidate):
        return candidate
    return f"pkg-{slug}-{uuid.uuid4().hex[:6]}"


def _month_key(dt: datetime | None) -> str | None:
    return dt.strftime("%Y-%m") if dt else None


def _month_label(dt: datetime | None) -> str:
    return dt.strftime("%b") if dt else ""


def _last_n_months(n: int = 8) -> list[tuple[str, str]]:
    today = date.today().replace(day=1)
    months = []
    for i in range(n - 1, -1, -1):
        month_index = today.month - 1 - i
        year = today.year + month_index // 12
        month = month_index % 12 + 1
        key = f"{year:04d}-{month:02d}"
        months.append((key, datetime(year, month, 1).strftime("%b")))
    return months


def _series(db: Session) -> tuple[list[dict], list[dict]]:
    """Returns (revenueSeries, enquirySeries) for the last 8 months."""
    months = _last_n_months(8)
    keys = [key for key, _ in months]
    labels = {key: label for key, label in months}

    verified_payments = (
        db.query(Payment)
        .filter(Payment.status == "verified")
        .all()
    )
    revenue_by_month: Counter = Counter()
    bookings_by_month: Counter = Counter()
    for payment in verified_payments:
        key = _month_key(payment.received_at)
        if key in keys:
            revenue_by_month[key] += float(payment.amount or 0)
            bookings_by_month[key] += 1

    enquiries = db.query(Enquiry).all()
    enquiries_by_month: Counter = Counter()
    converted_by_month: Counter = Counter()
    for enquiry in enquiries:
        key = _month_key(enquiry.created_at)
        if key in keys:
            enquiries_by_month[key] += 1
            if enquiry.status == "converted":
                converted_by_month[key] += 1

    revenue_series = [
        {"month": labels[key], "revenue": round(revenue_by_month[key]), "bookings": bookings_by_month[key]}
        for key in keys
    ]
    enquiry_series = [
        {"month": labels[key], "enquiries": enquiries_by_month[key], "converted": converted_by_month[key]}
        for key in keys
    ]
    return revenue_series, enquiry_series


# --------------------------------- Overview ---------------------------------


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    customers = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    new_enquiries = (
        db.query(func.count(Enquiry.id)).filter(Enquiry.status == "new").scalar() or 0
    )
    active_leads = (
        db.query(func.count(Lead.id)).filter(Lead.stage.in_(ACTIVE_LEAD_STAGES)).scalar() or 0
    )
    booking_requests = (
        db.query(func.count(Booking.id))
        .filter(Booking.status.in_(["requested", "pending_review"]))
        .scalar()
        or 0
    )
    confirmed_bookings = (
        db.query(func.count(Booking.id)).filter(Booking.status == "confirmed").scalar() or 0
    )
    verified_revenue = (
        db.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == "verified")
        .scalar()
        or 0
    )
    pending_payments = (
        db.query(func.count(Payment.id)).filter(Payment.status == "pending").scalar() or 0
    )
    handovers = (
        db.query(func.count(Conversation.id))
        .filter(Conversation.status.in_(["needs_human", "with_staff"]))
        .scalar()
        or 0
    )

    revenue_series, enquiry_series = _series(db)

    status_counts = Counter(b.status for b in db.query(Booking.status).all())
    booking_status_breakdown = [
        {"status": status_name, "label": BOOKING_STATUS_LABELS[status_name], "count": status_counts.get(status_name, 0)}
        for status_name in BOOKING_STATUS_LABELS
    ]

    queue = (
        db.query(Conversation)
        .filter(Conversation.status.in_(["needs_human", "with_staff"]))
        .order_by(Conversation.waiting_since.asc())
        .all()
    )

    return {
        "kpis": {
            "totalCustomers": customers,
            "newEnquiries": new_enquiries,
            "activeLeads": active_leads,
            "bookingRequests": booking_requests,
            "confirmedBookings": confirmed_bookings,
            "verifiedRevenue": float(verified_revenue),
            "pendingPayments": pending_payments,
            "humanHandovers": handovers,
        },
        "revenueSeries": revenue_series,
        "enquirySeries": enquiry_series,
        "bookingStatusBreakdown": booking_status_breakdown,
        "queue": [conversation_public(c) for c in queue],
        "latestEnquiries": [
            enquiry_public(e)
            for e in db.query(Enquiry).order_by(Enquiry.created_at.desc()).limit(5).all()
        ],
    }


# --------------------------------- Packages ---------------------------------


@router.get("/packages")
def admin_list_packages(db: Session = Depends(get_db)):
    rows = db.query(Package).order_by(Package.updated_at.desc()).all()
    return [package_admin(p) for p in rows]


@router.post("/packages", status_code=status.HTTP_201_CREATED)
def admin_create_package(payload: AdminPackageUpsert, db: Session = Depends(get_db)):
    data = payload.model_dump(exclude_unset=True)
    name = (data.get("name") or "").strip()
    destination = (data.get("destination") or "").strip()
    if len(name) < 3:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Package name must be at least 3 characters.")
    if not destination:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Destination is required.")

    days = data.get("durationDays") or 5
    nights = data.get("durationNights") or max(days - 1, 0)
    if nights >= days:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Nights must be fewer than days.")
    price = data.get("price")
    if price is None or price <= 0:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Enter a valid starting price.")

    slug = _unique_slug(db, _slugify(name))
    pkg = Package(
        id=_unique_package_id(db, slug),
        slug=slug,
        name=name,
        destination=destination,
        destination_slug=_slugify(destination),
        region=destination,
        category=data.get("category") or "domestic",
        duration_days=days,
        duration_nights=nights,
        price=price,
        status=data.get("status") or "draft",
    )
    db.add(pkg)
    db.commit()
    db.refresh(pkg)
    return package_admin(pkg)


@router.patch("/packages/{package_id}")
def admin_update_package(package_id: str, payload: AdminPackageUpsert, db: Session = Depends(get_db)):
    pkg = db.get(Package, package_id)
    if not pkg:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Package not found.")
    data = payload.model_dump(exclude_unset=True)

    if "name" in data and data["name"]:
        pkg.name = data["name"].strip()
    if "destination" in data and data["destination"]:
        pkg.destination = data["destination"].strip()
        pkg.destination_slug = _slugify(pkg.destination)
        pkg.region = pkg.destination
    if data.get("category"):
        pkg.category = data["category"]
    if data.get("durationDays") is not None:
        pkg.duration_days = data["durationDays"]
    if data.get("durationNights") is not None:
        pkg.duration_nights = data["durationNights"]
    if pkg.duration_nights >= pkg.duration_days:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Nights must be fewer than days.")
    if data.get("price") is not None:
        if data["price"] <= 0:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Price must be positive.")
        pkg.price = data["price"]
    if data.get("status"):
        pkg.status = data["status"]

    db.commit()
    db.refresh(pkg)
    return package_admin(pkg)


# -------------------------------- Customers ---------------------------------


@router.get("/customers")
def admin_list_customers(db: Session = Depends(get_db)):
    users = db.query(User).filter(User.role == "customer").order_by(User.created_at.desc()).all()
    return [customer_public(u, db) for u in users]


# ---------------------------------- Leads -----------------------------------


@router.get("/leads")
def admin_list_leads(db: Session = Depends(get_db)):
    rows = db.query(Lead).order_by(Lead.created_at.desc()).all()
    return [lead_public(l) for l in rows]


# ------------------------------- Enquiries ----------------------------------


@router.get("/enquiries")
def admin_list_enquiries(db: Session = Depends(get_db)):
    rows = db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()
    return [enquiry_public(e) for e in rows]


@router.patch("/enquiries/{enquiry_id}")
def admin_update_enquiry(enquiry_id: str, payload: EnquiryUpdate, db: Session = Depends(get_db)):
    enquiry = db.get(Enquiry, enquiry_id)
    if not enquiry:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Enquiry not found.")
    if payload.status is not None:
        enquiry.status = payload.status
    if payload.assignedTo is not None:
        enquiry.assigned_to = None if payload.assignedTo.strip().lower() in ("", "unassigned") else payload.assignedTo.strip()
    if payload.note:
        enquiry.admin_note = payload.note.strip()
    db.commit()
    db.refresh(enquiry)
    return enquiry_public(enquiry)


# -------------------------------- Bookings ----------------------------------


@router.get("/bookings")
def admin_list_bookings(db: Session = Depends(get_db)):
    rows = db.query(Booking).order_by(Booking.created_at.desc()).all()
    return [booking_public(b) for b in rows]


def _append_timeline(booking: Booking, status_value: str, note: str, by: str) -> None:
    timeline = list(booking.timeline or [])
    timeline.append({
        "status": status_value,
        "at": datetime.now(timezone.utc).isoformat(),
        "note": note,
        "by": by,
    })
    booking.timeline = timeline


@router.patch("/bookings/{booking_id}")
def admin_update_booking(
    booking_id: str,
    payload: BookingUpdate,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Booking not found.")

    actor = staff.name or "Staff"
    changed = False

    if payload.status is not None and payload.status != booking.status:
        booking.status = payload.status
        note = (payload.note or "").strip() or f"Status changed to {BOOKING_STATUS_LABELS[payload.status]} by {actor}."
        _append_timeline(booking, payload.status, note, actor)
        changed = True

    if payload.supplierStatus is not None and payload.supplierStatus != booking.supplier_status:
        booking.supplier_status = payload.supplierStatus
        note = (payload.note or "").strip() or f"Supplier status set to {payload.supplierStatus.replace('_', ' ')} by {actor}."
        _append_timeline(booking, "note", note, actor)
        changed = True

    if payload.note and not changed:
        _append_timeline(booking, "note", payload.note.strip(), actor)

    if changed or payload.note:
        db.commit()
        db.refresh(booking)
    return booking_public(booking)


# ------------------------------ Conversations -------------------------------


@router.get("/conversations")
def admin_list_conversations(db: Session = Depends(get_db)):
    rows = db.query(Conversation).order_by(Conversation.waiting_since.desc()).all()
    return [conversation_public(c) for c in rows]


@router.patch("/conversations/{conversation_id}")
def admin_update_conversation(
    conversation_id: str,
    payload: ConversationUpdate,
    db: Session = Depends(get_db),
):
    conversation = db.get(Conversation, conversation_id)
    if not conversation:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation not found.")
    if payload.assignedTo is not None:
        conversation.assigned_to = (
            None if payload.assignedTo.strip().lower() in ("", "unassigned") else payload.assignedTo.strip()
        )
        if conversation.assigned_to and conversation.status == "needs_human":
            conversation.status = "with_staff"
    if payload.status is not None:
        conversation.status = payload.status
    db.commit()
    db.refresh(conversation)
    return conversation_public(conversation)


@router.post("/conversations/{conversation_id}/messages", status_code=status.HTTP_201_CREATED)
def admin_post_message(
    conversation_id: str,
    payload: ConversationMessageCreate,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
):
    conversation = db.get(Conversation, conversation_id)
    if not conversation:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation not found.")
    messages = list(conversation.messages or [])
    messages.append({
        "id": f"m-{uuid.uuid4().hex[:8]}",
        "from": "staff",
        "text": payload.text.strip(),
        "at": datetime.now(timezone.utc).isoformat(),
    })
    conversation.messages = messages
    if conversation.status == "needs_human":
        conversation.status = "with_staff"
    db.commit()
    db.refresh(conversation)
    return conversation_public(conversation)


# ------------------------- Read-only operations lists ------------------------


@router.get("/departures")
def admin_list_departures(db: Session = Depends(get_db)):
    rows = db.query(Departure).order_by(Departure.departure_date.asc()).all()
    return [departure_public(d) for d in rows]


@router.get("/payments")
def admin_list_payments(db: Session = Depends(get_db)):
    rows = db.query(Payment).order_by(Payment.received_at.desc()).all()
    return [payment_public(p) for p in rows]


@router.get("/refunds")
def admin_list_refunds(db: Session = Depends(get_db)):
    rows = db.query(Refund).order_by(Refund.requested_at.desc()).all()
    return [refund_public(r) for r in rows]


@router.get("/suppliers")
def admin_list_suppliers(db: Session = Depends(get_db)):
    rows = db.query(Supplier).order_by(Supplier.name.asc()).all()
    return [supplier_public(s) for s in rows]


@router.get("/staff")
def admin_list_staff(db: Session = Depends(get_db)):
    rows = db.query(StaffMember).order_by(StaffMember.name.asc()).all()
    return [staff_public(s) for s in rows]


@router.get("/notifications")
def admin_list_notifications(db: Session = Depends(get_db)):
    rows = db.query(Notification).order_by(Notification.at.desc()).all()
    return [notification_public(n) for n in rows]


# --------------------------------- Pricing ----------------------------------


@router.get("/pricing")
def admin_list_pricing(db: Session = Depends(get_db)):
    rows = db.query(PricingRule).order_by(PricingRule.position.asc(), PricingRule.id.asc()).all()
    return [pricing_rule_public(r) for r in rows]


@router.post("/pricing", status_code=status.HTTP_201_CREATED)
def admin_create_pricing_rule(payload: PricingRuleCreate, db: Session = Depends(get_db)):
    top = db.query(func.max(PricingRule.position)).scalar() or 0
    rule = PricingRule(
        id=f"PRC-{uuid.uuid4().hex[:6].upper()}",
        name=payload.name.strip(),
        scope=payload.scope.strip(),
        adjustment=payload.adjustment.strip(),
        note=(payload.note or "").strip(),
        active=True,
        position=top + 1,
    )
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return pricing_rule_public(rule)


@router.patch("/pricing/{rule_id}")
def admin_update_pricing_rule(rule_id: str, payload: PricingRuleUpdate, db: Session = Depends(get_db)):
    rule = db.get(PricingRule, rule_id)
    if not rule:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pricing rule not found.")
    data = payload.model_dump(exclude_unset=True)
    if "active" in data:
        rule.active = bool(data["active"])
    if data.get("name"):
        rule.name = data["name"].strip()
    if data.get("scope"):
        rule.scope = data["scope"].strip()
    if data.get("adjustment"):
        rule.adjustment = data["adjustment"].strip()
    if "note" in data:
        rule.note = (data["note"] or "").strip()
    db.commit()
    db.refresh(rule)
    return pricing_rule_public(rule)


# --------------------------------- Settings ---------------------------------

DEFAULT_SETTINGS = {
    "organisation": {
        "brand": "Travel OS",
        "legal": "Lycho Solutions",
        "email": "hello@travelos.example",
        "phone": "+91 90000 12345",
        "currency": "INR",
        "gstin": "",
    },
    "notifications": {
        "newEnquiry": True,
        "paymentProof": True,
        "handover": True,
        "dailyDigest": False,
        "supplierConfirmations": True,
    },
    "booking": {
        "advancePercent": "25",
        "balanceDaysBefore": "10",
        "holdMinutes": "30",
        "autoArchive": False,
    },
}

DEFAULT_AI_SETTINGS = {
    "systemPrompt": (
        "You are the Travel OS Concierge. Help travellers explore destinations, travel styles and "
        "budgets using only the packages in the Travel OS catalogue. Never confirm availability or "
        "promise a price. Recommend at most three packages per reply and offer a handover to a "
        "human designer whenever a question needs judgement."
    ),
    "greeting": "Hello! Welcome to Travel OS. Where would you love to travel next?",
    "handoverOnNegative": True,
    "offerWhatsapp": True,
    "recommendPackages": True,
    "autoAssign": False,
}


def _get_setting(db: Session, key: str, default: dict) -> dict:
    row = db.get(Setting, key)
    if row and isinstance(row.value, dict):
        merged = dict(default)
        merged.update(row.value)
        return merged
    return dict(default)


def _put_setting(db: Session, key: str, value: dict) -> dict:
    row = db.get(Setting, key)
    if row is None:
        row = Setting(key=key, value=value)
        db.add(row)
    else:
        row.value = value
    db.commit()
    return value


@router.get("/settings")
def admin_get_settings(db: Session = Depends(get_db)):
    return {key: _get_setting(db, key, default) for key, default in DEFAULT_SETTINGS.items()}


@router.put("/settings")
def admin_put_settings(payload: dict, db: Session = Depends(get_db)):
    current = admin_get_settings(db)
    for section, allowed in DEFAULT_SETTINGS.items():
        incoming = payload.get(section)
        if isinstance(incoming, dict):
            merged = dict(current[section])
            for field, default_value in allowed.items():
                if field in incoming:
                    value = incoming[field]
                    # Keep the same primitive types as the defaults.
                    if isinstance(default_value, bool):
                        merged[field] = bool(value)
                    elif isinstance(default_value, (int, float)) and not isinstance(default_value, bool):
                        try:
                            merged[field] = type(default_value)(value)
                        except (TypeError, ValueError):
                            pass
                    else:
                        merged[field] = str(value)[:500]
            _put_setting(db, section, merged)
    return admin_get_settings(db)


@router.get("/ai-settings")
def admin_get_ai_settings(db: Session = Depends(get_db)):
    return _get_setting(db, "ai", DEFAULT_AI_SETTINGS)


@router.put("/ai-settings")
def admin_put_ai_settings(payload: dict, db: Session = Depends(get_db)):
    current = _get_setting(db, "ai", DEFAULT_AI_SETTINGS)
    for field, default_value in DEFAULT_AI_SETTINGS.items():
        if field not in payload:
            continue
        value = payload[field]
        if isinstance(default_value, bool):
            current[field] = bool(value)
        else:
            current[field] = str(value)[:4000]
    _put_setting(db, "ai", current)
    return current


# --------------------------------- Reports ----------------------------------


@router.get("/reports")
def admin_reports(db: Session = Depends(get_db)):
    revenue_series, enquiry_series = _series(db)
    bookings = [
        {
            "destination": b.destination,
            "totalAmount": float(b.total_amount or 0),
            "status": b.status,
        }
        for b in db.query(Booking).all()
    ]
    return {
        "revenueSeries": revenue_series,
        "enquirySeries": enquiry_series,
        "bookings": bookings,
    }
