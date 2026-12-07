from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Assignment, Ticket, Volunteer
from ..schemas import (
    AssignmentCreate,
    AssignmentOut,
    AssignmentUpdate,
    TaskOut,
    VolunteerCreate,
    VolunteerOut,
)

router = APIRouter()


@router.post("/volunteers", response_model=VolunteerOut, status_code=201)
def create_volunteer(payload: VolunteerCreate, db: Session = Depends(get_db)):
    volunteer = Volunteer(name=payload.name, phone=payload.phone, skills=payload.skills)
    db.add(volunteer)
    db.commit()
    db.refresh(volunteer)
    return volunteer


@router.post("/assignments", response_model=AssignmentOut, status_code=201)
def create_assignment(payload: AssignmentCreate, db: Session = Depends(get_db)):
    """The coordinator hands a ticket to a volunteer. Both must exist; the
    assignment starts as pending and the volunteer moves it forward."""
    if db.get(Ticket, payload.ticket_id) is None:
        raise HTTPException(status_code=404, detail="ticket not found")
    if db.get(Volunteer, payload.volunteer_id) is None:
        raise HTTPException(status_code=404, detail="volunteer not found")
    assignment = Assignment(
        ticket_id=payload.ticket_id, volunteer_id=payload.volunteer_id
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment


@router.get("/volunteers/{volunteer_id}/tasks", response_model=list[TaskOut])
def volunteer_tasks(volunteer_id: int, db: Session = Depends(get_db)):
    """The offline task list a volunteer's PWA caches and works against."""
    if db.get(Volunteer, volunteer_id) is None:
        raise HTTPException(status_code=404, detail="volunteer not found")
    rows = (
        db.query(Assignment, Ticket)
        .join(Ticket, Assignment.ticket_id == Ticket.id)
        .filter(Assignment.volunteer_id == volunteer_id)
        .order_by(Assignment.created_at.desc(), Assignment.id.desc())
        .all()
    )
    return [
        TaskOut(
            assignment_id=assignment.id,
            assignment_status=assignment.status,
            ticket_id=ticket.id,
            text=ticket.text,
            ticket_status=ticket.status,
            category=ticket.category,
            urgency=ticket.urgency,
            lat=ticket.lat,
            lng=ticket.lng,
        )
        for assignment, ticket in rows
    ]


@router.patch("/assignments/{assignment_id}", response_model=AssignmentOut)
def update_assignment(
    assignment_id: int, payload: AssignmentUpdate, db: Session = Depends(get_db)
):
    """The volunteer's own status moves on the assignment, independent of the
    ticket lifecycle: pending -> accepted -> done (or cancelled)."""
    assignment = db.get(Assignment, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="assignment not found")
    assignment.status = payload.status
    db.commit()
    db.refresh(assignment)
    return assignment
