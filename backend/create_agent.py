
import getpass

from app.database.connection import SessionLocal
from app.models.user import User, UserRole
from app.utils.security import hash_password


def create_agent():
    print("\n=== Create Support Agent Account ===\n")

    full_name = input("Agent full name: ").strip()
    email = input("Agent email: ").strip().lower()
    password = getpass.getpass("Agent password: ")
    confirm_password = getpass.getpass("Confirm password: ")

    if len(full_name) < 2:
        print("Error: Name must contain at least 2 characters.")
        return

    if not email or "@" not in email:
        print("Error: Enter a valid email address.")
        return

    if len(password) < 8:
        print("Error: Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Error: Passwords do not match.")
        return

    db = SessionLocal()

    try:
        existing_user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        if existing_user:
            print("An account with this email already exists.")
            print(f"Existing role: {existing_user.role.value}")
            return

        agent = User(
            full_name=full_name,
            email=email,
            password_hash=hash_password(password),
            role=UserRole.AGENT,
            is_active=True,
            is_verified=True,
        )

        db.add(agent)
        db.commit()
        db.refresh(agent)

        print("\nAgent account created successfully!")
        print(f"Name: {agent.full_name}")
        print(f"Email: {agent.email}")
        print(f"Role: {agent.role.value}")
        print(f"Active: {agent.is_active}")
        print(f"Verified: {agent.is_verified}")
        print(f"Agent ID: {agent.id}")

    except Exception:
        db.rollback()
        print("\nFailed to create agent account.")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_agent()
