from sqlmodel import SQLModel, create_engine, Session
from dotenv import load_dotenv
import os

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./legal_ai.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    # Needed for SQLite with FastAPI
    connect_args = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, echo=False, connect_args=connect_args)


def get_session():
    """FastAPI dependency for DB session."""
    with Session(engine) as session:
        yield session


def init_db():
    """Create tables on startup."""
    from app import models  # noqa: F401  (ensures models are imported)
    SQLModel.metadata.create_all(bind=engine)
