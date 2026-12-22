from app.models.user import User, UserRole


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