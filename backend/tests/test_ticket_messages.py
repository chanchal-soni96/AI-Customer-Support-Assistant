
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


def promote_to_admin(db_session, email):
    admin = db_session.query(User).filter(
        User.email == email
    ).first()

    admin.role = UserRole.ADMIN
    db_session.commit()


def test_customer_can_send_message(client):
    register_user(client, "message_customer1@example.com")
    token = login_user(client, "message_customer1@example.com")

    ticket_id = create_ticket(client, token)

    response = client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {token}"},
        json={"body": "I need help with my login issue."},
    )

    assert response.status_code == 201
    assert response.json()["body"] == "I need help with my login issue."
    assert response.json()["ticket_id"] == ticket_id


def test_customer_can_view_conversation(client):
    register_user(client, "message_customer2@example.com")
    token = login_user(client, "message_customer2@example.com")

    ticket_id = create_ticket(client, token)

    client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {token}"},
        json={"body": "My first message."},
    )

    response = client.get(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["body"] == "My first message."


def test_admin_can_reply_to_customer(client, db_session):
    register_user(client, "message_customer3@example.com")
    customer_token = login_user(client, "message_customer3@example.com")

    ticket_id = create_ticket(client, customer_token)

    register_user(client, "message_admin1@example.com")
    promote_to_admin(db_session, "message_admin1@example.com")

    admin_token = login_user(client, "message_admin1@example.com")

    response = client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"body": "Our support team is reviewing your issue."},
    )

    assert response.status_code == 201
    assert response.json()["body"] == (
        "Our support team is reviewing your issue."
    )


def test_conversation_contains_customer_and_admin_messages(
    client,
    db_session,
):
    register_user(client, "message_customer4@example.com")
    customer_token = login_user(client, "message_customer4@example.com")

    ticket_id = create_ticket(client, customer_token)

    client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {customer_token}"},
        json={"body": "I need technical assistance."},
    )

    register_user(client, "message_admin2@example.com")
    promote_to_admin(db_session, "message_admin2@example.com")

    admin_token = login_user(client, "message_admin2@example.com")

    client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"body": "We are looking into it."},
    )

    response = client.get(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 200

    messages = response.json()

    assert len(messages) == 2
    assert messages[0]["body"] == "I need technical assistance."
    assert messages[1]["body"] == "We are looking into it."


def test_customer_cannot_access_another_customers_conversation(client):
    register_user(client, "message_owner@example.com")
    owner_token = login_user(client, "message_owner@example.com")

    ticket_id = create_ticket(client, owner_token)

    register_user(client, "message_other@example.com")
    other_token = login_user(client, "message_other@example.com")

    response = client.get(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {other_token}"},
    )

    assert response.status_code == 403

    response = client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {other_token}"},
        json={"body": "Trying to access another customer's ticket."},
    )

    assert response.status_code == 403


def test_cannot_send_message_to_closed_ticket(client, db_session):
    register_user(client, "message_customer5@example.com")
    customer_token = login_user(client, "message_customer5@example.com")

    ticket_id = create_ticket(client, customer_token)

    register_user(client, "message_admin3@example.com")
    promote_to_admin(db_session, "message_admin3@example.com")

    admin_token = login_user(client, "message_admin3@example.com")

    update_response = client.patch(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"status": "closed"},
    )

    assert update_response.status_code == 200

    response = client.post(
        f"/api/v1/tickets/{ticket_id}/messages",
        headers={"Authorization": f"Bearer {customer_token}"},
        json={"body": "Can I still send a message?"},
    )

    assert response.status_code == 400


def test_unauthenticated_user_cannot_access_messages(client):
    response = client.get(
        "/api/v1/tickets/00000000-0000-0000-0000-000000000001/messages"
    )

    assert response.status_code == 401

    response = client.post(
        "/api/v1/tickets/00000000-0000-0000-0000-000000000001/messages",
        json={"body": "Hello"},
    )

    assert response.status_code == 401
