
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.models.ticket import TicketStatus, TicketPriority
from app.repositories.ticket_repository import TicketRepository
from app.repositories.user_repository import UserRepository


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

        # Agents can only access tickets assigned to them
        if (
            current_user.role == UserRole.AGENT
            and ticket.assigned_to != current_user.id
        ):
            raise PermissionError("This ticket is not assigned to you")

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
    def assign_ticket(
        db: Session,
        ticket_id: UUID,
        agent_id: UUID,
        current_user: User,
    ):
        if current_user.role != UserRole.ADMIN:
            raise PermissionError("Only admins can assign tickets")

        ticket = TicketRepository.get_by_id(
            db=db,
            ticket_id=ticket_id,
        )

        if ticket is None:
            raise LookupError("Ticket not found")

        agent = UserRepository.get_by_id(
            db=db,
            user_id=agent_id,
        )

        if agent is None:
            raise LookupError("Agent not found")

        if agent.role != UserRole.AGENT:
            raise ValueError("Tickets can only be assigned to agents")

        if not agent.is_active:
            raise ValueError("Cannot assign tickets to inactive agents")

        return TicketRepository.assign(
            db=db,
            ticket=ticket,
            agent_id=agent.id,
        )

    @staticmethod
    def get_assigned_tickets(
        db: Session,
        current_user: User,
    ):
        if current_user.role != UserRole.AGENT:
            raise PermissionError("Only agents can view assigned tickets")

        return TicketRepository.get_by_assignee(
            db=db,
            agent_id=current_user.id,
        )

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
