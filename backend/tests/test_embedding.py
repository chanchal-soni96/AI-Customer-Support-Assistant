
import pytest

from app.services.embedding_service import EmbeddingService


def test_generate_embedding_success(monkeypatch):
    expected_embedding = [0.1, 0.2, 0.3]

    class MockResponse:
        embeddings = [
            type("Embedding", (), {
                "values": expected_embedding
            })()
        ]

    class MockModels:
        def embed_content(self, **kwargs):
            assert kwargs["contents"] == "Password reset instructions"
            return MockResponse()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    result = EmbeddingService.generate_embedding(
        "Password reset instructions"
    )

    assert result == expected_embedding
    assert len(result) == 3


def test_generate_embedding_rejects_empty_text():
    with pytest.raises(ValueError, match="Text cannot be empty"):
        EmbeddingService.generate_embedding("")


def test_generate_embedding_rejects_whitespace():
    with pytest.raises(ValueError, match="Text cannot be empty"):
        EmbeddingService.generate_embedding("   ")


def test_generate_embedding_rejects_missing_embeddings(monkeypatch):
    class MockResponse:
        embeddings = []

    class MockModels:
        def embed_content(self, **kwargs):
            return MockResponse()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    with pytest.raises(ValueError, match="Gemini returned no embeddings"):
        EmbeddingService.generate_embedding("Some support text")


def test_generate_embedding_rejects_empty_vector(monkeypatch):
    class MockResponse:
        embeddings = [
            type("Embedding", (), {"values": []})()
        ]

    class MockModels:
        def embed_content(self, **kwargs):
            return MockResponse()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    with pytest.raises(ValueError, match="Gemini returned an empty embedding"):
        EmbeddingService.generate_embedding("Some support text")
