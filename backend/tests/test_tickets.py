import pytest

from app.models.user import User, UserRole
from app.models.ticket import Ticket, TicketPriority

@pytest.fixture(autouse=True)
def mock_ai_classification(monkeypatch):
    def mock_classify_ticket(subject, description):
        return {
            "category": "Technical",
            "priority": "high",
            "reason": "The customer is experiencing a login problem.",
        }

    monkeypatch.setattr(
        "app.services.ticket_service.AIService.classify_ticket",
        mock_classify_ticket,
    )

def register_user(client, email):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Customer",
            "email": email,
            "password": "TestPassword@123",
        },
    )

    assert response.status_code == 201

    return response.json()


def login_user(client, email):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "TestPassword@123",
        },
    )

    assert response.status_code == 200

    return response.json()["access_token"]


def create_ticket(client, token):
    return client.post(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "subject": "Login problem",
            "description": "Unable to log into my account.",
            "category": "Technical",
        },
    )


def test_customer_create_ticket(client):
    register_user(client, "customer1@example.com")
    token = login_user(client, "customer1@example.com")

    response = create_ticket(client, token)

    assert response.status_code == 201
    assert response.json()["status"] == "open"
    assert response.json()["priority"] == "medium"


def test_customer_view_own_tickets(client):
    register_user(client, "customer2@example.com")
    token = login_user(client, "customer2@example.com")

    create_ticket(client, token)

    response = client.get(
        "/api/v1/tickets/my-tickets",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_customer_cannot_view_all_tickets(client):
    register_user(client, "customer3@example.com")
    token = login_user(client, "customer3@example.com")

    response = client.get(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_customer_cannot_update_ticket(client):
    register_user(client, "customer4@example.com")
    token = login_user(client, "customer4@example.com")

    ticket_response = create_ticket(client, token)
    ticket_id = ticket_response.json()["id"]

    response = client.patch(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {token}"},
        json={"status": "resolved"},
    )

    assert response.status_code == 403


def test_admin_can_view_all_tickets(client, db_session):
    register_user(client, "customer5@example.com")
    customer_token = login_user(client, "customer5@example.com")

    create_ticket(client, customer_token)

    register_user(client, "admin1@example.com")

    admin = db_session.query(User).filter(
        User.email == "admin1@example.com"
    ).first()

    admin.role = UserRole.ADMIN
    db_session.commit()

    admin_token = login_user(client, "admin1@example.com")

    response = client.get(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_admin_can_update_ticket(client, db_session):
    register_user(client, "customer6@example.com")
    customer_token = login_user(client, "customer6@example.com")

    ticket_response = create_ticket(client, customer_token)
    ticket_id = ticket_response.json()["id"]

    register_user(client, "admin2@example.com")

    admin = db_session.query(User).filter(
        User.email == "admin2@example.com"
    ).first()

    admin.role = UserRole.ADMIN
    db_session.commit()

    admin_token = login_user(client, "admin2@example.com")

    response = client.patch(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "status": "in_progress",
            "priority": "high",
        },
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"
    assert response.json()["priority"] == "high"


def test_admin_can_delete_ticket(client, db_session):
    register_user(client, "customer7@example.com")
    customer_token = login_user(client, "customer7@example.com")

    ticket_response = create_ticket(client, customer_token)
    ticket_id = ticket_response.json()["id"]

    register_user(client, "admin3@example.com")

    admin = db_session.query(User).filter(
        User.email == "admin3@example.com"
    ).first()

    admin.role = UserRole.ADMIN
    db_session.commit()

    admin_token = login_user(client, "admin3@example.com")

    response = client.delete(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 204

def test_ticket_creation_saves_ai_classification(client, db_session):
    register_user(client, "ai_customer1@example.com")
    token = login_user(client, "ai_customer1@example.com")

    response = create_ticket(client, token)

    assert response.status_code == 201

    ticket = db_session.query(Ticket).filter(
        Ticket.id == response.json()["id"]
    ).first()

    assert ticket is not None
    assert ticket.ai_category == "Technical"
    assert ticket.ai_priority == "high"
    assert ticket.ai_reason == "The customer is experiencing a login problem."

    # AI prediction must not overwrite the original ticket values.
    assert ticket.category == "Technical"
    assert ticket.priority == TicketPriority.MEDIUM


def test_ticket_creation_succeeds_when_ai_fails(
    client,
    db_session,
    monkeypatch,
):
    def fail_classification(subject, description):
        raise RuntimeError("Gemini API unavailable")

    monkeypatch.setattr(
        "app.services.ticket_service.AIService.classify_ticket",
        fail_classification,
    )

    register_user(client, "ai_customer2@example.com")
    token = login_user(client, "ai_customer2@example.com")

    response = create_ticket(client, token)

    assert response.status_code == 201

    ticket = db_session.query(Ticket).filter(
        Ticket.id == response.json()["id"]
    ).first()

    assert ticket is not None
    assert ticket.ai_category is None
    assert ticket.ai_priority is None
    assert ticket.ai_reason is None