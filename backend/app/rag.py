import os
import shutil
from typing import List
import fitz  # PyMuPDF
import chromadb
from chromadb.utils import embedding_functions
from fastapi import UploadFile, HTTPException

# Initialize Chroma Client
# In Docker, host might be 'chroma'
CHROMA_HOST = os.getenv("CHROMA_HOST", "chroma")
CHROMA_PORT = int(os.getenv("CHROMA_PORT", "8000"))

# For local dev without docker running fully, we might fallback or handle gracefully
try:
    chroma_client = chromadb.HttpClient(host=CHROMA_HOST, port=CHROMA_PORT)
except:
    chroma_client = chromadb.PersistentClient(path="./chroma_db_local")

# Define Embedding Function
# Using Google Gemini Embeddings
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    emb_fn = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=GEMINI_API_KEY,
        task_type="RETRIEVAL_DOCUMENT"
    )
else:
    # Fallback to local if no key provided
    emb_fn = embedding_functions.DefaultEmbeddingFunction()

collection = chroma_client.get_or_create_collection(
    name="documents",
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
