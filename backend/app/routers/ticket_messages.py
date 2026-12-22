
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.ticket_message import (
    TicketMessageCreate,
    TicketMessageResponse,
)
from app.services.ticket_message_service import TicketMessageService


router = APIRouter(
    prefix="/api/v1/tickets",
    tags=["Ticket Conversations"],
)


# Send a message to a ticket
@router.post(
    "/{ticket_id}/messages",
    response_model=TicketMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def send_message(
    ticket_id: UUID,
    message_data: TicketMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketMessageService.send_message(
            db=db,
            ticket_id=ticket_id,
            current_user=current_user,
            body=message_data.body,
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

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


# Get complete conversation history
@router.get(
    "/{ticket_id}/messages",
    response_model=list[TicketMessageResponse],
)
def get_conversation(
    ticket_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return TicketMessageService.get_conversation(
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
