"""Model → API serializers. Every payload matches the TypeScript types in lib/types.ts."""

from datetime import date, datetime

from .models import (
    Booking,
    Conversation,
    Departure,
    Destination,
    Enquiry,
    Lead,
    Notification,
    Package,
    Payment,
    PricingRule,
    Refund,
    StaffMember,
    Supplier,
    User,
)


def _iso(value) -> str | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, date):
        return value.isoformat()
    return str(value)


def _day(value) -> str | None:
    return value.isoformat() if isinstance(value, (date, datetime)) else value


def _num(value) -> float:
    return float(value or 0)


def package_public(pkg: Package) -> dict:
    return {
        "id": pkg.id,
        "slug": pkg.slug,
        "name": pkg.name,
        "destination": pkg.destination,
        "destinationSlug": pkg.destination_slug,
        "region": pkg.region,
        "category": pkg.category,
        "styles": pkg.styles or [],
        "styleLabel": pkg.style_label,
        "durationDays": pkg.duration_days,
        "durationNights": pkg.duration_nights,
        "price": _num(pkg.price),
        "currency": pkg.currency or "INR",
        "shortDescription": pkg.short_description,
        "description": pkg.description,
        "image": pkg.image,
        "gallery": pkg.gallery or [],
        "highlights": pkg.highlights or [],
        "itinerary": pkg.itinerary or [],
        "inclusions": pkg.inclusions or [],
        "exclusions": pkg.exclusions or [],
        "accommodation": pkg.accommodation,
        "transport": pkg.transport,
        "importantInfo": pkg.important_info or [],
        "cancellationPolicy": pkg.cancellation_policy or [],
        "rating": pkg.rating or 0,
        "reviewCount": pkg.review_count or 0,
    }


def package_admin(pkg: Package) -> dict:
    return {
        "id": pkg.id,
        "slug": pkg.slug,
        "name": pkg.name,
        "destination": pkg.destination,
        "category": pkg.category,
        "durationDays": pkg.duration_days,
        "durationNights": pkg.duration_nights,
        "price": _num(pkg.price),
        "status": pkg.status,
        "nextDeparture": _day(pkg.next_departure),
        "updatedAt": _day(pkg.updated_at),
    }


def destination_public(d: Destination) -> dict:
    return {
        "slug": d.slug,
        "name": d.name,
        "region": d.region,
        "country": d.country,
        "category": d.category,
        "tagline": d.tagline,
        "description": d.description,
        "image": d.image,
        "bestTime": d.best_time,
        "idealDuration": d.ideal_duration,
        "highlights": d.highlights or [],
        "startingPrice": _num(d.starting_price),
    }


def enquiry_public(e: Enquiry) -> dict:
    return {
        "id": e.id,
        "customerName": e.customer_name,
        "email": e.email,
        "phone": e.phone,
        "packageName": e.package_name,
        "packageSlug": e.package_slug,
        "destination": e.destination,
        "travellers": e.travellers,
        "travelDate": _day(e.travel_date),
        "budget": _num(e.budget) if e.budget is not None else None,
        "message": e.message,
        "status": e.status,
        "createdAt": _iso(e.created_at),
        "source": e.source,
        "assignedTo": e.assigned_to,
    }


def booking_public(b: Booking) -> dict:
    return {
        "id": b.id,
        "packageName": b.package_name,
        "packageSlug": b.package_slug,
        "destination": b.destination,
        "image": b.image,
        "customerName": b.customer_name,
        "customerEmail": b.customer_email,
        "customerPhone": b.customer_phone,
        "travelDate": _day(b.travel_date),
        "createdAt": _iso(b.created_at),
        "status": b.status,
        "travellers": b.travellers or [],
        "totalAmount": _num(b.total_amount),
        "paidAmount": _num(b.paid_amount),
        "paymentStatus": b.payment_status,
        "supplierStatus": b.supplier_status,
        "timeline": b.timeline or [],
        "notes": b.notes or None,
    }


def payment_public(p: Payment) -> dict:
    return {
        "id": p.id,
        "bookingId": p.booking_id,
        "customerName": p.customer_name,
        "amount": _num(p.amount),
        "method": p.method,
        "reference": p.reference,
        "status": p.status,
        "receivedAt": _iso(p.received_at),
    }


def refund_public(r: Refund) -> dict:
    return {
        "id": r.id,
        "bookingId": r.booking_id,
        "customerName": r.customer_name,
        "amount": _num(r.amount),
        "reason": r.reason,
        "status": r.status,
        "requestedAt": _iso(r.requested_at),
    }


def lead_public(l: Lead) -> dict:
    return {
        "id": l.id,
        "name": l.name,
        "email": l.email,
        "phone": l.phone,
        "interest": l.interest,
        "stage": l.stage,
        "value": _num(l.value),
        "owner": l.owner,
        "createdAt": _iso(l.created_at),
    }


def customer_public(u: User, db=None) -> dict:
    trips = 0
    lifetime = 0.0
    last_active = u.last_active
    joined = u.created_at
    if db is not None:
        bookings = [
            b for b in db.query(Booking).filter(Booking.customer_email == u.email).all()
            if b.status not in ("cancelled", "rejected", "refunded")
        ]
        confirmed = [b for b in bookings if b.status == "confirmed"]
        trips = len(confirmed)
        lifetime = sum(_num(b.total_amount) for b in confirmed)
        dates = [b.created_at for b in bookings if b.created_at] + [u.last_active]
        last_active = max(dates) if dates else u.last_active
        joined = u.created_at
    return {
        "id": u.public_id,
        "name": u.name,
        "email": u.email,
        "phone": u.phone,
        "city": u.city,
        "trips": trips,
        "lifetimeValue": lifetime,
        "lastActive": _day(last_active),
        "joinedAt": _day(joined),
    }


def conversation_public(c: Conversation) -> dict:
    return {
        "id": c.id,
        "customerName": c.customer_name,
        "phone": c.phone,
        "channel": c.channel,
        "subject": c.subject,
        "status": c.status,
        "assignedTo": c.assigned_to,
        "waitingSince": _iso(c.waiting_since),
        "messages": c.messages or [],
    }


def departure_public(d: Departure) -> dict:
    return {
        "id": d.id,
        "packageName": d.package_name,
        "departureDate": _day(d.departure_date),
        "seatsTotal": d.seats_total,
        "seatsBooked": d.seats_booked,
        "status": d.status,
        "price": _num(d.price),
    }


def supplier_public(s: Supplier) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "type": s.type,
        "region": s.region,
        "contact": s.contact,
        "confirmationsPending": s.confirmations_pending,
        "status": s.status,
    }


def staff_public(s: StaffMember) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "role": s.role,
        "email": s.email,
        "openItems": s.open_items,
        "status": s.status,
    }


def notification_public(n: Notification) -> dict:
    return {
        "id": n.id,
        "title": n.title,
        "body": n.body,
        "at": _iso(n.at),
        "kind": n.kind,
        "read": n.read,
    }


def pricing_rule_public(r: PricingRule) -> dict:
    return {
        "id": r.id,
        "name": r.name,
        "scope": r.scope,
        "adjustment": r.adjustment,
        "active": r.active,
        "note": r.note,
    }


def profile_public(u: User) -> dict:
    return {
        "name": u.name,
        "email": u.email,
        "phone": u.phone,
        "city": u.city,
        "joinedAt": _day(u.created_at),
        "preferences": {
            "dietary": u.dietary,
            "pace": u.pace,
            "roomPreference": u.room_preference,
            "communications": u.communications,
        },
    }
