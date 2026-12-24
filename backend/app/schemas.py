from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EMAIL_RE_NOTE = "Enter a valid email address."


def _clean_email(value: str) -> str:
    value = value.strip().lower()
    if "@" not in value or "." not in value.split("@")[-1]:
        raise ValueError(EMAIL_RE_NOTE)
    return value


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=160)
    password: str = Field(min_length=1, max_length=200)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        return _clean_email(v)


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=160)
    phone: str = Field(min_length=8, max_length=40)
    password: str = Field(min_length=8, max_length=200)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        return _clean_email(v)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        return v.strip()


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    email: str


class ProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    phone: str | None = Field(default=None, max_length=40)
    city: str | None = Field(default=None, max_length=80)
    dietary: str | None = Field(default=None, max_length=120)
    pace: str | None = Field(default=None, max_length=80)
    roomPreference: str | None = Field(default=None, max_length=160)


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=160)
    phone: str = Field(min_length=8, max_length=40)
    travellers: int = Field(ge=1, le=30)
    travelDate: str = Field(min_length=4, max_length=40)
    budget: float | None = Field(default=None, ge=0, le=10_000_000)
    message: str = Field(min_length=10, max_length=1200)
    packageName: str | None = Field(default=None, max_length=200)
    packageSlug: str | None = Field(default=None, max_length=160)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        return _clean_email(v)

    @field_validator("travelDate")
    @classmethod
    def valid_date(cls, v: str) -> str:
        try:
            date.fromisoformat(v[:10])
        except ValueError:
            raise ValueError("Choose a valid travel date.")
        return v


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=160)
    phone: str = Field(min_length=8, max_length=40)
    subject: str = Field(min_length=3, max_length=120)
    message: str = Field(min_length=10, max_length=1200)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        return _clean_email(v)


class ChatTurn(BaseModel):
    model_config = ConfigDict(extra="ignore")

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatTurn] = Field(min_length=1, max_length=16)
    conversation_id: str | None = Field(default=None, max_length=40)
    visitor_name: str | None = Field(default=None, max_length=120)


# ------------------------------- Admin writes -------------------------------


class AdminPackageUpsert(BaseModel):
    name: str | None = Field(default=None, min_length=3, max_length=200)
    destination: str | None = Field(default=None, max_length=120)
    category: Literal["domestic", "international"] | None = None
    durationDays: int | None = Field(default=None, ge=1, le=60)
    durationNights: int | None = Field(default=None, ge=0, le=60)
    price: float | None = Field(default=None, gt=0, le=10_000_000)
    status: Literal["published", "draft", "archived"] | None = None


class EnquiryUpdate(BaseModel):
    status: Literal["new", "contacted", "quoted", "converted", "closed"] | None = None
    assignedTo: str | None = Field(default=None, max_length=120)
    note: str | None = Field(default=None, max_length=1000)


class BookingUpdate(BaseModel):
    status: Literal[
        "requested", "pending_review", "payment_pending", "payment_verification",
        "confirmed", "rejected", "cancelled", "refunded",
    ] | None = None
    supplierStatus: Literal["not_requested", "requested", "confirmed"] | None = None
    note: str | None = Field(default=None, max_length=1000)


class ConversationUpdate(BaseModel):
    assignedTo: str | None = Field(default=None, max_length=120)
    status: Literal["ai_handling", "needs_human", "with_staff", "resolved"] | None = None


class ConversationMessageCreate(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class PricingRuleCreate(BaseModel):
    name: str = Field(min_length=3, max_length=160)
    scope: str = Field(min_length=3, max_length=200)
    adjustment: str = Field(min_length=1, max_length=60)
    note: str | None = Field(default=None, max_length=500)


class PricingRuleUpdate(BaseModel):
    active: bool | None = None
    name: str | None = Field(default=None, min_length=3, max_length=160)
    scope: str | None = Field(default=None, max_length=200)
    adjustment: str | None = Field(default=None, max_length=60)
    note: str | None = Field(default=None, max_length=500)
