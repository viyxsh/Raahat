from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

Category = Literal["medical", "water", "shelter", "other"]
Urgency = Literal["low", "medium", "high", "critical"]
TicketStatus = Literal["new", "flagged", "verified", "assigned"]

# one-way lifecycle: a status may only move forward along this order
STATUS_ORDER = {"new": 0, "flagged": 1, "verified": 2, "assigned": 3}


class TicketCreate(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    phone: str = Field(min_length=5, max_length=20)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    # optional: the offline client names its submission so a retry after a
    # dropped connection cannot create a second ticket. Omitted on the SMS
    # gateway path, where the server generates one.
    client_id: str | None = Field(default=None, min_length=8, max_length=36)


class TicketUpdate(BaseModel):
    category: Category | None = None
    urgency: Urgency | None = None
    status: TicketStatus | None = None

    @field_validator("status", mode="before")
    @classmethod
    def status_cannot_be_null(cls, v):
        # status is non-nullable in the DB, so an explicit null must be
        # rejected here with a 422 instead of failing on commit with a 500
        if v is None:
            raise ValueError("status cannot be set to null")
        return v


class TicketOut(BaseModel):
    id: int
    text: str
    phone: str
    lat: float
    lng: float
    category: Category | None
    urgency: Urgency | None
    status: TicketStatus
    created_at: datetime
    client_id: str
    updated_at: datetime
    version: int

    model_config = {"from_attributes": True}


class TicketList(BaseModel):
    tickets: list[TicketOut]


# ---- offline sync contract -------------------------------------------------

SyncKind = Literal["create_ticket", "update_status"]


class SyncAction(BaseModel):
    client_id: str = Field(min_length=8, max_length=36)
    kind: SyncKind
    payload: dict = Field(default_factory=dict)
    client_ts: datetime | None = None


class SyncRequest(BaseModel):
    actions: list[SyncAction] = Field(min_length=1, max_length=100)


class RejectedAction(BaseModel):
    client_id: str
    reason: str


class SyncResult(BaseModel):
    accepted: list[int] = []
    duplicates: list[str] = []
    rejected: list[RejectedAction] = []
