import os
import pickle
import pandas as pd
import torch
from transformers import AutoTokenizer, AutoModel
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

# -----------------------------
# Load dataset
# -----------------------------
df = pd.read_csv(
    "../raw/nayaanumana_train.csv",
    engine="python",
    on_bad_lines="skip"
).dropna()

texts = df["text"].tolist()
labels = df["label"].astype("category").cat.codes
label_map = dict(enumerate(df["label"].astype("category").cat.categories))

# -----------------------------
# Load Legal-BERT
# -----------------------------
MODEL_NAME = "nlpaueb/legal-bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
bert = AutoModel.from_pretrained(MODEL_NAME)
bert.eval()

def encode(text, max_len=512):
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

# -----------------------------
# Encode dataset (THIS TAKES TIME)
# -----------------------------
X = [encode(t) for t in texts]

X_train, X_test, y_train, y_test = train_test_split(
    X, labels, test_size=0.2, random_state=42
)

clf = LogisticRegression(max_iter=2000)
clf.fit(X_train, y_train)

# -----------------------------
# Save model
# -----------------------------
os.makedirs(".", exist_ok=True)

pickle.dump(clf, open("legal_model.pkl", "wb"))
pickle.dump(label_map, open("label_map.pkl", "wb"))

print("✅ Training complete")
print("✅ legal_model.pkl created")
print("✅ label_map.pkl created")
