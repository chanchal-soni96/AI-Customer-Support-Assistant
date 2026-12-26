
from pathlib import Path

import pytest

from app.models.user import User, UserRole
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.knowledge_document import KnowledgeDocument

@pytest.fixture(autouse=True)
def mock_embedding_generation(monkeypatch):
    def fake_generate_embeddings(texts):
        return [
            [0.01 * (index + 1)] * 768
            for index, _ in enumerate(texts)
        ]

    monkeypatch.setattr(
        "app.services.document_service.EmbeddingService.generate_embeddings",
        fake_generate_embeddings,
    )


def register_user(client, email):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Knowledge Test User",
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


def create_admin(client, db_session, email):
    register_user(client, email)

    admin = db_session.query(User).filter(
        User.email == email
    ).first()

    admin.role = UserRole.ADMIN
    db_session.commit()

    return login_user(client, email)


def test_admin_can_upload_txt_document(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        tmp_path,
    )

    token = create_admin(
        client,
        db_session,
        "knowledge_admin1@example.com",
    )

    response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "faq.txt",
                b"How can I reset my password? Visit account settings.",
                "text/plain",
            )
        },
    )

    assert response.status_code == 201
    assert response.json()["file_name"] == "faq.txt"
    assert response.json()["file_type"] == "txt"

    files = list(tmp_path.iterdir())
    assert len(files) == 1
    assert files[0].read_bytes() == (
        b"How can I reset my password? Visit account settings."
    )


def test_customer_cannot_upload_document(client):
    register_user(client, "knowledge_customer1@example.com")

    token = login_user(
        client,
        "knowledge_customer1@example.com",
    )

    response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "faq.txt",
                b"Sample knowledge document",
                "text/plain",
            )
        },
    )

    assert response.status_code == 403


def test_upload_rejects_unsupported_file_type(
    client,
    db_session,
):
    token = create_admin(
        client,
        db_session,
        "knowledge_admin2@example.com",
    )

    response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "malware.exe",
                b"sample content",
                "application/octet-stream",
            )
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Only PDF and TXT files are allowed"
    )


def test_admin_can_list_knowledge_documents(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        tmp_path,
    )

    token = create_admin(
        client,
        db_session,
        "knowledge_admin3@example.com",
    )

    upload_response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "support.txt",
                b"Contact support for account assistance.",
                "text/plain",
            )
        },
    )

    assert upload_response.status_code == 201

    response = client.get(
        "/api/v1/knowledge/",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["file_name"] == "support.txt"


def test_admin_can_delete_knowledge_document(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        tmp_path,
    )

    token = create_admin(
        client,
        db_session,
        "knowledge_admin4@example.com",
    )

    upload_response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "delete_me.txt",
                b"This document will be deleted.",
                "text/plain",
            )
        },
    )

    document_id = upload_response.json()["id"]
    assert len(list(tmp_path.iterdir())) == 1

    response = client.delete(
        f"/api/v1/knowledge/{document_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 204
    assert list(tmp_path.iterdir()) == []

    list_response = client.get(
        "/api/v1/knowledge/",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert list_response.status_code == 200
    assert list_response.json() == []


def test_delete_nonexistent_document_returns_404(
    client,
    db_session,
):
    from uuid import uuid4

    token = create_admin(
        client,
        db_session,
        "knowledge_admin5@example.com",
    )

    response = client.delete(
        f"/api/v1/knowledge/{uuid4()}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404

def test_upload_document_creates_chunks(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        tmp_path,
    )

    token = create_admin(
        client,
        db_session,
        "knowledge_chunk_admin@example.com",
    )

    content = ("This is a support knowledge article. " * 100).encode()

    response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": ("support.txt", content, "text/plain")
        },
    )

    assert response.status_code == 201

    document_id = response.json()["id"]

    chunks = (
        db_session.query(KnowledgeChunk)
        .filter(KnowledgeChunk.document_id == document_id)
        .order_by(KnowledgeChunk.chunk_index)
        .all()
    )

    assert len(chunks) > 1
    assert chunks[0].chunk_index == 0

    # Verify chunk text
    assert all(chunk.chunk_text.strip() for chunk in chunks)

    # Verify embeddings were persisted
    assert all(chunk.embedding is not None for chunk in chunks)

    # Verify every embedding has 768 dimensions
    assert all(len(chunk.embedding) == 768 for chunk in chunks)

    # Verify chunk and embedding counts match
    assert len(chunks) == sum(
        1 for chunk in chunks if chunk.embedding is not None
    )


def test_deleting_document_also_deletes_chunks(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        tmp_path,
    )

    token = create_admin(
        client,
        db_session,
        "knowledge_chunk_delete@example.com",
    )

    content = ("This is a support knowledge article. " * 100).encode()

    upload_response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": ("support.txt", content, "text/plain")
        },
    )

    assert upload_response.status_code == 201

    document_id = upload_response.json()["id"]

    chunks_before = db_session.query(KnowledgeChunk).filter(
        KnowledgeChunk.document_id == document_id
    ).count()

    assert chunks_before > 0

    delete_response = client.delete(
        f"/api/v1/knowledge/{document_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert delete_response.status_code == 204

    db_session.expire_all()

    remaining_chunks = db_session.query(KnowledgeChunk).filter(
        KnowledgeChunk.document_id == document_id
    ).count()

    assert remaining_chunks == 0

def test_upload_document_rolls_back_when_embedding_fails(
    client,
    db_session,
    monkeypatch,
    tmp_path,
):
    admin_token = create_admin(
        client,
        db_session,
        "embedding_failure_admin@example.com",
    )

    upload_dir = tmp_path / "knowledge_base"
    upload_dir.mkdir()

    monkeypatch.setattr(
        "app.services.document_service.UPLOAD_DIR",
        upload_dir,
    )

    def fail_embedding_generation(texts):
        raise RuntimeError("Gemini embedding service unavailable")

    monkeypatch.setattr(
        "app.services.document_service.EmbeddingService.generate_embeddings",
        fail_embedding_generation,
    )

    response = client.post(
        "/api/v1/knowledge/upload",
        headers={"Authorization": f"Bearer {admin_token}"},
        files={
            "file": (
                "failure_test.txt",
                b"This is a test document for embedding failure handling.",
                "text/plain",
            )
        },
    )

    assert response.status_code == 503
    assert response.json()["detail"] == (
        "Knowledge document processing failed. Please try again."
    )

    from app.repositories.knowledge_repository import KnowledgeRepository
    from app.models.knowledge_chunk import KnowledgeChunk

    assert KnowledgeRepository.get_all(db_session) == []
    assert db_session.query(KnowledgeChunk).count() == 0
    assert list(upload_dir.iterdir()) == []