from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User, UserRole


class UserRepository:

    @staticmethod
    def get_by_email(db: Session, email: str) -> User | None:
        statement = select(User).where(User.email == email)
        return db.scalar(statement)

    @staticmethod
    def get_by_id(db: Session, user_id) -> User | None:
        statement = select(User).where(User.id == user_id)
        return db.scalar(statement)

    @staticmethod
    def create(
        db: Session,
        full_name: str,
        email: str,
        password_hash: str,
        role: UserRole = UserRole.CUSTOMER,
        is_verified: bool = False,
    ) -> User:
        new_user = User(
            full_name=full_name,
            email=email.strip().lower(),
            password_hash=password_hash,
            role=role,
            is_active=True,
            is_verified=is_verified,
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user