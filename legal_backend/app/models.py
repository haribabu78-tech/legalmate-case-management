from typing import Optional, List
from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Column
from sqlalchemy.types import JSON


class Document(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)

    title: str
    original_filename: Optional[str] = None
    file_path: Optional[str] = None
    content: Optional[str] = None
    summary: Optional[str] = None
    processed: bool = Field(default=False)
    language: Optional[str] = Field(default="en")
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)

    owner_id: Optional[int] = Field(default=None, foreign_key="user.id")
    owner: Optional["User"] = Relationship(back_populates="documents")
    # store sentence embeddings as JSON (list of lists)
    embeddings: Optional[list] = Field(default=None, sa_column=Column(JSON))


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, nullable=False)
    full_name: Optional[str] = None                 # <-- ADDED
    hashed_password: str
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    documents: List[Document] = Relationship(back_populates="owner")  # <-- fixed closing paren
    chat_messages: List["ChatMessage"] = Relationship(back_populates="user")


class ChatMessage(SQLModel, table=True):
    """Chat history for voice/text chatbot"""
    id: Optional[int] = Field(default=None, primary_key=True)
    
    user_id: int = Field(foreign_key="user.id", index=True)
    user: Optional[User] = Relationship(back_populates="chat_messages")
    
    document_id: Optional[int] = Field(default=None, foreign_key="document.id")
    
    question: str
    answer: str
    source_passages: list = Field(default=None, sa_column=Column(JSON))
    
    used_fallback: bool = Field(default=False)
    confidence: float = Field(default=0.0)
    input_type: str = Field(default="text")  # "text" or "voice"
    
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)