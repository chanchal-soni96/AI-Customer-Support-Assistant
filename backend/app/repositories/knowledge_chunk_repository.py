
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.knowledge_chunk import KnowledgeChunk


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
