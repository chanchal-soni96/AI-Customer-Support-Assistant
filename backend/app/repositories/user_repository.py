from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:

    @staticmethod
    def get_by_email(db: Session, email: str) -> User | None:
        """
        Find a user by email address.
        """
        statement = select(User).where(User.email == email)

        return db.scalar(statement)

    @staticmethod
    def get_by_id(db: Session, user_id) -> User | None:
        """
        Find a user by their UUID.
        """
        statement = select(User).where(User.id == user_id)

        return db.scalar(statement)

    @staticmethod
    def create(
        db: Session,
        full_name: str,
        email: str,
        password_hash: str,
    ) -> User:
        """
        Create and save a new user.
        """
        new_user = User(
            full_name=full_name,
            email=email,
            password_hash=password_hash,
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user