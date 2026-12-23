from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.ticket import TicketStatus, TicketPriority


# -------------------------
# Ticket Creation Schema
# -------------------------

class TicketCreate(BaseModel):
    subject: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=10)
    category: str = Field(min_length=2, max_length=100)

    @field_validator("subject", "description", "category")
    @classmethod
    def validate_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value


# -------------------------
# Ticket Update Schema
# -------------------------

class TicketUpdate(BaseModel):
    status: TicketStatus | None = None
    priority: TicketPriority | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if self.status is None and self.priority is None:
            raise ValueError("At least one field must be provided for update")

        return self


# -------------------------
# Ticket Response Schema
# -------------------------

class TicketResponse(BaseModel):
    id: UUID
    subject: str
    description: str
    status: TicketStatus
    priority: TicketPriority
    category: str
    customer_id: UUID
    assigned_to: UUID | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class TicketAssign(BaseModel):
    agent_id: UUID

class TicketPaginatedResponse(BaseModel):
    items: list[TicketResponse]
    total: int
    page: int
    page_size: int
    total_pages: int