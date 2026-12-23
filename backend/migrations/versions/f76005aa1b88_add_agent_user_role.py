
"""add agent user role

Revision ID: f76005aa1b88
Revises: 85345ad7a27f
"""

from typing import Sequence, Union

from alembic import op


revision: str = "f76005aa1b88"
down_revision: Union[str, Sequence[str], None] = "85345ad7a27f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'AGENT'"
    )


def downgrade() -> None:
    # PostgreSQL does not directly support removing an enum value.
    # Keep the AGENT label to avoid unsafe enum reconstruction.
    pass
