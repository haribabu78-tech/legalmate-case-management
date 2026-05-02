from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database & Auth
from app.database import init_db
from app.auth import router as auth_router

# Legal AI Backend (Ollama + RAG)
from app.api import legal_ai_backend
from app.api import predict

# Lawyers API
from app.api import lawyers
from app.api import documents


# -----------------------------
# NLTK setup (safe on startup)
# -----------------------------
import nltk

try:
    nltk.data.find("tokenizers/punkt_tab")
except Exception:
    nltk.download("punkt_tab", quiet=True)

try:
    nltk.data.find("tokenizers/punkt")
except Exception:
    nltk.download("punkt", quiet=True)

# -----------------------------
# FastAPI App
# -----------------------------
app = FastAPI(
    title="Legal AI Backend",
    version="1.0.0",
    description="Legal Document Analyzer, Summarizer, Risk Assessment & Chatbot (Ollama + RAG)",
)

app.state.last_uploaded_filename = None

# -----------------------------
# CORS Configuration
# -----------------------------
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    # add deployed frontend URL later
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Startup Event
# -----------------------------
@app.on_event("startup")
def on_startup():
    init_db()

# -----------------------------
# Routers
# -----------------------------

# Auth APIs (JWT, Login, Register)
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["auth"]
)

# Legal AI APIs (UPLOAD, SUMMARIZE, CHAT, RISK, CLAUSES, IPC)
app.include_router(
    legal_ai_backend.router,
    prefix="/api/legal",
    tags=["Document Analysis"]
)

app.include_router(
    predict.router,
    prefix="/api",
    tags=["Judgment Prediction"]
)

app.include_router(
    lawyers.router,
    prefix="/api/lawyers",
    tags=["Lawyers"]
)

app.include_router(
    documents.router,
    prefix="/api/documents",
    tags=["Dashboard Documents"]
)



# -----------------------------
# Health Check
# -----------------------------
@app.get("/health")
def health_check():
    return {"status": "ok"}
