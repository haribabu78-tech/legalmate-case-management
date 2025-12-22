import os
import re
import pickle
import torch
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException,Depends
from transformers import AutoTokenizer, AutoModel
from sklearn.feature_extraction.text import TfidfVectorizer
import PyPDF2
from datetime import datetime
from typing import Optional
from fastapi import Form
from app.auth import get_current_user_id

# -------------------------------------------------
# Router & Logger
# -------------------------------------------------
router = APIRouter()
logger = logging.getLogger(__name__)

# -------------------------------------------------
# Base paths
# -------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

MODEL_DIR = os.path.join(BASE_DIR, "models")
PREDICT_DIR = os.path.join(BASE_DIR, "Predicted_cases")
os.makedirs(PREDICT_DIR, exist_ok=True)

MODEL_PATH = os.path.join(MODEL_DIR, "legal_model.pkl")
LABEL_MAP_PATH = os.path.join(MODEL_DIR, "label_map.pkl")

# -------------------------------------------------
# Lazy-loaded model variables hh
# -------------------------------------------------
clf = None
label_map = None

def load_model():
    global clf, label_map
    if clf is None or label_map is None:
        clf = pickle.load(open(MODEL_PATH, "rb"))
        label_map = pickle.load(open(LABEL_MAP_PATH, "rb"))
        logger.info("Judgment prediction model loaded")

# -------------------------------------------------
# Human-readable outcome mapping
# (Adjust wording if needed)
# -------------------------------------------------
OUTCOME_MAP = {
    0: "Judgment Likely in Favor of Accused/defense",
    1: "Judgment Likely in Favor of State/prosecution"
}

# -------------------------------------------------
# Load Legal-BERT
# -------------------------------------------------
MODEL_NAME = "nlpaueb/legal-bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
bert = AutoModel.from_pretrained(MODEL_NAME)
bert.eval()

# -------------------------------------------------
# Helpers
# -------------------------------------------------
def extract_pdf_text(path: str) -> str:
    text = ""
    with open(path, "rb") as f:
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            if page.extract_text():
                text += page.extract_text() + "\n"
    return text


def remove_judgment(text: str) -> str:
    patterns = [
        r"IN THE RESULT.*",
        r"FINAL ORDER.*",
        r"ORDER.*",
        r"CONCLUSION.*",
        r"Accordingly.*",
        r"The appeal.*dismissed.*",
        r"The accused.*acquitted.*"
    ]
    for p in patterns:
        text = re.split(p, text, flags=re.IGNORECASE)[0]
    return text.strip()


def encode_text(text: str, max_len: int = 512):
    with torch.no_grad():
        inputs = tokenizer(
            text,
            truncation=True,
            padding="max_length",
            max_length=max_len,
            return_tensors="pt"
        )
        outputs = bert(**inputs)
        return outputs.last_hidden_state[:, 0, :].squeeze().numpy()


def extract_keywords(text: str, top_k: int = 10):
    """
    Improved explainability:
    - removes numbers
    - removes very short tokens
    - keeps meaningful legal terms
    """
    vectorizer = TfidfVectorizer(
        stop_words="english",
        max_features=top_k,
        token_pattern=r"(?u)\b[a-zA-Z]{3,}\b"
    )
    vectorizer.fit([text])
    return vectorizer.get_feature_names_out().tolist()

# -------------------------------------------------
#helper to get user-specific predict directory
# -------------------------------------------------
def get_user_predict_dir(user_id: int) -> str:
    user_dir = os.path.join(BASE_DIR, "Predicted_cases", f"user_{user_id}")
    os.makedirs(user_dir, exist_ok=True)
    return user_dir


# -------------------------------------------------
# /predict API
# -------------------------------------------------
@router.post("/predict")
async def predict_judgment(
    file: Optional[UploadFile] = File(None),
    file_name: Optional[str] = Form(None),
    user_id: int = Depends(get_current_user_id)
    ):
    load_model()
    user_dir = get_user_predict_dir(user_id)
    # Case 1: Existing file_name
    # -----------------------------
    if file_name and file_name.strip():

        if "/" in file_name or "\\" in file_name:
            raise HTTPException(status_code=400, detail="Invalid file name")

        file_path = os.path.join(user_dir, file_name)

        if not os.path.exists(file_path):
            raise HTTPException(
                status_code=404,
                detail="File not found for this user"
            )

        used_file_name = file_name

    # -----------------------------
    # Case 2: New uploaded file
    # -----------------------------
    elif file:

        if file.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are supported"
            )

        file_path = os.path.join(user_dir, file.filename)
        with open(file_path, "wb") as f:
            f.write(await file.read())

        used_file_name = file.filename

    # -----------------------------
    # Case 3: Nothing provided
    # -----------------------------
    else:
        raise HTTPException(
            status_code=400,
            detail="Either file or file_name must be provided"
        )


    # Extract & preprocess
    full_text = extract_pdf_text(file_path)
    pending_text = remove_judgment(full_text)

    if len(pending_text) < 200:
        raise HTTPException(
            status_code=400,
            detail="Document too short after removing judgment section"
        )

    # Prediction
    embedding = encode_text(pending_text)
    pred = clf.predict([embedding])[0]
    prob = clf.predict_proba([embedding]).max()

    # Explainability
    keywords = extract_keywords(pending_text)

    return {
        "file_name": used_file_name,
        "predicted_outcome": OUTCOME_MAP.get(pred, "Unknown Outcome"),
        "confidence": round(float(prob), 2),
        "top_keywords": keywords,
        "note": "Judgment section removed before prediction (educational purpose)"
    }


@router.get("/predict/documents")
async def list_predicted_documents(user_id: int = Depends(get_current_user_id)):

    user_dir = get_user_predict_dir(user_id)
    if not os.path.exists(user_dir):
        return {"count": 0, "documents": []}

    files = [
        f for f in os.listdir(user_dir)
        if f.lower().endswith(".pdf")
    ]

    # Sort newest first
    files.sort(
        key=lambda f: os.path.getmtime(os.path.join(user_dir, f)),
        reverse=True
    )

    documents = [
        {
            "file_name": f,
            "predicted_at": datetime.fromtimestamp(
                os.path.getmtime(os.path.join(user_dir, f))
            ).strftime("%Y-%m-%d %H:%M:%S")
        }
        for f in files[:5]
    ]

    return {
        "count": len(documents),
        "documents": documents
    }


@router.delete("/predict/delete/{file_name}")
async def delete_predicted_document(file_name: str,user_id: int = Depends(get_current_user_id)):
    user_dir = get_user_predict_dir(user_id)
    file_path = os.path.join(user_dir, file_name)

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="File not found in Predicted_cases folder"
        )

    try:
        os.remove(file_path)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete file: {str(e)}"
        )

    return {
        "status": "success",
        "message": f"{file_name} deleted successfully"
    }

