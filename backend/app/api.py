from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from .models import WorkflowRunRequest, WorkflowRunResponse, DocumentMetadata
from .rag import process_pdf, add_document_to_kb
from .engine import WorkflowEngine
from datetime import datetime

router = APIRouter()

@router.post("/upload", response_model=DocumentMetadata)
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Process and Store
    text = process_pdf(file)
    add_document_to_kb(text, file.filename)
    
    return DocumentMetadata(
        filename=file.filename,
        content_type=file.content_type,
        size=0, # Simplified
        upload_date=datetime.now()
    )

@router.post("/run-workflow", response_model=WorkflowRunResponse)
async def run_workflow(request: WorkflowRunRequest):
    engine = WorkflowEngine(request.workflow)
    result_data = engine.execute(request.query)
    
    return WorkflowRunResponse(
        result=result_data["result"],
        logs=result_data["logs"]
    )
