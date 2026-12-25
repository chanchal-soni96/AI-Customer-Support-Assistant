
from pydantic import BaseModel


class TicketStats(BaseModel):
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    closed_tickets: int


class CustomerDashboardResponse(BaseModel):
    stats: TicketStats


class AgentDashboardResponse(BaseModel):
    stats: TicketStats


class AgentWorkload(BaseModel):
    agent_id: str
    agent_name: str
    assigned_tickets: int


class AdminDashboardResponse(BaseModel):
    stats: TicketStats
    total_customers: int
    total_agents: int
    total_admins: int
    agent_workload: list[AgentWorkload]
