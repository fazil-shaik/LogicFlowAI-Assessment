from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from .models import WorkflowRunRequest, WorkflowRunResponse, DocumentMetadata, Document
from .rag import process_pdf, add_document_to_kb
from .engine import WorkflowEngine
from .database import get_db
from sqlalchemy.orm import Session
from fastapi import Depends
from datetime import datetime

router = APIRouter()

@router.post("/upload", response_model=DocumentMetadata)
async def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Process and Store in Vector DB (Chroma)
    text = process_pdf(file)
    add_document_to_kb(text, file.filename)
    
    # Store Metadata in SQL DB (Neon/Postgres)
    db_document = Document(
        filename=file.filename,
        content_type=file.content_type,
        size=file.size or 0,
        upload_date=datetime.now()
    )
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    
    return DocumentMetadata(
        filename=db_document.filename,
        content_type=db_document.content_type,
        size=db_document.size,
        upload_date=db_document.upload_date
    )

@router.post("/run-workflow", response_model=WorkflowRunResponse)
async def run_workflow(request: WorkflowRunRequest):
    engine = WorkflowEngine(request.workflow)
    result_data = engine.execute(request.query)
    
    return WorkflowRunResponse(
        result=result_data["result"],
        logs=result_data["logs"]
    )
