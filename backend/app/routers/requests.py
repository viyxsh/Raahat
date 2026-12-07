from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Ticket
from ..schemas import STATUS_ORDER, TicketList, TicketOut, TicketUpdate

router = APIRouter()


@router.get("/requests", response_model=TicketList)
def list_requests(db: Session = Depends(get_db)):
    tickets = db.query(Ticket).order_by(Ticket.created_at.desc(), Ticket.id.desc()).all()
    return {"tickets": tickets}


@router.get("/requests/{ticket_id}", response_model=TicketOut)
def get_request(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="ticket not found")
    return ticket


@router.patch("/requests/{ticket_id}", response_model=TicketOut)
def update_request(ticket_id: int, payload: TicketUpdate, db: Session = Depends(get_db)):
    """The classifier sets category and urgency, the coordinator dashboard
    moves status along. Status moves one way only, so a stale dashboard
    tab can never drag a ticket backwards (409 if it tries)."""
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="ticket not found")
    changes = payload.model_dump(exclude_unset=True)
    new_status = changes.get("status")
    if new_status is not None and STATUS_ORDER[new_status] <= STATUS_ORDER[ticket.status]:
        raise HTTPException(
            status_code=409,
            detail=f"status can only move forward ({ticket.status} -> {new_status})",
        )
    for field, value in changes.items():
        setattr(ticket, field, value)
    ticket.version += 1
    db.commit()
    db.refresh(ticket)
    return ticket
