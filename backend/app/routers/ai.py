import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Conversation, Package, Setting
from ..ratelimit import rate_limit
from ..schemas import ChatRequest

router = APIRouter(tags=["ai"])

ESCALATION_RE = re.compile(
    r"\b(human|agent|real person|someone|speak to|talk to|complaint|refund|emergency|urgent|manager)\b",
    re.IGNORECASE,
)

BUDGET_RE = re.compile(r"(?:under|below|less than|within|upto|up to|max)\s*(?:₹|rs\.?\s*)?(\d[\d,]*)", re.IGNORECASE)

DESTINATION_KEYWORDS = [
    ("kerala", "kerala"), ("backwater", "kerala"),
    ("kashmir", "kashmir"), ("srinagar", "kashmir"), ("gulmarg", "kashmir"),
    ("rajasthan", "rajasthan"), ("udaipur", "rajasthan"), ("jaipur", "rajasthan"),
    ("goa", "goa"), ("maldives", "maldives"),
    ("dubai", "dubai"), ("bali", "bali"), ("singapore", "singapore"),
    ("ooty", "ooty"), ("nilgiri", "ooty"),
]

STYLE_RULES = [
    (re.compile(r"\b(family|kids|children|parents)\b", re.I), "family"),
    (re.compile(r"\b(honeymoon|romantic|couple)\b", re.I), "honeymoon"),
    (re.compile(r"\b(beach|sea|island|coast)\b", re.I), "beach"),
    (re.compile(r"\b(mountain|hill|hills|snow|cool)\b", re.I), "mountain"),
    (re.compile(r"\b(adventure|trek|hike|rafting)\b", re.I), "adventure"),
    (re.compile(r"\b(group|friends|team|batch)\b", re.I), "group"),
    (re.compile(r"\b(heritage|culture|fort|palace|history)\b", re.I), "heritage"),
]

GREETING_RE = re.compile(r"^(hi|hello|hey|namaste|good (morning|evening|afternoon))", re.I)


def _ai_settings(db: Session) -> dict:
    row = db.get(Setting, "ai")
    return row.value if row and isinstance(row.value, dict) else {}


def _match_packages(db: Session, text: str) -> tuple[list[Package], int | None]:
    query = text.lower()
    budget = None
    budget_match = BUDGET_RE.search(query)
    if budget_match:
        try:
            budget = int(budget_match.group(1).replace(",", ""))
        except ValueError:
            budget = None

    shortlist = db.query(Package).filter(Package.status == "published").all()

    destination = next((slug for keyword, slug in DESTINATION_KEYWORDS if keyword in query), None)
    if destination:
        shortlist = [p for p in shortlist if p.destination_slug == destination]

    if re.search(r"\b(international|abroad|overseas)\b", query):
        shortlist = [p for p in shortlist if p.category == "international"]
    elif re.search(r"\b(domestic|india)\b", query):
        shortlist = [p for p in shortlist if p.category == "domestic"]

    style = next((sid for pattern, sid in STYLE_RULES if pattern.search(query)), None)
    if style:
        shortlist = [p for p in shortlist if style in (p.styles or [])]

    if budget:
        within = [p for p in shortlist if float(p.price or 0) <= budget]
        if within:
            shortlist = within

    if not shortlist:
        shortlist = sorted(
            db.query(Package).filter(Package.status == "published").all(),
            key=lambda p: float(p.price or 0),
        )[:3]

    return shortlist[:3], budget


UNAVAILABLE_REPLY = "You're not accessible right now."


def _build_reply(db: Session, text: str) -> tuple[str, list[str]]:
    return UNAVAILABLE_REPLY, []


def _record_conversation(db: Session, conversation_id: str | None, request: ChatRequest, reply: str, escalate: bool) -> str:
    cid = conversation_id or f"CNV-{uuid.uuid4().hex[:6].upper()}"
    conversation = db.get(Conversation, cid)
    now = datetime.now(timezone.utc).isoformat()
    new_messages = [
        {"id": f"m-{uuid.uuid4().hex[:8]}", "from": "customer" if t.role == "user" else "ai",
         "text": t.content, "at": now}
        for t in request.messages
    ]
    if conversation is None:
        first_user = next((t.content for t in request.messages if t.role == "user"), "Chat")
        conversation = Conversation(
            id=cid,
            customer_name=(request.visitor_name or "Website visitor")[:120],
            channel="web",
            subject=first_user[:200],
            status="needs_human" if escalate else "ai_handling",
            messages=[],
        )
        db.add(conversation)
    conversation.messages = (conversation.messages or []) + new_messages
    if escalate and conversation.status == "ai_handling":
        conversation.status = "needs_human"
        conversation.waiting_since = datetime.now(timezone.utc)
    db.commit()
    return cid


@router.post("/ai/chat")
def chat(payload: ChatRequest, request: Request, db: Session = Depends(get_db)):
    rate_limit(request, "ai-chat", max_attempts=30)
    last_user = next((t for t in reversed(payload.messages) if t.role == "user"), None)
    if last_user is None:
        return {"reply": "Please send a message first.", "recommendations": []}

    escalate = bool(ESCALATION_RE.search(last_user.content))
    reply, slugs = _build_reply(db, last_user.content)
    if escalate:
        reply += (
            " I have flagged this conversation for a human designer — you can also reach the team "
            "directly on WhatsApp using the button below."
        )

    recommendations = [
        {"slug": p.slug}
        for p in db.query(Package).filter(Package.slug.in_(slugs), Package.status == "published").all()
    ]
    # Preserve the order produced by the matcher.
    order = {slug: index for index, slug in enumerate(slugs)}
    recommendations.sort(key=lambda item: order.get(item["slug"], 99))

    conversation_id = _record_conversation(db, payload.conversation_id, payload, reply, escalate)
    return {
        "reply": reply,
        "recommendations": recommendations,
        "conversation_id": conversation_id,
        "escalated": escalate,
    }
