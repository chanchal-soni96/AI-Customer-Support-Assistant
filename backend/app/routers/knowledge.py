
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.connection import get_db
from app.models.user import User, UserRole
from app.schemas.knowledge_document import KnowledgeDocumentResponse
from app.services.document_service import DocumentService
from uuid import UUID

router = APIRouter(
    prefix="/api/v1/knowledge",
    tags=["Knowledge Base"],
)


def require_admin(current_user: User):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can manage knowledge documents",
        )


# Upload a knowledge base document (admin only)
@router.post(
    "/upload",
    response_model=KnowledgeDocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_knowledge_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    try:
        return await DocumentService.upload_document(
            db=db,
            file=file,
            uploaded_by=current_user.id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Knowledge document processing failed. Please try again.",
        )


# Get all knowledge base documents (admin only)
@router.get(
    "/",
    response_model=list[KnowledgeDocumentResponse],
)
def get_knowledge_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    from app.repositories.knowledge_repository import KnowledgeRepository

    return KnowledgeRepository.get_all(db)



# Delete a knowledge base document (admin only)
@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_knowledge_document(
    document_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    try:
        DocumentService.delete_document(
            db=db,
            document_id=document_id,
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
