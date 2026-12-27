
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


def test_generate_embeddings_success(monkeypatch):
    expected_embeddings = [
        [0.1, 0.2, 0.3],
        [0.4, 0.5, 0.6],
    ]

    monkeypatch.setattr(
        "app.services.embedding_service.settings.GEMINI_EMBEDDING_DIMENSIONS",
        3,
    )

    class MockResponse:
        embeddings = [
            type("Embedding", (), {"values": vector})()
            for vector in expected_embeddings
        ]

    class MockModels:
        def embed_content(self, **kwargs):
            assert kwargs["contents"] == [
                "Password reset instructions",
                "Billing support instructions",
            ]
            return MockResponse()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    result = EmbeddingService.generate_embeddings([
        "Password reset instructions",
        "Billing support instructions",
    ])

    assert result == expected_embeddings
    assert len(result) == 2


def test_generate_embeddings_returns_empty_list():
    result = EmbeddingService.generate_embeddings([])

    assert result == []


def test_generate_embeddings_rejects_empty_text(monkeypatch):
    with pytest.raises(ValueError, match="All texts must be non-empty strings"):
        EmbeddingService.generate_embeddings([
            "Valid text",
            "",
        ])


def test_generate_embeddings_rejects_whitespace(monkeypatch):
    with pytest.raises(ValueError, match="All texts must be non-empty strings"):
        EmbeddingService.generate_embeddings([
            "   ",
            "Valid text",
        ])


def test_generate_embeddings_rejects_missing_embeddings(monkeypatch):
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
        EmbeddingService.generate_embeddings([
            "First support document",
            "Second support document",
        ])


def test_generate_embeddings_rejects_mismatched_count(monkeypatch):
    class MockResponse:
        embeddings = [
            type("Embedding", (), {"values": [0.1, 0.2, 0.3]})()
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

    with pytest.raises(
        ValueError,
        match="Embedding count does not match input count",
    ):
        EmbeddingService.generate_embeddings([
            "First document",
            "Second document",
        ])


def test_generate_embeddings_rejects_invalid_dimensions(monkeypatch):
    monkeypatch.setattr(
        "app.services.embedding_service.settings.GEMINI_EMBEDDING_DIMENSIONS",
        3,
    )

    class MockResponse:
        embeddings = [
            type("Embedding", (), {"values": [0.1, 0.2]})()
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

    with pytest.raises(ValueError, match="Invalid embedding dimensions"):
        EmbeddingService.generate_embeddings([
            "Support document",
        ])


def test_generate_embeddings_processes_multiple_batches(monkeypatch):
    monkeypatch.setattr(
        "app.services.embedding_service.settings.GEMINI_EMBEDDING_DIMENSIONS",
        3,
    )

    monkeypatch.setattr(
        EmbeddingService,
        "BATCH_SIZE",
        100,
    )

    batch_sizes = []

    class MockModels:
        def embed_content(self, **kwargs):
            contents = kwargs["contents"]
            batch_sizes.append(len(contents))

            return type("MockResponse", (), {
                "embeddings": [
                    type("Embedding", (), {
                        "values": [float(index), 0.2, 0.3]
                    })()
                    for index, _ in enumerate(contents)
                ]
            })()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    texts = [f"Support document chunk {i}" for i in range(205)]

    result = EmbeddingService.generate_embeddings(texts)

    assert len(result) == 205
    assert batch_sizes == [100, 100, 5]



def test_generate_query_embedding_success(monkeypatch):
    expected_embedding = [0.1, 0.2, 0.3]

    monkeypatch.setattr(
        "app.services.embedding_service.settings.GEMINI_EMBEDDING_DIMENSIONS",
        3,
    )

    class MockModels:
        def embed_content(self, **kwargs):
            assert kwargs["contents"] == "How do I reset my password?"
            assert kwargs["config"].task_type == "RETRIEVAL_QUERY"

            return type("MockResponse", (), {
                "embeddings": [
                    type("Embedding", (), {
                        "values": expected_embedding
                    })()
                ]
            })()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    result = EmbeddingService.generate_query_embedding(
        "How do I reset my password?"
    )

    assert result == expected_embedding


def test_generate_query_embedding_rejects_empty_text():
    with pytest.raises(ValueError, match="Query cannot be empty"):
        EmbeddingService.generate_query_embedding("")


def test_generate_query_embedding_rejects_invalid_dimensions(monkeypatch):
    monkeypatch.setattr(
        "app.services.embedding_service.settings.GEMINI_EMBEDDING_DIMENSIONS",
        3,
    )

    class MockModels:
        def embed_content(self, **kwargs):
            return type("MockResponse", (), {
                "embeddings": [
                    type("Embedding", (), {
                        "values": [0.1, 0.2]
                    })()
                ]
            })()

    class MockClient:
        def __init__(self, api_key):
            self.models = MockModels()

    monkeypatch.setattr(
        "app.services.embedding_service.genai.Client",
        MockClient,
    )

    with pytest.raises(ValueError, match="Invalid query embedding dimensions"):
        EmbeddingService.generate_query_embedding("Password reset")
