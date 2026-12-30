
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User, UserRole
from app.models.ticket import Ticket
from app.repositories.ticket_repository import TicketRepository


class DashboardService:

    @staticmethod
    def get_customer_dashboard(
        db: Session,
        current_user: User,
    ):
        if current_user.role != UserRole.CUSTOMER:
            raise PermissionError(
                "Only customers can access this dashboard"
            )

        stats = TicketRepository.get_dashboard_stats(
            db=db,
            customer_id=current_user.id,
        )

        return {
            "stats": stats,
        }

    @staticmethod
    def get_agent_dashboard(
        db: Session,
        current_user: User,
    ):
        if current_user.role != UserRole.AGENT:
            raise PermissionError(
                "Only agents can access this dashboard"
            )

        stats = TicketRepository.get_dashboard_stats(
            db=db,
            agent_id=current_user.id,
        )

        return {
            "stats": stats,
        }

    @staticmethod
    def get_admin_dashboard(
        db: Session,
        current_user: User,
    ):
        if current_user.role != UserRole.ADMIN:
            raise PermissionError(
                "Only admins can access this dashboard"
            )

        stats = TicketRepository.get_dashboard_stats(db=db)

        total_customers = (
            db.query(User)
            .filter(User.role == UserRole.CUSTOMER)
            .count()
        )

        total_agents = (
            db.query(User)
            .filter(User.role == UserRole.AGENT)
            .count()
        )

        total_admins = (
            db.query(User)
            .filter(User.role == UserRole.ADMIN)
            .count()
        )

        agent_workload = (
            db.query(
                User.id,
                User.full_name,
                func.count(Ticket.id).label("assigned_tickets"),
            )
            .outerjoin(
                Ticket,
                Ticket.assigned_to == User.id,
            )
            .filter(User.role == UserRole.AGENT)
            .group_by(
                User.id,
                User.full_name,
            )
            .all()
        )

        workload_data = [
            {
                "agent_id": str(agent.id),
                "agent_name": agent.full_name,
                "assigned_tickets": agent.assigned_tickets,
            }
            for agent in agent_workload
        ]

        return {
            "stats": stats,
            "total_customers": total_customers,
            "total_agents": total_agents,
            "total_admins": total_admins,
            "agent_workload": workload_data,
        }
