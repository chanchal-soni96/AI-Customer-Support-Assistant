
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.knowledge_chunk import KnowledgeChunk
from app.repositories.knowledge_chunk_repository import (
    KnowledgeChunkRepository,
)
from app.services.embedding_service import EmbeddingService


class KnowledgeRetrievalService:

    @staticmethod
    def retrieve_relevant_chunks(
        db: Session,
        query: str,
        limit: int | None = None,
    ) -> list[tuple[KnowledgeChunk, float]]:

        if not isinstance(query, str) or not query.strip():
            raise ValueError("Query cannot be empty")

        retrieval_limit = (
            settings.RAG_RETRIEVAL_LIMIT
            if limit is None
            else limit
        )

        if retrieval_limit < 1:
            raise ValueError("Limit must be greater than zero")

        query_embedding = EmbeddingService.generate_query_embedding(
            query.strip()
        )

        results = KnowledgeChunkRepository.search_similar_chunks(
            db=db,
            query_embedding=query_embedding,
            limit=retrieval_limit,
        )

        relevant_results = [
            (chunk, score)
            for chunk, score in results
            if score >= settings.RAG_SIMILARITY_THRESHOLD
        ]

        return relevant_results
