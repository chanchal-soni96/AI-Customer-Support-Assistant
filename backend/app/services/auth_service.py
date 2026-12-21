from sqlalchemy.orm import Session

from app.repositories.user_repository import UserRepository
from app.utils.security import hash_password, verify_password
from app.utils.token import create_access_token


class AuthService:

    @staticmethod
    def register_user(db: Session, user_data):

        # Normalize email
        email = user_data.email.strip().lower()

        # Check whether email already exists
        existing_user = UserRepository.get_by_email(db, email)

        if existing_user:
            raise ValueError("Email is already registered")

        # Hash password
        hashed_password = hash_password(user_data.password)

        # Create user in database
        new_user = UserRepository.create(
            db=db,
            full_name=user_data.full_name,
            email=email,
            password_hash=hashed_password,
        )

        return new_user

    @staticmethod
    def authenticate_user(db: Session, email: str, password: str):

        email = email.strip().lower()

        # Find user
        user = UserRepository.get_by_email(db, email)

        if not user:
            raise ValueError("Invalid email or password")

        # Check account status
        if not user.is_active:
            raise ValueError("Your account is inactive")

        # Verify password
        if not verify_password(password, user.password_hash):
            raise ValueError("Invalid email or password")

        # Generate JWT
        access_token = create_access_token({
            "sub": str(user.id),
            "role": user.role.value,
        })

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user,
        }