
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TicketMessageCreate(BaseModel):
    body: str = Field(
        min_length=1,
        max_length=5000,
    )

    @field_validator("body")
    @classmethod
    def validate_body(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message cannot be empty.")

        return value


class TicketMessageResponse(BaseModel):
    id: uuid.UUID
    ticket_id: uuid.UUID
    sender_id: uuid.UUID
    body: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
