import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, String
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


def _new_client_id() -> str:
    return str(uuid.uuid4())


class Ticket(Base):
    __tablename__ = "tickets"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    text: Mapped[str] = mapped_column(String(500))
    phone: Mapped[str] = mapped_column(String(20))
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    # filled by the classifier once it runs, null until then
    category: Mapped[str | None] = mapped_column(String(20), nullable=True)
    urgency: Mapped[str | None] = mapped_column(String(20), nullable=True)
    # new, then flagged by duplicate checks, verified by a coordinator, assigned last
    status: Mapped[str] = mapped_column(String(20), default="new")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    # v2 offline-sync fields: the submitting client names the ticket so a
    # retried submission can be matched instead of duplicated. The server
    # generates one when the client does not send it (e.g. the SMS gateway).
    client_id: Mapped[str] = mapped_column(
        String(36), unique=True, index=True, default=_new_client_id
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    # increments on every accepted change, so a client can detect stale writes
    version: Mapped[int] = mapped_column(default=1)
