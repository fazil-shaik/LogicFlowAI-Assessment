from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
from uuid import UUID, uuid4

# --- API Models ---

class Node(BaseModel):
    id: str
    type: str
    data: Dict[str, Any]
    width: Optional[float] = None
    height: Optional[float] = None
    position: Optional[Dict[str, float]] = None

class Edge(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None

class WorkflowDefinition(BaseModel):
    nodes: List[Node]
    edges: List[Edge]

class WorkflowRunRequest(BaseModel):
    query: str
    workflow: WorkflowDefinition

class WorkflowRunResponse(BaseModel):
    result: str
    logs: List[str]

class DocumentMetadata(BaseModel):
    filename: str
    content_type: str
    size: int
    upload_date: datetime

class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: datetime = datetime.now()

# --- DB Models (SQLAlchemy) ---
from sqlalchemy import Column, Integer, String, DateTime
from .database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    content_type = Column(String)
    size = Column(Integer)
    upload_date = Column(DateTime, default=datetime.now)

# Pydantic models remain below for API validation

