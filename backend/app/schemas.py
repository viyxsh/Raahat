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
    # SMS carries no GPS: on the SMS path the sector lookup fills these in,
    # so they are optional here and required after location resolution.
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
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
    lat: float | None
    lng: float | None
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


# ---- volunteers and assignments --------------------------------------------

AssignmentStatus = Literal["pending", "accepted", "done", "cancelled"]


class VolunteerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    phone: str = Field(min_length=5, max_length=20)
    skills: str = Field(default="", max_length=200)


class VolunteerOut(BaseModel):
    id: int
    name: str
    phone: str
    skills: str

    model_config = {"from_attributes": True}


class AssignmentCreate(BaseModel):
    ticket_id: int
    volunteer_id: int


class AssignmentOut(BaseModel):
    id: int
    ticket_id: int
    volunteer_id: int
    status: AssignmentStatus
    created_at: datetime

    model_config = {"from_attributes": True}


class AssignmentUpdate(BaseModel):
    status: AssignmentStatus


class TaskOut(BaseModel):
    """One row of a volunteer's task list: the assignment plus the ticket
    they are acting on."""
    assignment_id: int
    assignment_status: AssignmentStatus
    ticket_id: int
    text: str
    ticket_status: TicketStatus
    category: Category | None
    urgency: Urgency | None
    lat: float
    lng: float

    model_config = {"from_attributes": True}
