from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Ticket
from ..schemas import TicketCreate, TicketOut
from ..sectors import resolve_place
from ..sms_parse import parse_structured_sms

router = APIRouter()


@router.post("/simulate/sms", response_model=TicketOut, status_code=201)
def simulate_sms(payload: TicketCreate, response: Response, db: Session = Depends(get_db)):
    """Stores a fake inbound SMS as a ticket, the same way a real SMS gateway
    webhook will once one is connected.

    Two messages matter here. First, a structured message such as
    "NEED WATER 5 SECTOR3" names its own category and place, so the ticket is
    committed with the category already set and the sector lookup fills in
    coordinates SMS cannot carry. Anything else falls back to free text and
    stays unclassified until the classifier sees it. Second, if the client
    names its submission (client_id) and that submission already arrived, the
    existing ticket is returned with 200 instead of a duplicate with 201."""
    if payload.client_id is not None:
        existing = db.query(Ticket).filter(Ticket.client_id == payload.client_id).first()
        if existing is not None:
            response.status_code = 200
            return existing

    parsed = parse_structured_sms(payload.message)
    lat, lng = payload.lat, payload.lng
    if lat is None or lng is None:
        place = resolve_place(parsed["place"]) if parsed else None
        if place is None:
            raise HTTPException(
                status_code=422,
                detail="location missing: send SECTORn or coordinates",
            )
        lat, lng = place

    ticket = Ticket(
        text=payload.message,
        phone=payload.phone,
        lat=lat,
        lng=lng,
        category=parsed["category"] if parsed else None,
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
