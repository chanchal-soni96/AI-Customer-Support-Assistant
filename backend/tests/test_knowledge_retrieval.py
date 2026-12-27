
import pytest

from app.services.knowledge_retrieval_service import (
    KnowledgeRetrievalService,
)


def test_retrieve_relevant_chunks_success(db_session, monkeypatch):
    expected_embedding = [0.1] * 768

    expected_results = [
        ("Password reset instructions", 0.95),
        ("Account recovery instructions", 0.85),
        ("Billing information", 0.25),
    ]

    def mock_generate_query_embedding(query):
        assert query == "How can I reset my password?"
        return expected_embedding

    def mock_search_similar_chunks(db, query_embedding, limit):
        assert db is db_session
        assert query_embedding == expected_embedding
        assert limit == 5
        return expected_results

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.EmbeddingService.generate_query_embedding",
        mock_generate_query_embedding,
    )

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.KnowledgeChunkRepository.search_similar_chunks",
        mock_search_similar_chunks,
    )

    results = KnowledgeRetrievalService.retrieve_relevant_chunks(
        db=db_session,
        query="How can I reset my password?",
    )

    assert len(results) == 2
    assert results[0][0] == "Password reset instructions"
    assert results[1][0] == "Account recovery instructions"
    assert all(score >= 0.50 for _, score in results)


def test_retrieve_relevant_chunks_strips_query(db_session, monkeypatch):
    def mock_generate_query_embedding(query):
        assert query == "How can I reset my password?"
        return [0.1] * 768

    def mock_search_similar_chunks(db, query_embedding, limit):
        return []

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.EmbeddingService.generate_query_embedding",
        mock_generate_query_embedding,
    )

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.KnowledgeChunkRepository.search_similar_chunks",
        mock_search_similar_chunks,
    )

    results = KnowledgeRetrievalService.retrieve_relevant_chunks(
        db=db_session,
        query="  How can I reset my password?  ",
    )

    assert results == []


def test_retrieve_relevant_chunks_rejects_empty_query(db_session):
    with pytest.raises(ValueError, match="Query cannot be empty"):
        KnowledgeRetrievalService.retrieve_relevant_chunks(
            db=db_session,
            query="   ",
        )


def test_retrieve_relevant_chunks_rejects_invalid_limit(db_session):
    with pytest.raises(ValueError, match="Limit must be greater than zero"):
        KnowledgeRetrievalService.retrieve_relevant_chunks(
            db=db_session,
            query="How can I reset my password?",
            limit=0,
        )


def test_retrieve_relevant_chunks_rejects_negative_limit(db_session):
    with pytest.raises(ValueError, match="Limit must be greater than zero"):
        KnowledgeRetrievalService.retrieve_relevant_chunks(
            db=db_session,
            query="How can I reset my password?",
            limit=-1,
        )


def test_retrieve_relevant_chunks_returns_empty_when_all_below_threshold(
    db_session,
    monkeypatch,
):
    def mock_generate_query_embedding(query):
        return [0.1] * 768

    def mock_search_similar_chunks(db, query_embedding, limit):
        return [
            ("Unrelated billing information", 0.30),
            ("Unrelated shipping information", 0.20),
        ]

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.EmbeddingService.generate_query_embedding",
        mock_generate_query_embedding,
    )

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.KnowledgeChunkRepository.search_similar_chunks",
        mock_search_similar_chunks,
    )

    results = KnowledgeRetrievalService.retrieve_relevant_chunks(
        db=db_session,
        query="How can I reset my password?",
    )

    assert results == []


def test_retrieve_relevant_chunks_uses_configured_limit(
    db_session,
    monkeypatch,
):
    captured = {}

    def mock_generate_query_embedding(query):
        return [0.1] * 768

    def mock_search_similar_chunks(db, query_embedding, limit):
        captured["limit"] = limit
        return []

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.EmbeddingService.generate_query_embedding",
        mock_generate_query_embedding,
    )

    monkeypatch.setattr(
        "app.services.knowledge_retrieval_service.KnowledgeChunkRepository.search_similar_chunks",
        mock_search_similar_chunks,
    )

    results = KnowledgeRetrievalService.retrieve_relevant_chunks(
        db=db_session,
        query="How can I reset my password?",
    )

    assert results == []
    assert captured["limit"] == 5
