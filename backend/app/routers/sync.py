from fastapi import APIRouter, Depends
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Ticket
from ..schemas import (
    STATUS_ORDER,
    RejectedAction,
    SyncRequest,
    SyncResult,
    TicketCreate,
    TicketStatus,
)

router = APIRouter()


@router.post("/sync", response_model=SyncResult)
def sync_batch(payload: SyncRequest, db: Session = Depends(get_db)):
    """Batch endpoint for the offline apps. Every action carries the
    client-generated client_id, so a batch replayed after a dropped
    connection applies nothing twice: already-applied creations come back
    as duplicates, and status updates that already happened are rejected
    as non-forward. One bad action never sinks the rest of the batch."""
    result = SyncResult()
    for action in payload.actions:
        if action.kind == "create_ticket":
            _sync_create(action, db, result)
        elif action.kind == "update_status":
            _sync_status(action, db, result)
        else:  # guarded by Literal, kept for clarity
            result.rejected.append(
                RejectedAction(client_id=action.client_id, reason="unknown action kind")
            )
    db.commit()
    return result


def _sync_create(action, db: Session, result: SyncResult) -> None:
    try:
        fields = TicketCreate(**action.payload)
    except ValidationError as e:
        result.rejected.append(
            RejectedAction(client_id=action.client_id, reason=e.errors()[0]["msg"])
        )
        return
    if fields.lat is None or fields.lng is None:
        # the offline apps have GPS, so the sync path requires coordinates
        result.rejected.append(
            RejectedAction(
                client_id=action.client_id, reason="location missing: lat and lng required"
            )
        )
        return
    # already applied on an earlier attempt -> acknowledge without side effects
    existing = db.query(Ticket).filter(Ticket.client_id == action.client_id).first()
    if existing is not None:
        result.duplicates.append(action.client_id)
        return
    ticket = Ticket(
        text=fields.message,
        phone=fields.phone,
        lat=fields.lat,
        lng=fields.lng,
        client_id=action.client_id,
        status="new",
    )
    db.add(ticket)
    try:
        db.flush()  # assigns id; the unique index is the race backstop
        result.accepted.append(ticket.id)
    except IntegrityError:
        db.rollback()
        result.duplicates.append(action.client_id)


def _sync_status(action, db: Session, result: SyncResult) -> None:
    ticket_id = action.payload.get("ticket_id")
    status = action.payload.get("status")
    if not isinstance(ticket_id, int) or status not in STATUS_ORDER:
        result.rejected.append(
            RejectedAction(
                client_id=action.client_id,
                reason="payload needs ticket_id (int) and a valid status",
            )
        )
        return
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        result.rejected.append(
            RejectedAction(client_id=action.client_id, reason="ticket not found")
        )
        return
    if STATUS_ORDER[status] <= STATUS_ORDER[ticket.status]:
        result.rejected.append(
            RejectedAction(
                client_id=action.client_id,
                reason=f"status can only move forward ({ticket.status} -> {status})",
            )
        )
        return
    ticket.status = status
    ticket.version += 1
    result.accepted.append(ticket.id)
