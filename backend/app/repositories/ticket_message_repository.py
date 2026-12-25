
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.ticket_message import TicketMessage
from app.services.ai_service import AIService

class TicketMessageRepository:

    @staticmethod
    def create(
        db: Session,
        ticket_id,
        sender_id,
        body: str,
    ) -> TicketMessage:
        message = TicketMessage(
            ticket_id=ticket_id,
            sender_id=sender_id,
            body=body,
        )

        db.add(message)
        db.commit()
        db.refresh(message)

        return message

    @staticmethod
    def get_by_ticket(
        db: Session,
        ticket_id,
    ) -> list[TicketMessage]:
        statement = (
            select(TicketMessage)
            .where(TicketMessage.ticket_id == ticket_id)
            .order_by(TicketMessage.created_at.asc())
        )

        return list(db.scalars(statement).all())
