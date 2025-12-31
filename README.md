# LogicFlow: No-Code AI Workflow Builder

LogicFlow is a powerful No-Code/Low-Code platform that allows users to visually design intelligent workflows. It combines document knowledge (RAG), web search, and Large Language Models (LLMs) into a seamless drag-and-drop interface.

## 🚀 Features

- **Visual Workflow Builder**: Built with React Flow for an intuitive drag-and-drop experience.
- **Intelligent RAG**: Upload PDFs to create a Knowledge Base powered by ChromaDB.
- **Multi-Model Support**: Switch between OpenAI GPT and Google Gemini Pro effortlessly.
- **Web Search Integration**: Empower your AI with real-time web information using SerpAPI.
- **Execution Logs**: Real-time visibility into the workflow execution steps.
- **Premium UI**: Sleek dark mode design with micro-animations and responsive components.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, React Flow, Tailwind CSS, Lucide, Framer Motion.
- **Backend**: FastAPI, Python, SQLAlchemy, PyMuPDF.
- **Vector Store**: ChromaDB.
- **Database**: PostgreSQL.
- **Containerization**: Docker & Docker Compose.

## 🚦 Getting Started

### Prerequisites

- Docker and Docker Compose installed.
- API Keys: `OPENAI_API_KEY`, `GEMINI_API_KEY` (Optional), `SERPAPI_KEY` (Optional).

### Running with Docker

1. Clone the repository and navigate to the project root.
2. Rename `backend/.env.example` to `backend/.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_key
   ```
3. Run the following command:
   ```bash
   docker-compose up --build
   ```
4. Access the application:
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

## 🏗️ Architecture

```mermaid
graph TD
    A[User Query] --> B[Workflow Engine]
    B --> C{Node Logic}
    C -->|KB| D[ChromaDB / RAG]
    C -->|Search| E[SerpAPI]
    C -->|LLM| F[OpenAI / Gemini]
    D --> G[Context]
    E --> G
    F --> H[Output Component]
    H --> I[Chat Interface]
```

## 📝 Assignment Requirements Implemented

✅ Full source code (Frontend + Backend)
✅ Modular Component Structure
✅ Drag & Drop Interface
✅ RAG Integration (PDF -> Embeddings -> ChromaDB)
✅ Multi-LLM Orchestration
✅ Dockerized Setup
✅ Clear Git History
