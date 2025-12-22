from datetime import datetime, timedelta
import os
from typing import Optional, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlmodel import Session, select
from jose import JWTError, jwt
from passlib.context import CryptContext
from passlib.exc import UnknownHashError
from dotenv import load_dotenv

from app.database import get_session
from app import models, schemas

# --------------------------------------------------
# CONFIG
# --------------------------------------------------
load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "change_me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

pwd_context = CryptContext(
    schemes=["argon2", "bcrypt_sha256"],
    deprecated="auto"
)

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


# --------------------------------------------------
# PASSWORD FUNCTIONS (BULLETPROOF)
# --------------------------------------------------
def get_password_hash(password: str) -> str:
    from passlib.hash import argon2
    return argon2.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False

    try:
        return pwd_context.verify(plain_password, hashed_password)

    except ValueError as e:
        # bcrypt 72-byte bug
        if "72 bytes" in str(e):
            return pwd_context.verify(plain_password[:72], hashed_password)
        return False

    except UnknownHashError:
        # corrupted or plaintext password in DB
        return False


# --------------------------------------------------
# JWT
# --------------------------------------------------
def create_access_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None
) -> str:

    to_encode = data.copy()
    to_encode["sub"] = str(to_encode.get("sub"))

    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# --------------------------------------------------
# DATABASE
# --------------------------------------------------
def get_user_by_email(db: Session, email: str):
    stmt = select(models.User).where(models.User.email == email)
    return db.exec(stmt).first()


def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    # auto-upgrade weak hashes
    if pwd_context.needs_update(user.hashed_password):
        user.hashed_password = get_password_hash(password)
        db.add(user)
        db.commit()

    return user


# --------------------------------------------------
# CURRENT USER DEPENDENCY
# --------------------------------------------------
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_session)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.get(models.User, int(user_id))
    if not user:
        raise credentials_exception

    return user


# --------------------------------------------------
# ROUTES
# --------------------------------------------------
@router.post("/register", response_model=schemas.UserRead)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_session)):

    if get_user_by_email(db, user_in.email):
        raise HTTPException(status_code=400, detail="Email already exists")

    user = models.User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_session),
):
    user = authenticate_user(db, form_data.username, form_data.password)

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user.id})
    return schemas.Token(access_token=token)


@router.get("/me", response_model=schemas.UserRead)
def me(current_user: models.User = Depends(get_current_user)):
    return current_user

def get_current_user_id(
    current_user: models.User = Depends(get_current_user)
) -> int:
    return current_user.id

