
from google import genai
from google.genai import types

from app.core.config import settings


class EmbeddingService:
    BATCH_SIZE = 100

    @staticmethod
    def generate_embedding(text: str) -> list[float]:
        if not isinstance(text, str) or not text.strip():
            raise ValueError("Text cannot be empty")

        client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        response = client.models.embed_content(
            model=settings.GEMINI_EMBEDDING_MODEL,
            contents=text.strip(),
            config=types.EmbedContentConfig(
                task_type="RETRIEVAL_DOCUMENT",
                output_dimensionality=settings.GEMINI_EMBEDDING_DIMENSIONS,
            ),
        )

        if not response.embeddings:
            raise ValueError("Gemini returned no embeddings")

        embedding = response.embeddings[0].values

        if not embedding:
            raise ValueError("Gemini returned an empty embedding")

        return [float(value) for value in embedding]

    @staticmethod
    def generate_embeddings(texts: list[str]) -> list[list[float]]:
        if not texts:
            return []

        if any(not isinstance(text, str) or not text.strip() for text in texts):
            raise ValueError("All texts must be non-empty strings")

        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        all_embeddings = []

        for start in range(0, len(texts), EmbeddingService.BATCH_SIZE):
            batch = texts[start:start + EmbeddingService.BATCH_SIZE]

            response = client.models.embed_content(
                model=settings.GEMINI_EMBEDDING_MODEL,
                contents=[text.strip() for text in batch],
                config=types.EmbedContentConfig(
                    task_type="RETRIEVAL_DOCUMENT",
                    output_dimensionality=settings.GEMINI_EMBEDDING_DIMENSIONS,
                ),
            )

            if not response.embeddings:
                raise ValueError("Gemini returned no embeddings")

            if len(response.embeddings) != len(batch):
                raise ValueError("Embedding count does not match input count")

            for item in response.embeddings:
                if not item.values:
                    raise ValueError("Gemini returned an empty embedding")

                vector = [float(value) for value in item.values]

                if len(vector) != settings.GEMINI_EMBEDDING_DIMENSIONS:
                    raise ValueError("Invalid embedding dimensions")

                all_embeddings.append(vector)

        return all_embeddings


    @staticmethod
    def generate_query_embedding(text: str) -> list[float]:
        if not isinstance(text, str) or not text.strip():
            raise ValueError("Query cannot be empty")

        client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        response = client.models.embed_content(
            model=settings.GEMINI_EMBEDDING_MODEL,
            contents=text.strip(),
            config=types.EmbedContentConfig(
                task_type="RETRIEVAL_QUERY",
                output_dimensionality=settings.GEMINI_EMBEDDING_DIMENSIONS,
            ),
        )

        if not response.embeddings:
            raise ValueError("Gemini returned no query embedding")

        embedding = response.embeddings[0].values

        if not embedding:
            raise ValueError("Gemini returned an empty query embedding")

        vector = [float(value) for value in embedding]

        if len(vector) != settings.GEMINI_EMBEDDING_DIMENSIONS:
            raise ValueError("Invalid query embedding dimensions")

        return vector
