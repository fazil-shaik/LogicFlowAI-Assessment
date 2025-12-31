from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables explicitly
load_dotenv()

from app.database import engine
from app import models

# Create Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="No-Code Workflow Builder API")

origins = [
    "http://localhost:5173",  # Vite default port
    "http://localhost:3000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api import router as api_router

app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to the No-Code Workflow Builder API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
