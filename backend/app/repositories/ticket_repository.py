from uuid import UUID

from sqlalchemy import select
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