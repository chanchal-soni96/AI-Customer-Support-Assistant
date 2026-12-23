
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
    user = (
        db_session.query(User)
        .filter(User.email == email)
        .first()
    )

    assert user is not None

    user.role = role
    db_session.commit()


def create_ticket(client, token):
    response = client.post(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "subject": "Login problem",
            "description": "Unable to log into my account.",
            "category": "Technical",
        },
    )

    assert response.status_code == 201
    return response.json()["id"]


def test_admin_can_assign_ticket_to_agent(client, db_session):
    register_user(client, "assignment_customer1@example.com")
    customer_token = login_user(
        client, "assignment_customer1@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent = register_user(client, "assignment_agent1@example.com")
    promote_user(
        db_session,
        "assignment_agent1@example.com",
        UserRole.AGENT,
    )
    agent_token = login_user(client, "assignment_agent1@example.com")

    register_user(client, "assignment_admin1@example.com")
    promote_user(
        db_session,
        "assignment_admin1@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "assignment_admin1@example.com")

    response = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent["id"]},
    )

    assert response.status_code == 200

    assigned_response = client.get(
        "/api/v1/tickets/assigned-to-me",
        headers={"Authorization": f"Bearer {agent_token}"},
    )

    assert assigned_response.status_code == 200
    assert len(assigned_response.json()) == 1
    assert assigned_response.json()[0]["id"] == ticket_id


def test_admin_can_reassign_ticket(client, db_session):
    register_user(client, "assignment_customer2@example.com")
    customer_token = login_user(
        client, "assignment_customer2@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent1 = register_user(client, "assignment_agent2@example.com")
    promote_user(
        db_session,
        "assignment_agent2@example.com",
        UserRole.AGENT,
    )

    agent2 = register_user(client, "assignment_agent3@example.com")
    promote_user(
        db_session,
        "assignment_agent3@example.com",
        UserRole.AGENT,
    )

    register_user(client, "assignment_admin2@example.com")
    promote_user(
        db_session,
        "assignment_admin2@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "assignment_admin2@example.com")

    first_assignment = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent1["id"]},
    )
    assert first_assignment.status_code == 200

    second_assignment = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent2["id"]},
    )
    assert second_assignment.status_code == 200

    agent1_token = login_user(client, "assignment_agent2@example.com")
    agent2_token = login_user(client, "assignment_agent3@example.com")

    agent1_tickets = client.get(
        "/api/v1/tickets/assigned-to-me",
        headers={"Authorization": f"Bearer {agent1_token}"},
    )

    agent2_tickets = client.get(
        "/api/v1/tickets/assigned-to-me",
        headers={"Authorization": f"Bearer {agent2_token}"},
    )

    assert agent1_tickets.status_code == 200
    assert len(agent1_tickets.json()) == 0

    assert agent2_tickets.status_code == 200
    assert len(agent2_tickets.json()) == 1
    assert agent2_tickets.json()[0]["id"] == ticket_id


def test_customer_cannot_assign_ticket(client, db_session):
    register_user(client, "assignment_customer3@example.com")
    customer_token = login_user(
        client, "assignment_customer3@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent = register_user(client, "assignment_agent4@example.com")
    promote_user(
        db_session,
        "assignment_agent4@example.com",
        UserRole.AGENT,
    )

    response = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {customer_token}"},
        json={"agent_id": agent["id"]},
    )

    assert response.status_code == 403


def test_admin_cannot_assign_ticket_to_customer(client, db_session):
    register_user(client, "assignment_customer4@example.com")
    customer_token = login_user(
        client, "assignment_customer4@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    customer = register_user(client, "assignment_customer5@example.com")

    register_user(client, "assignment_admin3@example.com")
    promote_user(
        db_session,
        "assignment_admin3@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "assignment_admin3@example.com")

    response = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": customer["id"]},
    )

    assert response.status_code == 400


def test_agent_cannot_access_another_agents_ticket(client, db_session):
    register_user(client, "assignment_customer6@example.com")
    customer_token = login_user(
        client, "assignment_customer6@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent1 = register_user(client, "assignment_agent5@example.com")
    promote_user(
        db_session,
        "assignment_agent5@example.com",
        UserRole.AGENT,
    )

    agent2 = register_user(client, "assignment_agent6@example.com")
    promote_user(
        db_session,
        "assignment_agent6@example.com",
        UserRole.AGENT,
    )

    register_user(client, "assignment_admin4@example.com")
    promote_user(
        db_session,
        "assignment_admin4@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "assignment_admin4@example.com")

    client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent1["id"]},
    )

    agent2_token = login_user(client, "assignment_agent6@example.com")

    response = client.get(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {agent2_token}"},
    )

    assert response.status_code == 403


def test_assigned_agent_can_send_and_view_messages(client, db_session):
    register_user(client, "assignment_customer7@example.com")
    customer_token = login_user(
        client, "assignment_customer7@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent = register_user(client, "assignment_agent7@example.com")
    promote_user(
        db_session,
        "assignment_agent7@example.com",
        UserRole.AGENT,
    )

    register_user(client, "assignment_admin5@example.com")
    promote_user(
        db_session,
        "assignment_admin5@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "assignment_admin5@example.com")

    client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent["id"]},
    )

    agent_token = login_user(client, "assignment_agent7@example.com")

    send_response = client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {agent_token}"},
        json={"body": "I am reviewing your support request."},
    )

    assert send_response.status_code == 201

    conversation_response = client.get(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {agent_token}"},
    )

    assert conversation_response.status_code == 200
    assert len(conversation_response.json()) == 1
    assert conversation_response.json()[0]["body"] == (
        "I am reviewing your support request."
    )
