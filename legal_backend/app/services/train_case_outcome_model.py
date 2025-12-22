"""
train_case_outcome_model.py

Trains a legal case outcome prediction model
using NyayaAnumana dataset.

Output:
models/case_outcome_model.pkl
"""

import os
import pandas as pd
import joblib

from sentence_transformers import SentenceTransformer
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

# =============================
# CONFIG
# =============================
DATASET_PATH = "raw/nyayaanumana/nyayaanumana_train.xlsx"
MODEL_OUTPUT_PATH = "models/case_outcome_model.pkl"
EMBED_MODEL_NAME = "law-ai/InLegalBERT"

os.makedirs("models", exist_ok=True)

# =============================
# LOAD DATASET
# =============================
def load_dataset(path):
    df = pd.read_excel(path)

    # Combine legal text fields (adjust names if needed)
    df["text"] = (
        df["facts"].fillna("") + " " +
        df["issues"].fillna("") + " " +
        df["arguments"].fillna("") + " " +
        df["precedents"].fillna("")
    )

    # Encode labels
    df["label"] = df["judgment"].map({
        "Favorable": 1,
        "Unfavorable": 0
    })

    df = df.dropna(subset=["label"])

    return df["text"].tolist(), df["label"].values


# =============================
# TRAIN MODEL
# =============================
def train():
    print("📂 Loading NyayaAnumana dataset...")
    texts, labels = load_dataset(DATASET_PATH)

    print("🧠 Loading InLegalBERT...")
    embed_model = SentenceTransformer(EMBED_MODEL_NAME)

    print("🔢 Generating embeddings...")
    embeddings = embed_model.encode(
        texts,
        batch_size=16,
        show_progress_bar=True,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    X_train, X_test, y_train, y_test = train_test_split(
        embeddings,
        labels,
        test_size=0.2,
        stratify=labels,
        random_state=42
    )

    print("⚙️ Training XGBoost classifier...")
    clf = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.9,
        colsample_bytree=0.9,
        eval_metric="logloss",
        random_state=42
    )

    clf.fit(X_train, y_train)

    print("\n📊 Evaluation:")
    preds = clf.predict(X_test)
    probs = clf.predict_proba(X_test)[:, 1]

    print(classification_report(y_test, preds))
    print("ROC-AUC:", roc_auc_score(y_test, probs))

    print("💾 Saving model...")
    joblib.dump(
        {
            "classifier": clf,
            "embed_model_name": EMBED_MODEL_NAME
        },
        MODEL_OUTPUT_PATH
    )

    print(f"\n✅ Model saved to: {MODEL_OUTPUT_PATH}")


if __name__ == "__main__":
    train()
