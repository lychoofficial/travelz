import time
from collections import defaultdict, deque
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..ratelimit import rate_limit
from ..schemas import LoginRequest, RegisterRequest, TokenResponse
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(tags=["auth"])

# Simple in-memory login rate limit: 10 attempts per IP per 5 minutes.
_attempts: dict[str, deque] = defaultdict(deque)
WINDOW_SECONDS = 300
MAX_ATTEMPTS = 10


def _rate_limit(request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    now = time.time()
    bucket = _attempts[ip]
    while bucket and now - bucket[0] > WINDOW_SECONDS:
        bucket.popleft()
    if len(bucket) >= MAX_ATTEMPTS:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many sign-in attempts. Try again in a few minutes.")
    bucket.append(now)


def _next_public_id(db: Session) -> str:
    used = {u.public_id for u in db.query(User.public_id).all()}
    number = 1000
    while f"CUS-{number}" in used:
        number += 1
    return f"CUS-{number}"


@router.post("/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    _rate_limit(request)
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash) or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password.")
    user.last_active = datetime.now(timezone.utc)
    db.commit()
    return TokenResponse(
        access_token=create_access_token(user.id, user.role, user.name),
        role=user.role,
        name=user.name,
        email=user.email,
    )


@router.post("/customers", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    rate_limit(request, "register", max_attempts=10)
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")
    user = User(
        public_id=_next_public_id(db),
        name=payload.name.strip(),
        email=payload.email,
        phone=payload.phone.strip(),
        password_hash=hash_password(payload.password),
        role="customer",
    )
    db.add(user)
    db.commit()
    return {"id": user.public_id, "message": "Account created."}


@router.get("/auth/me")
def me(user: User = Depends(get_current_user)):
    return {"id": user.id, "publicId": user.public_id, "name": user.name, "email": user.email, "role": user.role}
