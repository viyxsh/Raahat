from fastapi import APIRouter, Depends, Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Ticket
from ..schemas import TicketCreate, TicketOut

router = APIRouter()


@router.post("/simulate/sms", response_model=TicketOut, status_code=201)
def simulate_sms(payload: TicketCreate, response: Response, db: Session = Depends(get_db)):
    """Stores a fake inbound SMS as a ticket, the same way a real SMS gateway
    webhook will once one is connected. If the client names its submission
    (client_id) and that submission already arrived, the existing ticket is
    returned with 200 instead of a duplicate with 201."""
    if payload.client_id is not None:
        existing = db.query(Ticket).filter(Ticket.client_id == payload.client_id).first()
        if existing is not None:
            response.status_code = 200
            return existing
    ticket = Ticket(
        text=payload.message,
        phone=payload.phone,
        lat=payload.lat,
        lng=payload.lng,
        client_id=payload.client_id,
    )
    db.add(ticket)
    try:
        db.commit()
    except IntegrityError:
        # two requests with the same client_id raced; the winner stands
        db.rollback()
        response.status_code = 200
        return db.query(Ticket).filter(Ticket.client_id == payload.client_id).first()
    db.refresh(ticket)
    return ticket
