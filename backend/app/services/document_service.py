
from io import BytesIO
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import UploadFile
from pypdf import PdfReader
from sqlalchemy.orm import Session

from app.repositories.knowledge_repository import KnowledgeRepository
from app.services.chunking_service import ChunkingService
from app.repositories.knowledge_chunk_repository import (
    KnowledgeChunkRepository,
)
from app.services.embedding_service import EmbeddingService


# Maximum upload size: 5 MB
MAX_FILE_SIZE = 5 * 1024 * 1024

# Store uploaded documents inside the backend directory
UPLOAD_DIR = (
    Path(__file__).resolve().parents[2]
    / "uploads"
    / "knowledge_base"
)


class DocumentService:

    @staticmethod
    async def upload_document(
        db: Session,
        file: UploadFile,
        uploaded_by: UUID,
    ):
        original_name = file.filename or ""

        # Validate filename and extension
        safe_name = original_name.replace("\\", "/").split("/")[-1]
        extension = Path(safe_name).suffix.lower()

        if not safe_name or extension not in {".pdf", ".txt"}:
            raise ValueError("Only PDF and TXT files are allowed")

        # Read with a size limit
        content = await file.read(MAX_FILE_SIZE + 1)

        if not content:
            raise ValueError("Uploaded file is empty")

        if len(content) > MAX_FILE_SIZE:
            raise ValueError("File size must not exceed 5 MB")

        # Extract text and validate file content
        if extension == ".pdf":
            if not content.startswith(b"%PDF-"):
                raise ValueError("Invalid PDF file")

            try:
                reader = PdfReader(BytesIO(content))

                if reader.is_encrypted:
                    raise ValueError("Encrypted PDF files are not supported")

                extracted_text = "\n".join(
                    page.extract_text() or ""
                    for page in reader.pages
                ).strip()

            except ValueError:
                raise
            except Exception as error:
                raise ValueError("Unable to read PDF file") from error

            file_type = "pdf"

        else:
            try:
                extracted_text = content.decode("utf-8-sig").strip()
            except UnicodeDecodeError as error:
                raise ValueError("TXT file must use UTF-8 encoding") from error

            if b"\x00" in content:
                raise ValueError("Invalid TXT file content")

            file_type = "txt"

        if not extracted_text:
            raise ValueError("No readable text found in the document")

        # Generate a safe, unique storage filename
        storage_name = f"{uuid4().hex}{extension}"

        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        file_path = UPLOAD_DIR / storage_name

        try:
            # Save the original file
            file_path.write_bytes(content)

            # Save document metadata and extracted text
            document = KnowledgeRepository.create(
                db=db,
                file_name=safe_name,
                file_type=file_type,
                file_path=str(file_path),
                extracted_text=extracted_text,
                uploaded_by=uploaded_by,
            )

            # Split extracted text into overlapping chunks
            chunks = ChunkingService.split_text(extracted_text)

            # Generate embeddings for all chunks
            embeddings = EmbeddingService.generate_embeddings(chunks)

            # Store chunks and their embeddings
            KnowledgeChunkRepository.create_many(
                db=db,
                document_id=document.id,
                chunks=chunks,
                embeddings=embeddings,
            )

            # Commit document, chunks, and embeddings together
            db.commit()
            db.refresh(document)

            return document

        except Exception:
            db.rollback()

            # Remove stored file if database persistence fails
            if file_path.exists():
                file_path.unlink()

            raise

    
    @staticmethod
    def delete_document(
        db: Session,
        document_id: UUID,
    ) -> None:
        document = KnowledgeRepository.get_by_id(
            db=db,
            document_id=document_id,
        )

        if document is None:
            raise LookupError("Knowledge document not found")

        file_path = Path(document.file_path).resolve()

        # Ensure the file belongs to our knowledge-base directory
        upload_dir = UPLOAD_DIR.resolve()

        if not file_path.is_relative_to(upload_dir):
            raise ValueError("Invalid document storage path")

        # Delete the database record
        KnowledgeRepository.delete(
            db=db,
            document=document,
        )

        # Delete the physical file if it exists
        try:
            file_path.unlink(missing_ok=True)
        except OSError:
            # The database record is already deleted.
            # Log this error in production for storage cleanup.
            pass

