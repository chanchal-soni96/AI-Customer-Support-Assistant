
from app.models.user import User, UserRole


def register_user(client, email):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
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


def promote_user(db_session, email, role):
    user = db_session.query(User).filter(
        User.email == email
    ).first()

    assert user is not None
    user.role = role
    db_session.commit()


def create_ticket(client, token, subject="Test ticket"):
    response = client.post(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "subject": subject,
            "description": "This is a test ticket description.",
            "category": "Technical",
        },
    )

    assert response.status_code == 201
    return response.json()["id"]


def test_customer_dashboard(client):
    register_user(client, "dashboard_customer@example.com")
    token = login_user(client, "dashboard_customer@example.com")

    create_ticket(client, token, "First customer issue")
    create_ticket(client, token, "Second customer issue")

    response = client.get(
        "/api/v1/dashboard/customer",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200

    stats = response.json()["stats"]

    assert stats["total_tickets"] == 2
    assert stats["open_tickets"] == 2
    assert stats["in_progress_tickets"] == 0
    assert stats["resolved_tickets"] == 0
    assert stats["closed_tickets"] == 0


def test_agent_dashboard(client, db_session):
    customer = register_user(
        client, "dashboard_agent_customer@example.com"
    )
    customer_token = login_user(
        client, "dashboard_agent_customer@example.com"
    )

    ticket_id = create_ticket(client, customer_token)

    agent = register_user(
        client, "dashboard_agent@example.com"
    )
    promote_user(
        db_session,
        "dashboard_agent@example.com",
        UserRole.AGENT,
    )
    agent_token = login_user(
        client, "dashboard_agent@example.com"
    )

    register_user(client, "dashboard_agent_admin@example.com")
    promote_user(
        db_session,
        "dashboard_agent_admin@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(
        client, "dashboard_agent_admin@example.com"
    )

    assignment = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent["id"]},
    )

    assert assignment.status_code == 200

    response = client.get(
        "/api/v1/dashboard/agent",
        headers={"Authorization": f"Bearer {agent_token}"},
    )

    assert response.status_code == 200

    stats = response.json()["stats"]

    assert stats["total_tickets"] == 1
    assert stats["open_tickets"] == 1


def test_admin_dashboard(client, db_session):
    customer = register_user(
        client, "dashboard_admin_customer@example.com"
    )
    customer_token = login_user(
        client, "dashboard_admin_customer@example.com"
    )

    ticket_id = create_ticket(client, customer_token)

    agent = register_user(
        client, "dashboard_admin_agent@example.com"
    )
    promote_user(
        db_session,
        "dashboard_admin_agent@example.com",
        UserRole.AGENT,
    )

    admin = register_user(
        client, "dashboard_admin@example.com"
    )
    promote_user(
        db_session,
        "dashboard_admin@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(
        client, "dashboard_admin@example.com"
    )

    assignment = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent["id"]},
    )

    assert assignment.status_code == 200

    response = client.get(
        "/api/v1/dashboard/admin",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["stats"]["total_tickets"] == 1
    assert data["total_customers"] == 1
    assert data["total_agents"] == 1
    assert data["total_admins"] == 1

    assert len(data["agent_workload"]) == 1
    assert data["agent_workload"][0]["agent_id"] == agent["id"]
    assert data["agent_workload"][0]["agent_name"] == "Test User"
    assert data["agent_workload"][0]["assigned_tickets"] == 1


def test_customer_cannot_access_agent_dashboard(client):
    register_user(client, "dashboard_customer_access@example.com")
    token = login_user(
        client, "dashboard_customer_access@example.com"
    )

    response = client.get(
        "/api/v1/dashboard/agent",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_agent_cannot_access_admin_dashboard(client, db_session):
    register_user(client, "dashboard_agent_access@example.com")
    promote_user(
        db_session,
        "dashboard_agent_access@example.com",
        UserRole.AGENT,
    )

    token = login_user(
        client, "dashboard_agent_access@example.com"
    )

    response = client.get(
        "/api/v1/dashboard/admin",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_admin_cannot_access_customer_dashboard(client, db_session):
    register_user(client, "dashboard_admin_access@example.com")
    promote_user(
        db_session,
        "dashboard_admin_access@example.com",
        UserRole.ADMIN,
    )

    token = login_user(
        client, "dashboard_admin_access@example.com"
    )

    response = client.get(
        "/api/v1/dashboard/customer",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_dashboard_requires_authentication(client):
    response = client.get("/api/v1/dashboard/customer")

    assert response.status_code == 401
