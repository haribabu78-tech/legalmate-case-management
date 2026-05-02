from typing import Optional, List
from datetime import datetime

from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Column
from sqlalchemy.types import JSON

class Document(SQLModel, table=True):
    __tablename__ = "documents"

    id: Optional[int] = Field(default=None, primary_key=True)

    title: str
    original_filename: Optional[str] = None
    file_path: Optional[str] = None
    content: Optional[str] = None
    summary: Optional[str] = None

    processed: bool = Field(default=False)
    language: Optional[str] = Field(default="en")

    uploaded_at: datetime = Field(default_factory=datetime.utcnow)

    owner_id: Optional[int] = Field(default=None, foreign_key="users.id")
    owner: Optional["User"] = Relationship(back_populates="documents")

    # Sentence embeddings stored as JSON
    embeddings: Optional[list] = Field(
        default=None,
        sa_column=Column(JSON)
    )

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)

    email: str = Field(index=True, nullable=False, unique=True)
    full_name: Optional[str] = None
    hashed_password: str

    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    documents: List[Document] = Relationship(back_populates="owner")
    chat_messages: List["ChatMessage"] = Relationship(back_populates="user")
    lawyer_ratings: List["LawyerRating"] = Relationship(back_populates="user")

class ChatMessage(SQLModel, table=True):
    __tablename__ = "chat_messages"

    id: Optional[int] = Field(default=None, primary_key=True)

    user_id: int = Field(foreign_key="users.id", index=True)
    user: Optional[User] = Relationship(back_populates="chat_messages")

    document_id: Optional[int] = Field(default=None, foreign_key="documents.id")

    question: str
    answer: str

    source_passages: Optional[list] = Field(
        default=None,
        sa_column=Column(JSON)
    )

    used_fallback: bool = Field(default=False)
    confidence: float = Field(default=0.0)
    input_type: str = Field(default="text")  # text | voice

    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)

class Lawyer(SQLModel, table=True):
    __tablename__ = "lawyers"

    id: Optional[int] = Field(default=None, primary_key=True)

    # Basic info
    full_name: str
    profile_image: Optional[str] = None
    age: Optional[int] = None

    email: str = Field(unique=True, index=True)
    phone: str

    city: str
    location: Optional[str] = None

    # Professional info
    bar_council_number: str = Field(unique=True, index=True)
    years_of_experience: int

    about_lawyer: Optional[str] = None

    practice_areas: str      # "Criminal,Property,Family"
    strengths: Optional[str] = None
    languages: str           # "English,Telugu,Hindi"

    # Availability
    available_online: bool = True
    available_offline: bool = False

    # Fees
    fee_min: Optional[float] = None
    fee_max: Optional[float] = None

    # Visibility & verification
    is_published: bool = False
    is_verified: bool = False

    # Ratings summary
    avg_rating: float = 0.0
    rating_count: int = 0

    created_at: datetime = Field(default_factory=datetime.utcnow)

    ratings: List["LawyerRating"] = Relationship(back_populates="lawyer")

class LawyerRating(SQLModel, table=True):
    __tablename__ = "lawyer_ratings"

    id: Optional[int] = Field(default=None, primary_key=True)

    user_id: int = Field(foreign_key="users.id", index=True)
    lawyer_id: int = Field(foreign_key="lawyers.id", index=True)

    rating: int  # 1–5
    reason: str
    comment: Optional[str] = None

    created_at: datetime = Field(default_factory=datetime.utcnow)

    lawyer: Optional[Lawyer] = Relationship(back_populates="ratings")
    user: Optional[User] = Relationship(back_populates="lawyer_ratings")
