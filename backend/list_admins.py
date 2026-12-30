from sqlalchemy import select
from app.database.connection import SessionLocal
from app.models.user import User, UserRole

db = SessionLocal()

try:
    admins = db.scalars(
        select(User).where(User.role == UserRole.ADMIN)
    ).all()

    if not admins:
        print("No admin accounts found.")

    for admin in admins:
        print(f"Name: {admin.full_name}")
        print(f"Email: {admin.email}")
        print(f"Active: {admin.is_active}")
        print("-" * 30)

finally:
    db.close()