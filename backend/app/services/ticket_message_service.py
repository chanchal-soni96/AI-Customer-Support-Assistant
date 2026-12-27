
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.models.ticket import TicketStatus

from app.repositories.ticket_repository import TicketRepository
from app.repositories.ticket_message_repository import (
    TicketMessageRepository,
)

from app.services.ai_service import AIService
from app.services.knowledge_retrieval_service import (
    KnowledgeRetrievalService,
)


class TicketMessageService:

    @staticmethod
    def _check_ticket_access(ticket, current_user: User):
        # Admins can access all ticket conversations
        if current_user.role == UserRole.ADMIN:
            return

        # Customers can access only their own tickets
        if current_user.role == UserRole.CUSTOMER:
            if ticket.customer_id != current_user.id:
                raise PermissionError("You cannot access this ticket.")
            return

        # Agents can access only tickets assigned to them
        if current_user.role == UserRole.AGENT:
            if ticket.assigned_to != current_user.id:
                raise PermissionError("This ticket is not assigned to you.")
            return

        raise PermissionError("You cannot access this ticket.")

    @staticmethod
    def send_message(
        db: Session,
        ticket_id: UUID,
        current_user: User,
        body: str,
    ):
        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found.")

        TicketMessageService._check_ticket_access(
            ticket=ticket,
            current_user=current_user,
        )

        if ticket.status == TicketStatus.CLOSED:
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
        ticket_id: UUID,
        current_user: User,
    ):
        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found.")

        TicketMessageService._check_ticket_access(
            ticket=ticket,
            current_user=current_user,
        )

        return TicketMessageRepository.get_by_ticket(
            db=db,
            ticket_id=ticket_id,
        )

    @staticmethod
    def generate_ai_response(
        db: Session,
        ticket_id: UUID,
        current_user: User,
    ) -> str:

        # Only agents can generate AI response drafts
        if current_user.role != UserRole.AGENT:
            raise PermissionError(
                "Only agents can generate AI responses."
            )

        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found.")

        TicketMessageService._check_ticket_access(
            ticket=ticket,
            current_user=current_user,
        )

        if ticket.status == TicketStatus.CLOSED:
            raise ValueError(
                "Cannot generate responses for a closed ticket."
            )

        messages = TicketMessageRepository.get_by_ticket(
            db=db,
            ticket_id=ticket_id,
        )

        conversation_history = [
            {
                "sender": (
                    "Agent"
                    if message.sender_id == current_user.id
                    else "Customer"
                ),
                "body": message.body,
            }
            for message in messages
        ]

        # Step 1: Retrieve relevant company knowledge using RAG
        retrieved_chunks = (
            KnowledgeRetrievalService.retrieve_relevant_chunks(
                db=db,
                query=f"{ticket.subject}\n{ticket.description}",
            )
        )

        # Step 2: Extract the retrieved knowledge text
        knowledge_context = [
            chunk.chunk_text
            for chunk, score in retrieved_chunks
        ]

        # Step 3: Generate an AI response using retrieved knowledge
        return AIService.generate_ticket_response(
            subject=ticket.subject,
            description=ticket.description,
            conversation_history=conversation_history,
            knowledge_context=knowledge_context,
        )
