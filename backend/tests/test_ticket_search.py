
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


def create_ticket(
    client,
    token,
    subject="Login problem",
    category="Technical",
):
    response = client.post(
        "/api/v1/tickets/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "subject": subject,
            "description": "Unable to log into my account.",
            "category": category,
        },
    )

    assert response.status_code == 201
    return response.json()["id"]


def test_search_tickets_by_subject(client):
    register_user(client, "search_customer1@example.com")
    token = login_user(client, "search_customer1@example.com")

    create_ticket(client, token, subject="Login problem")
    create_ticket(client, token, subject="Payment issue")

    response = client.get(
        "/api/v1/tickets/search",
        params={"search": "login"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["subject"] == "Login problem"


def test_filter_tickets_by_status(client, db_session):
    register_user(client, "search_customer2@example.com")
    customer_token = login_user(
        client, "search_customer2@example.com"
    )

    ticket_id = create_ticket(client, customer_token)

    register_user(client, "search_admin1@example.com")
    promote_user(
        db_session,
        "search_admin1@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "search_admin1@example.com")

    update_response = client.patch(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"status": "in_progress"},
    )
    assert update_response.status_code == 200

    response = client.get(
        "/api/v1/tickets/search",
        params={"status_filter": "in_progress"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["status"] == "in_progress"


def test_filter_tickets_by_priority(client, db_session):
    register_user(client, "search_customer3@example.com")
    customer_token = login_user(
        client, "search_customer3@example.com"
    )

    ticket_id = create_ticket(client, customer_token)

    register_user(client, "search_admin2@example.com")
    promote_user(
        db_session,
        "search_admin2@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "search_admin2@example.com")

    update_response = client.patch(
        f"/api/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"priority": "high"},
    )
    assert update_response.status_code == 200

    response = client.get(
        "/api/v1/tickets/search",
        params={"priority": "high"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["priority"] == "high"


def test_filter_tickets_by_category(client):
    register_user(client, "search_customer4@example.com")
    token = login_user(client, "search_customer4@example.com")

    create_ticket(
        client,
        token,
        subject="Network issue",
        category="Networking",
    )
    create_ticket(
        client,
        token,
        subject="Payment issue",
        category="Billing",
    )

    response = client.get(
        "/api/v1/tickets/search",
        params={"category": "network"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["category"] == "Networking"


def test_ticket_pagination(client):
    register_user(client, "search_customer5@example.com")
    token = login_user(client, "search_customer5@example.com")

    create_ticket(client, token, subject="First issue")
    create_ticket(client, token, subject="Second issue")
    create_ticket(client, token, subject="Third issue")

    response = client.get(
        "/api/v1/tickets/search",
        params={"page": 1, "page_size": 2},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()["items"]) == 2
    assert response.json()["total"] == 3
    assert response.json()["page"] == 1
    assert response.json()["page_size"] == 2
    assert response.json()["total_pages"] == 2

    second_page = client.get(
        "/api/v1/tickets/search",
        params={"page": 2, "page_size": 2},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert second_page.status_code == 200
    assert len(second_page.json()["items"]) == 1


def test_customer_can_only_search_own_tickets(client):
    register_user(client, "search_owner@example.com")
    owner_token = login_user(client, "search_owner@example.com")
    create_ticket(client, owner_token)

    register_user(client, "search_other@example.com")
    other_token = login_user(client, "search_other@example.com")
    create_ticket(client, other_token)

    response = client.get(
        "/api/v1/tickets/search",
        headers={"Authorization": f"Bearer {owner_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1


def test_agent_can_only_search_assigned_tickets(client, db_session):
    register_user(client, "search_customer6@example.com")
    customer_token = login_user(
        client, "search_customer6@example.com"
    )
    ticket_id = create_ticket(client, customer_token)

    agent = register_user(client, "search_agent1@example.com")
    promote_user(
        db_session,
        "search_agent1@example.com",
        UserRole.AGENT,
    )
    agent_token = login_user(client, "search_agent1@example.com")

    register_user(client, "search_admin3@example.com")
    promote_user(
        db_session,
        "search_admin3@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "search_admin3@example.com")

    assignment = client.patch(
        f"/api/v1/tickets/{ticket_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"agent_id": agent["id"]},
    )
    assert assignment.status_code == 200

    response = client.get(
        "/api/v1/tickets/search",
        headers={"Authorization": f"Bearer {agent_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["id"] == ticket_id


def test_admin_can_search_all_tickets(client, db_session):
    register_user(client, "search_customer7@example.com")
    customer1_token = login_user(
        client, "search_customer7@example.com"
    )
    create_ticket(client, customer1_token)

    register_user(client, "search_customer8@example.com")
    customer2_token = login_user(
        client, "search_customer8@example.com"
    )
    create_ticket(client, customer2_token)

    register_user(client, "search_admin4@example.com")
    promote_user(
        db_session,
        "search_admin4@example.com",
        UserRole.ADMIN,
    )
    admin_token = login_user(client, "search_admin4@example.com")

    response = client.get(
        "/api/v1/tickets/search",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 2


def test_invalid_pagination_values(client):
    register_user(client, "search_customer9@example.com")
    token = login_user(client, "search_customer9@example.com")

    headers = {"Authorization": f"Bearer {token}"}

    invalid_page = client.get(
        "/api/v1/tickets/search",
        params={"page": 0},
        headers=headers,
    )
    assert invalid_page.status_code == 400

    invalid_page_size = client.get(
        "/api/v1/tickets/search",
        params={"page_size": 101},
        headers=headers,
    )
    assert invalid_page_size.status_code == 400
