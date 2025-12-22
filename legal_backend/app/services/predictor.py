"""
predictor.py

Legal Case Outcome Predictor (India)
Dataset: NyayaAnumana (trained separately)

Input  : Legal document (PDF / TXT)
Output : Favorable / Unfavorable + Probability %

Run:
python predictor.py --file path/to/document.pdf
"""

import os
import argparse
import joblib
import numpy as np

# =============================
# PDF / TEXT EXTRACTION
# =============================
try:
    import pdfplumber
except Exception:
    pdfplumber = None

try:
    from pdf2image import convert_from_path
    import pytesseract
except Exception:
    convert_from_path = None
    pytesseract = None

# =============================
# EMBEDDINGS
# =============================
from sentence_transformers import SentenceTransformer

# =============================
# CONFIG
# =============================
MODEL_PATH = "models/case_outcome_model.pkl"
EMBED_MODEL_NAME = "law-ai/InLegalBERT"
MAX_TEXT_CHARS = 15000   # safe limit for long judgments


# =============================
# TEXT EXTRACTION
# =============================
def extract_text_from_pdf(pdf_path):
    if pdfplumber is None:
        raise RuntimeError("pdfplumber not installed")

    pages = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text() or ""
            pages.append(text)

    # OCR fallback for scanned PDFs
    empty_pages = sum(1 for p in pages if not p.strip())
    if empty_pages > len(pages) // 2 and convert_from_path and pytesseract:
        images = convert_from_path(pdf_path, dpi=300)
        pages = []
        for img in images:
            pages.append(pytesseract.image_to_string(img, lang="eng"))

    return "\n".join(pages)


def extract_text(file_path):
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_path)

    elif ext == ".txt":
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    else:
        raise ValueError("Only PDF or TXT files are supported")


# =============================
# MODEL LOADING
# =============================
def load_model(model_path):
    if not os.path.exists(model_path):
        raise FileNotFoundError(
            f"❌ Model not found: {model_path}\n"
            "Train the model using NyayaAnumana dataset first."
        )

    data = joblib.load(model_path)
    classifier = data["classifier"]
    embed_model_name = data.get("embed_model_name", EMBED_MODEL_NAME)

    embed_model = SentenceTransformer(embed_model_name)

    return classifier, embed_model


# =============================
# PREDICTION LOGIC
# =============================
def predict_case_outcome(text, classifier, embed_model):
    text = text.strip()[:MAX_TEXT_CHARS]

    embedding = embed_model.encode(
        [text],
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    prob = classifier.predict_proba(embedding)[0][1]
    label = "Favorable" if prob >= 0.5 else "Unfavorable"

    return {
        "prediction": label,
        "confidence_percent": round(prob * 100, 2)
    }


# =============================
# MAIN
# =============================
def main():
    parser = argparse.ArgumentParser(description="Legal Case Outcome Predictor")
    parser.add_argument("--file", required=True, help="Path to legal document (PDF/TXT)")
    parser.add_argument("--model", default=MODEL_PATH, help="Path to trained model")

    args = parser.parse_args()

    print("\n📄 Extracting document text...")
    text = extract_text(args.file)

    print("🧠 Loading trained NyayaAnumana model...")
    classifier, embed_model = load_model(args.model)

    print("⚖️ Predicting outcome based on precedents...")
    result = predict_case_outcome(text, classifier, embed_model)

    print("\n================== RESULT ==================")
    print("Case Outcome      :", result["prediction"])
    print("Chance of Success :", f"{result['confidence_percent']} %")
    print("============================================\n")


if __name__ == "__main__":
    main()
