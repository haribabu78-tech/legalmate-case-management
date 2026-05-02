# app/schemas.py
from datetime import datetime
from typing import Optional, List
import pydantic
from pydantic import BaseModel, EmailStr

# Detect Pydantic major version (1.x vs 2.x)
try:
    pydantic_major = int(pydantic.__version__.split(".")[0])
except Exception:
    pydantic_major = 2  # assume v2 if detection fails

IS_PYDANTIC_V2 = pydantic_major >= 2


# Helper mixin to set the correct ORM-from-attributes behavior
if IS_PYDANTIC_V2:
    # Pydantic v2: use model_config = {"from_attributes": True}
    class ReadModelConfigMixin:
        model_config = {"from_attributes": True}
else:
    # Pydantic v1: use Config.orm_mode = True
    class ReadModelConfigMixin:
        class Config:
            orm_mode = True


# ------------ Auth / User ------------

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class UserRead(ReadModelConfigMixin, BaseModel):
    id: int
    email: EmailStr
    full_name: Optional[str] = None
    is_active: bool
    created_at: datetime


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ------------ Documents ------------

class DocumentCreate(BaseModel):
    title: str
    content: str
    language: Optional[str] = "en"


class DocumentRead(ReadModelConfigMixin, BaseModel):
    id: int
    title: str
    original_filename: Optional[str] = None
    file_path: Optional[str] = None
    content: Optional[str] = None
    summary: Optional[str] = None
    processed: bool = False
    language: Optional[str]
    uploaded_at: datetime
    owner_id: Optional[int]


# ------------ Lawyers ------------

class LawyerCreate(BaseModel):
    full_name: str
    age: Optional[int]
    email: EmailStr
    phone: str
    city: str
    location: Optional[str]

    bar_council_number: str
    years_of_experience: int

    practice_areas: List[str]
    strengths: Optional[List[str]]
    languages: List[str]

    available_online: bool = True
    available_offline: bool = False

    fee_min: Optional[float]
    fee_max: Optional[float]

    about_lawyer: Optional[str]

class LawyerResponse(BaseModel):
    id: int
    full_name: str
    profile_image: Optional[str]
    city: str
    years_of_experience: int

    practice_areas: List[str]
    strengths: Optional[List[str]]

    languages: List[str]
    available_online: bool
    available_offline: bool

    fee_min: Optional[float]
    fee_max: Optional[float]

    avg_rating: float
    rating_count: int
    about_lawyer: Optional[str]

    class Config:
        from_attributes = True

class LawyerRatingCreate(BaseModel):
    lawyer_id: int
    rating: int  # 1–5
    reason: str
    comment: Optional[str]

class LawyerSearchRequest(BaseModel):
    case_type: Optional[str] = None   # NEW (criminal, civil, family...)
    area_of_law: Optional[str] = None
    city: Optional[str] = None
    language: Optional[str] = None
    wants_online: Optional[bool] = None
    wants_offline: Optional[bool] = None
    min_experience: Optional[int] = None
    max_budget: Optional[float] = None
    limit: int = 10
