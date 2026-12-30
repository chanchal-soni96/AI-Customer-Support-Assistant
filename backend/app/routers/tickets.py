
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.ticket import TicketStatus, TicketPriority
from app.schemas.ticket import (
    TicketCreate,
    TicketUpdate,
    TicketResponse,
    TicketAssign,
    TicketPaginatedResponse,
)
from app.services.ticket_service import TicketService


router = APIRouter(
    prefix="/api/v1/tickets",
    tags=["Tickets"],
)


# Create a ticket
@router.post(
    "/",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.create_ticket(
            db=db,
            customer=current_user,
            ticket_data=ticket_data,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )


# Get logged-in customer's tickets
@router.get(
    "/my-tickets",
    response_model=list[TicketResponse],
)
def get_my_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return TicketService.get_customer_tickets(
        db=db,
        customer=current_user,
    )


# Get tickets assigned to logged-in agent
@router.get(
    "/assigned-to-me",
    response_model=list[TicketResponse],
)
def get_assigned_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.get_assigned_tickets(
            db=db,
            current_user=current_user,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )


# Search, filter and paginate tickets
@router.get(
    "/search",
    response_model=TicketPaginatedResponse,
)
def search_tickets(
    search: str | None = None,
    status_filter: TicketStatus | None = None,
    priority: TicketPriority | None = None,
    category: str | None = None,
    page: int = 1,
    page_size: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.search_tickets(
            db=db,
            current_user=current_user,
            search=search,
            status=status_filter,
            priority=priority,
            category=category,
            page=page,
            page_size=page_size,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


# Get all tickets (admin only)
@router.get(
    "/",
    response_model=list[TicketResponse],
)
def get_all_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.get_all_tickets(
            db=db,
            current_user=current_user,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )


# Get active support agents (admin only)
@router.get(
    "/admin/agents",
    response_model=list[dict[str, str]],
)
def get_available_agents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can view available agents.",
        )

    agents = db.scalars(
        select(User)
        .where(
            User.role == UserRole.AGENT,
            User.is_active.is_(True),
        )
        .order_by(User.full_name.asc())
    ).all()

    return [
        {
            "id": str(agent.id),
            "full_name": agent.full_name,
            "email": agent.email,
        }
        for agent in agents
    ]

# Get ticket by ID
@router.get(
    "/{ticket_id}",
    response_model=TicketResponse,
)

def get_ticket_by_id(
    ticket_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.get_ticket_by_id(
            db=db,
            ticket_id=ticket_id,
            current_user=current_user,
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )


# Update ticket (admin only)
@router.patch(
    "/{ticket_id}",
    response_model=TicketResponse,
)
def update_ticket(
    ticket_id: UUID,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.update_ticket(
            db=db,
            ticket_id=ticket_id,
            current_user=current_user,
            status=ticket_data.status,
            priority=ticket_data.priority,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


# Assign or reassign ticket (admin only)
@router.patch(
    "/{ticket_id}/assign",
    response_model=TicketResponse,
)
def assign_ticket(
    ticket_id: UUID,
    assignment_data: TicketAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketService.assign_ticket(
            db=db,
            ticket_id=ticket_id,
            agent_id=assignment_data.agent_id,
            current_user=current_user,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


# Delete ticket (admin only)
@router.delete(
    "/{ticket_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_ticket(
    ticket_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        TicketService.delete_ticket(
            db=db,
            ticket_id=ticket_id,
            current_user=current_user,
        )
    except PermissionError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
