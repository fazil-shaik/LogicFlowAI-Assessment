import os
import shutil
from typing import List
import fitz  # PyMuPDF
import chromadb
from chromadb.utils import embedding_functions
from fastapi import UploadFile, HTTPException

# Initialize Chroma Client
# Initialize Chroma Client
CHROMA_CLOUD_API_KEY = os.getenv("CHROMA_CLOUD_API_KEY")
CHROMA_TENANT = os.getenv("CHROMA_TENANT", "532d3d37-423f-49d3-83f9-b8ec4ce352b4")
CHROMA_DATABASE = os.getenv("CHROMA_DATABASE", "dev")

# Local fallback settings
CHROMA_HOST = os.getenv("CHROMA_HOST", "chroma")
CHROMA_PORT = int(os.getenv("CHROMA_PORT", "8000"))

try:
    if CHROMA_CLOUD_API_KEY:
        chroma_client = chromadb.CloudClient(
            api_key=CHROMA_CLOUD_API_KEY,
            tenant=CHROMA_TENANT,
            database=CHROMA_DATABASE
        )
    else:
        # Fallback to HTTP or Persistent
        chroma_client = chromadb.HttpClient(host=CHROMA_HOST, port=CHROMA_PORT)
except Exception as e:
    print(f"Chroma connection failed: {e}. Falling back to local persistence.")
    chroma_client = chromadb.PersistentClient(path="./chroma_db_local")

# Define Embedding Function
# Switched to Default (Local) Embeddings due to Gemini API Quota Exhaustion
# This ensures the app remains functional without hitting 429 errors.
emb_fn = embedding_functions.DefaultEmbeddingFunction()

collection = chroma_client.get_or_create_collection(
    name="documents_local",
    embedding_function=emb_fn
)

def process_pdf(file: UploadFile) -> str:
    """Extracts text from a PDF file."""
    try:
        # Save temporarily to read with fitz
        temp_path = f"/tmp/{file.filename}"
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        doc = fitz.open(temp_path)
        text = ""
        for page in doc:
            text += page.get_text()
        
        # Cleanup
        os.remove(temp_path)
        return text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

def add_document_to_kb(text: str, filename: str):
    """Adds document text to ChromaDB."""
    # Chunking strategy (simple)
    chunk_size = 1000
    chunks = [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]
    ids = [f"{filename}_{i}" for i in range(len(chunks))]
    metadatas = [{"filename": filename, "chunk_index": i} for i in range(len(chunks))]

    collection.add(
        documents=chunks,
        ids=ids,
        metadatas=metadatas
    )

def query_kb(query: str, n_results: int = 3) -> List[str]:
    """Queries the knowledge base."""
    results = collection.query(
        query_texts=[query],
        n_results=n_results
    )
    return results['documents'][0] if results['documents'] else []
