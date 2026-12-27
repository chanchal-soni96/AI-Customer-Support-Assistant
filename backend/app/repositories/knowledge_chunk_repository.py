
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.knowledge_chunk import KnowledgeChunk
from sqlalchemy import select

class KnowledgeChunkRepository:

    @staticmethod
    def create_many(
        db: Session,
        document_id: UUID,
        chunks: list[str],
        embeddings: list[list[float]] | None = None,
    ) -> list[KnowledgeChunk]:

        if embeddings is not None and len(chunks) != len(embeddings):
            raise ValueError(
                "The number of chunks must match the number of embeddings"
            )

        chunk_records = [
            KnowledgeChunk(
                document_id=document_id,
                chunk_index=index,
                chunk_text=chunk_text,
                embedding=embeddings[index] if embeddings is not None else None,
            )
            for index, chunk_text in enumerate(chunks)
        ]

        db.add_all(chunk_records)
        db.flush()

        return chunk_records

    @staticmethod
    def get_by_document(
        db: Session,
        document_id: UUID,
    ) -> list[KnowledgeChunk]:
        statement = (
            select(KnowledgeChunk)
            .where(KnowledgeChunk.document_id == document_id)
            .order_by(KnowledgeChunk.chunk_index.asc())
        )

        return list(db.scalars(statement).all())

    
    @staticmethod
    def search_similar_chunks(
        db: Session,
        query_embedding: list[float],
        limit: int = 5,
    ) -> list[tuple[KnowledgeChunk, float]]:

        if not query_embedding:
            raise ValueError("Query embedding cannot be empty")

        if limit < 1:
            raise ValueError("Limit must be greater than zero")

        distance = KnowledgeChunk.embedding.cosine_distance(
            query_embedding
        ).label("distance")

        statement = (
            select(KnowledgeChunk, distance)
            .where(KnowledgeChunk.embedding.is_not(None))
            .order_by(distance.asc())
            .limit(limit)
        )

        results = db.execute(statement).all()

        return [
            (chunk, max(0.0, min(1.0, 1.0 - float(distance_value))))
            for chunk, distance_value in results
        ]


    @staticmethod
    def delete_by_document(
        db: Session,
        document_id: UUID,
    ) -> None:
        statement = select(KnowledgeChunk).where(
            KnowledgeChunk.document_id == document_id
        )

        chunks = list(db.scalars(statement).all())

        for chunk in chunks:
            db.delete(chunk)

        db.commit()
