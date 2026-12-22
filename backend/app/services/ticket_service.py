from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.models.ticket import TicketStatus, TicketPriority
from app.repositories.ticket_repository import TicketRepository


class TicketService:

    @staticmethod
    def create_ticket(
        db: Session,
        customer: User,
        ticket_data,
    ):
        if customer.role != UserRole.CUSTOMER:
            raise ValueError("Only customers can create tickets")

        return TicketRepository.create(
            db=db,
            subject=ticket_data.subject,
            description=ticket_data.description,
            category=ticket_data.category,
            customer_id=customer.id,
        )

    @staticmethod
    def get_customer_tickets(
        db: Session,
        customer: User,
    ):
        return TicketRepository.get_by_customer(
            db=db,
            customer_id=customer.id,
        )

    @staticmethod
    def get_ticket_by_id(
        db: Session,
        ticket_id: UUID,
        current_user: User,
    ):
        ticket = TicketRepository.get_by_id(
            db=db,
            ticket_id=ticket_id,
        )

        if ticket is None:
            raise LookupError("Ticket not found")

        # Customers can only access their own tickets
        if (
            current_user.role == UserRole.CUSTOMER
            and ticket.customer_id != current_user.id
        ):
            raise PermissionError("You cannot access this ticket")

        return ticket

    @staticmethod
    def get_all_tickets(
        db: Session,
        current_user: User,
    ):
        if current_user.role != UserRole.ADMIN:
            raise PermissionError("Admin access required")

        return TicketRepository.get_all(db)

    @staticmethod
    def update_ticket(
        db: Session,
        ticket_id: UUID,
        current_user: User,
        status: TicketStatus | None = None,
        priority: TicketPriority | None = None,
    ):
        if current_user.role != UserRole.ADMIN:
            raise PermissionError("Only admins can update tickets")

        ticket = TicketRepository.get_by_id(
            db=db,
            ticket_id=ticket_id,
        )

        if ticket is None:
            raise LookupError("Ticket not found")

        return TicketRepository.update(
            db=db,
            ticket=ticket,
            status=status,
            priority=priority,
        )

    @staticmethod
    def delete_ticket(
        db: Session,
        ticket_id: UUID,
        current_user: User,
    ):
        if current_user.role != UserRole.ADMIN:
            raise PermissionError("Only admins can delete tickets")

        ticket = TicketRepository.get_by_id(
            db=db,
            ticket_id=ticket_id,
        )

        if ticket is None:
            raise LookupError("Ticket not found")

        TicketRepository.delete(db, ticket)