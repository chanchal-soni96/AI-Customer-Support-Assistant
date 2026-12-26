
from google import genai
from google.genai import types

from app.core.config import settings


class EmbeddingService:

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
