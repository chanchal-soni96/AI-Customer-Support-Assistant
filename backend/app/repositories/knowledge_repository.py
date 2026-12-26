
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.knowledge_document import KnowledgeDocument


class KnowledgeRepository:

    @staticmethod
    def create(
        db: Session,
        file_name: str,
        file_type: str,
        file_path: str,
        extracted_text: str,
        uploaded_by: UUID,
    ) -> KnowledgeDocument:
        document = KnowledgeDocument(
            file_name=file_name,
            file_type=file_type,
            file_path=file_path,
            extracted_text=extracted_text,
            uploaded_by=uploaded_by,
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return document

    @staticmethod
    def get_by_id(
        db: Session,
        document_id: UUID,
    ) -> KnowledgeDocument | None:
        statement = select(KnowledgeDocument).where(
            KnowledgeDocument.id == document_id
        )

        return db.scalar(statement)

    @staticmethod
    def get_all(
        db: Session,
    ) -> list[KnowledgeDocument]:
        statement = (
            select(KnowledgeDocument)
            .order_by(KnowledgeDocument.created_at.desc())
        )

        return list(db.scalars(statement).all())

    @staticmethod
    def delete(
        db: Session,
        document: KnowledgeDocument,
    ) -> None:
        db.delete(document)
        db.commit()
