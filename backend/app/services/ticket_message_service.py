
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.repositories.ticket_repository import TicketRepository
from app.repositories.ticket_message_repository import TicketMessageRepository


class TicketMessageService:

    @staticmethod
    def send_message(
        db: Session,
        ticket_id,
        current_user: User,
        body: str,
    ):
        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found.")

        if (
            current_user.role != UserRole.ADMIN
            and ticket.customer_id != current_user.id
        ):
            raise PermissionError("You cannot access this ticket.")

        if ticket.status.value == "closed":
            raise ValueError("Cannot send messages to a closed ticket.")

        return TicketMessageRepository.create(
            db=db,
            ticket_id=ticket_id,
            sender_id=current_user.id,
            body=body,
        )

    @staticmethod
    def get_conversation(
        db: Session,
        ticket_id,
        current_user: User,
    ):
        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found.")

        if (
            current_user.role != UserRole.ADMIN
            and ticket.customer_id != current_user.id
        ):
            raise PermissionError("You cannot access this ticket.")

        return TicketMessageRepository.get_by_ticket(
            db=db,
            ticket_id=ticket_id,
        )
