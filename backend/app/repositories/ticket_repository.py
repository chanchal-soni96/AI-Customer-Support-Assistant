
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.ticket import Ticket, TicketStatus, TicketPriority


class TicketRepository:

    @staticmethod
    def create(
        db: Session,
        subject: str,
        description: str,
        category: str,
        customer_id: UUID,
    ) -> Ticket:
        ticket = Ticket(
            subject=subject,
            description=description,
            category=category,
            customer_id=customer_id,
        )

        db.add(ticket)
        db.commit()
        db.refresh(ticket)

        return ticket

    @staticmethod
    def get_by_id(
        db: Session,
        ticket_id: UUID,
    ) -> Ticket | None:
        statement = select(Ticket).where(Ticket.id == ticket_id)
        return db.scalar(statement)

    @staticmethod
    def get_by_customer(
        db: Session,
        customer_id: UUID,
    ) -> list[Ticket]:
        statement = (
            select(Ticket)
            .where(Ticket.customer_id == customer_id)
            .order_by(Ticket.created_at.desc())
        )

        return list(db.scalars(statement).all())

    @staticmethod
    def get_all(
        db: Session,
    ) -> list[Ticket]:
        statement = select(Ticket).order_by(Ticket.created_at.desc())
        return list(db.scalars(statement).all())

    @staticmethod
    def assign(
        db: Session,
        ticket: Ticket,
        agent_id: UUID,
    ) -> Ticket:
        ticket.assigned_to = agent_id

        db.commit()
        db.refresh(ticket)

        return ticket

    @staticmethod
    def get_by_assignee(
        db: Session,
        agent_id: UUID,
    ) -> list[Ticket]:
        statement = (
            select(Ticket)
            .where(Ticket.assigned_to == agent_id)
            .order_by(Ticket.created_at.desc())
        )

        return list(db.scalars(statement).all())

    @staticmethod
    def search_and_filter(
        db: Session,
        search: str | None = None,
        status: TicketStatus | None = None,
        priority: TicketPriority | None = None,
        category: str | None = None,
        customer_id: UUID | None = None,
        agent_id: UUID | None = None,
        page: int = 1,
        page_size: int = 10,
    ) -> tuple[list[Ticket], int]:

        statement = select(Ticket)

        # Search tickets by subject
        if search:
            statement = statement.where(
                Ticket.subject.ilike(f"%{search.strip()}%")
            )

        # Filter by status
        if status is not None:
            statement = statement.where(
                Ticket.status == status
            )

        # Filter by priority
        if priority is not None:
            statement = statement.where(
                Ticket.priority == priority
            )

        # Filter by category
        if category:
            statement = statement.where(
                Ticket.category.ilike(f"%{category.strip()}%")
            )

        # Customer can only see their own tickets
        if customer_id is not None:
            statement = statement.where(
                Ticket.customer_id == customer_id
            )

        # Agent can only see assigned tickets
        if agent_id is not None:
            statement = statement.where(
                Ticket.assigned_to == agent_id
            )

        # Count matching tickets before pagination
        count_statement = select(func.count()).select_from(
            statement.subquery()
        )

        total = db.scalar(count_statement) or 0

        # Apply pagination
        statement = (
            statement
            .order_by(Ticket.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )

        tickets = list(db.scalars(statement).all())

        return tickets, total

    @staticmethod
    def update(
        db: Session,
        ticket: Ticket,
        status: TicketStatus | None = None,
        priority: TicketPriority | None = None,
    ) -> Ticket:
        if status is not None:
            ticket.status = status

        if priority is not None:
            ticket.priority = priority

        db.commit()
        db.refresh(ticket)

        return ticket

    @staticmethod
    def delete(
        db: Session,
        ticket: Ticket,
    ) -> None:
        db.delete(ticket)
        db.commit()
