
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.schemas.ticket_message import (
    TicketMessageCreate,
    TicketMessageResponse,
)
from app.models.ticket import TicketStatus
from app.services.ticket_message_service import TicketMessageService
import logging

logger = logging.getLogger(__name__)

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
    
# Generate an AI response draft
@router.post(
    "/{ticket_id}/generate-ai-response",
)
def generate_ai_response(
    ticket_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        draft = TicketMessageService.generate_ai_response(
            db=db,
            ticket_id=ticket_id,
            current_user=current_user,
        )

        return {
            "ticket_id": str(ticket_id),
            "draft": draft,
            "message": "AI response draft generated successfully.",
        }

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

    
    except Exception as error:
        logger.exception(
            "AI response generation failed for ticket_id=%s",
            ticket_id,
        )

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI response generation is temporarily unavailable.",
        ) from error
    