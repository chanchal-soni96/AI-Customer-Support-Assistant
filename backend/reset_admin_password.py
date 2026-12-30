
import logging
from getpass import getpass

from sqlalchemy import select

from app.database.connection import SessionLocal
from app.models.user import User, UserRole
from app.utils.security import hash_password

# Prevent SQL logs from exposing sensitive parameters.
logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)

ADMIN_EMAIL = "admin-test@example.com"

def main():
    password = getpass("Enter your new admin password: ")
    confirm_password = getpass("Confirm your new admin password: ")

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    db = SessionLocal()

    try:
        admin = db.scalar(
            select(User).where(User.email == ADMIN_EMAIL)
        )

        if not admin or admin.role != UserRole.ADMIN:
            print("Existing admin account not found. No changes made.")
            return

        if not admin.is_active:
            print("Admin account is inactive. No changes made.")
            return

        admin.password_hash = hash_password(password)
        db.commit()

        print("Admin password reset successfully!")
        print(f"Admin email: {admin.email}")

    except Exception:
        db.rollback()
        print("Password reset failed. Check the backend logs.")

    finally:
        db.close()

if __name__ == "__main__":
    main()

