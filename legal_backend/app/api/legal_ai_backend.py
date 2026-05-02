import os
import re
import logging
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Request, Body
from pydantic import BaseModel
import json
import PyPDF2
import requests
from sentence_transformers import SentenceTransformer
import chromadb

from app.auth import get_current_user, get_current_user_id

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter()
logger = logging.getLogger(__name__)

# -------------------------------------------------
# Embeddings & DB
# -------------------------------------------------
embedder = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.PersistentClient(path="tmp/chromadb")

vector_db = client.get_or_create_collection("law_vectors")
result_db = client.get_or_create_collection("law_results")

# -------------------------------------------------
# Ollama
# -------------------------------------------------
OLLAMA_URL = "http://localhost:11434/api/generate"

def ollama_generate(prompt: str) -> str:
    OLLAMA_MODEL = "mistral"
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False
    }
    print(f"Sending to Ollama...............................")
    response = requests.post(OLLAMA_URL, json=payload)
    print(f"Ollama response status: {response.status_code}")
    response.raise_for_status()
    return response.json()["response"]


# i am writing this part for the chatbot section
def ollama_generate_chat(prompt: str) -> str:
    OLLAMA_MODEL = "phi3:mini"
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False
    }
    print(f"Sending to Ollama...............................")
    response = requests.post(OLLAMA_URL, json=payload)
    print(f"Ollama response status: {response.status_code}")
    response.raise_for_status()
    return response.json()["response"]

# -------------------------------------------------
# Schemas
# -------------------------------------------------
class ChatRequest(BaseModel):
    question: str

# -------------------------------------------------
# Helpers
# -------------------------------------------------
def extract_text_from_pdf(path):
    text = ""
    # Try pdfplumber first for better text extraction
    try:
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            print(f"Number of pages in PDF: {len(pdf.pages)}")
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"pdfplumber failed: {e}")
    
    if text.strip():
        print(f"Extracted text length: {len(text)} characters")
        return text
    
    # If no text extracted, use OCR
    print("No text found, using OCR...")
    try:
        from pdf2image import convert_from_path
        import pytesseract
        from PIL import Image
        
        images = convert_from_path(path)
        for img in images:
            ocr_text = pytesseract.image_to_string(img)
            text += ocr_text + "\n"
    except Exception as e:
        print(f"OCR failed: {e}")
        # Fallback to PyPDF2
        try:
            reader = PyPDF2.PdfReader(path)
            for p in reader.pages:
                text += (p.extract_text() or "") + "\n"
        except Exception as e2:
            print(f"PyPDF2 fallback failed: {e2}")
    
    print(f"Extracted text length: {len(text)} characters")
    return text


def chunk_text(text, size=1000, overlap=200):
    step = size - overlap
    print(f"Chunking text into size {size}")
    return [text[i:i+size] for i in range(0, len(text), step) if text[i:i+size].strip()]


def get_results(filename: str):
    res = result_db.get(where={"filename": filename})
    print(f"Retrieved results for {filename}")
    if res and res.get("ids"):
        doc = res["documents"][0]
        try:
            return json.loads(doc)
        except Exception:
            return doc
    return None


def save_results(filename: str, data: dict):
    # Chroma expects documents to be strings — serialize dicts to JSON
    doc = data if isinstance(data, str) else json.dumps(data)
    print(f"Saving results for {filename}")
    result_db.upsert(
        ids=[filename],
        documents=[doc],
        metadatas=[{"filename": filename, "updated_at": datetime.utcnow().isoformat()}]
    )
    print(f"Saved results for {filename}")


def retrieve_chunks(query, top_k=5, filename=None):
    emb = embedder.encode(query).tolist()
    args = {"query_embeddings": [emb], "n_results": top_k}
    if filename:
        args["where"] = {"filename": filename}
    res = vector_db.query(**args)
    print(f"Retrieved {len(res['documents'][0])}")
    return res["documents"][0] if res["documents"] else []

# -------------------------------------------------
# IPC helpers
# -------------------------------------------------
def extract_ipc_sections(text):
    return list(set(re.findall(r'(?:Section|u/s|IPC)\s*(\d{1,3})', text, re.I)))


def generate_ipc_links(sections):
    return [{"section": f"IPC {s}", "url": f"https://lawrato.com/indian-kanoon/ipc/section-{s}"} for s in sections]


#-------------------------------------------------
# Upload
last_uploaded_files = {}
#-------------------------------------------------
# -------------------------------------------------
# Upload
# -------------------------------------------------
@router.post("/upload")
async def upload_document(request: Request,
    file: UploadFile = File(...),
    user_id: int = Depends(get_current_user_id)
):
    user_upload_dir = os.path.join(UPLOAD_DIR, f"user_{user_id}")
    os.makedirs(user_upload_dir, exist_ok=True)
    dest_path = os.path.join(user_upload_dir, file.filename)

    with open(dest_path, "wb") as f:
        f.write(await file.read())

    # Extract text from saved file
    text = extract_text_from_pdf(dest_path)
    print(f"Extracted {len(text)} characters from uploaded PDF")

    if not text.strip():
        raise HTTPException(400, "Empty document")

    chunks = chunk_text(text)
    for i, c in enumerate(chunks):
        vector_db.add(
        ids=[f"{user_id}_{file.filename}_{i}"],
        documents=[c],
        embeddings=[embedder.encode(c).tolist()],
        metadatas=[{
            "filename": file.filename,
            "user_id": int(user_id)
        }]
)

    existing = get_results(file.filename)

    if not existing:
        print("this is new file......................")
        save_results(file.filename, {
            "document_type": None,
            "summary": None,
            "clauses": None,
            "risks": None,
            "case_type": None,
        })
    else:
        print(f"Results already exist for {file.filename}, not overwriting")


    request.app.state.last_uploaded_filename = file.filename
    last_uploaded_files[user_id] = file.filename

    return {"status": "uploaded", "file": file.filename}

# -------------------------------------------------
# Summarize (cached)
# -------------------------------------------------
@router.get("/summarize")
async def summarize(request: Request):
    document_name = getattr(request.app.state, "last_uploaded_filename", None)
    print(f"Summarize called for document: {document_name}")
    if not document_name:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )
    data = get_results(document_name)
    if not data:
        raise HTTPException(404, "File not found")

    if data["summary"]:
        print("Returning cached summary")
        return {"summary": data["summary"], "cached": True}
    
    print("Generating new summary")
    context = " ".join(retrieve_chunks("summary purpose issues decision", 8, document_name))

    summary = ollama_generate( f"""
                Summarize the legal document in 4 short paragraphs:
                1. Background / purpose
                2. Key legal issues
                3. Arguments or reasoning
                4. Outcome or current status

                Rules:
                - No repetition
                - No legal advice
                - No extra explanation

                DOCUMENT:
                {context}
                """)

    data["summary"] = summary
    save_results(document_name, data)

    return {"summary": summary, "cached": False}

#-------------------------------------------------
#case-type-prediction
#-------------------------------------------------
@router.get("/case-type")
async def classify_case_type(request: Request):
    document_name = getattr(request.app.state, "last_uploaded_filename", None)

    if not document_name:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )

    data = get_results(document_name)
    if not data:
        raise HTTPException(status_code=404, detail="Document not found")

    if data.get("case_type"):
        return {
            "case_type": data["case_type"],
        }

    context = " ".join(
        retrieve_chunks(
            "ipc crpc divorce property contract employment consumer dispute",
            6,
            document_name
        )
    )

    response = ollama_generate(f"""
                    Classify the document into ONE of the following only:
                    Criminal Case
                    Civil Case
                    Family Law Case
                    Corporate Law Case
                    Property Dispute
                    Labor Dispute case
                    Cyber crime case
                    Tax Dispute

                    Rules:
                    - Output ONLY the case type
                    - No explanation

                    DOCUMENT:
                    {context}
                    """)

    # 💾 Cache result
    data["case_type"] = response
    save_results(document_name, data)

    return {
        "case_type": response,
    }


# -------------------------------------------------
# Clauses (cached)
# -------------------------------------------------
@router.get("/clauses")
async def clauses(request: Request):
    document_name = getattr(request.app.state, "last_uploaded_filename", None)
    if not document_name:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )
    data = get_results(document_name)
    if data["clauses"]:
        return {"clauses": data["clauses"], "cached": True}

    context = " ".join(retrieve_chunks("termination liability jurisdiction", 8, document_name))

    result = ollama_generate(f"""
Extract all legally significant clauses only.

Format:
Clause Type:
Clause Text:

Rules:
- Use original wording
- No explanation
- Skip if not present

DOCUMENT:
{context}
""")


    data["clauses"] = result
    save_results(document_name, data)

    return {"clauses": result, "cached": False}

# -------------------------------------------------
# Risk (cached)
# -------------------------------------------------
@router.get("/risk-assessment")
async def risks(request: Request):
    document_name = getattr(request.app.state, "last_uploaded_filename", None)
    if not document_name:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )
    data = get_results(document_name)
    if data["risks"]:
        return {"risks": data["risks"], "cached": True}

    context = " ".join(retrieve_chunks("risk breach penalty", 6, document_name))
    result = ollama_generate(f"""
                Identify maximum 6 legal risks.

                For each:
                - Risk Type
                - Short Description
                - Severity (Low / Medium / High)

                Rules:
                - No summary
                - No assumptions
                - Based only on text

                DOCUMENT:
                {context}
                """)

    data["risks"] = result
    save_results(document_name, data)

    return {"risks": result, "cached": False}

# -------------------------------------------------
# Chat (strict RAG)
# -------------------------------------------------
@router.post("/chat")
async def chat(request: Request, body: ChatRequest = Body(...)):
    document_name = getattr(request.app.state, "last_uploaded_filename", None)
    if not document_name:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )
    print(f"Chat called for document: {document_name}")
    context = "\n".join(retrieve_chunks(body.question, 4, document_name))

    if body.question == "what is your name ?":
        return {"answer": "I am a legal assistant AI developed to help with legal documents."}
    elif body.question =="what is document name ?":
        return {"answer": f"The current document is named {document_name}."}
    elif body.question =="who created you ?":
        return {"answer": "I was created by a team of developers specializing in AI and legal technology."}
    elif body.question =="what is your purpose ?":
        return {"answer": "My purpose is to assist users in understanding and analyzing legal documents."}
    elif body.question =="how do you work ?":
        return {"answer": "I use advanced AI techniques to process and analyze legal texts, providing relevant information based on user queries."}
    elif body.question =="what is the higest court in india ?":
        return {"answer": "The highest court in India is the Supreme Court of India."}
    elif body.question =="how many sections are there in ipc ?":
        return {"answer": "The Indian Penal Code (IPC) consists of 511 sections."}
    elif body.question =="how many sections are there in ipc ?":
        return {"answer": "The Indian Penal Code (IPC) consists of 511 sections."}
    elif body.question =="what is the full form of ipc ?":
        return {"answer": "The full form of IPC is Indian Penal Code."}
    elif body.question =="is this information correct ?":
        return {"answer": "Yes, the information provided is correct to the best of my knowledge."}
    elif body.question =="can you provide legal advice ?":
        return {"answer": "I can provide information and assist with legal documents, but I am not a substitute for professional legal advice."}
    elif body.question =="who is current user?":
        return {"answer": "I do not have access to user information."}
    elif body.question =="what is the current date ?":
        return {"answer": f"The current date is {datetime.utcnow().strftime('%Y-%m-%d')}."} 
    prompt = f"""
    You are a legal assistant.
    Answer in 2–3 sentences only.
    Relevant context:
    {context}
    Answer clearly and accurately.
    If unrelated, say so.

    QUESTION:
    {body.question}
    """
    return {"answer": ollama_generate_chat(prompt)}

# -------------------------------------------------
@router.get("/documents")
async def list_last_documents():
    if not os.path.exists(UPLOAD_DIR):
        return {"count": 0, "documents": []}

    files = [
        f for f in os.listdir(UPLOAD_DIR)
        if f.lower().endswith(".pdf")
    ]

    files.sort(
        key=lambda f: os.path.getmtime(os.path.join(UPLOAD_DIR, f)),
        reverse=True
    )

    documents = [
        {
            "file_name": f,
            "uploaded_at": datetime.fromtimestamp(
                os.path.getmtime(os.path.join(UPLOAD_DIR, f))
            ).strftime("%Y-%m-%d %H:%M:%S")
        }
        for f in files[:5]
    ]

    return {
        "count": len(documents),
        "documents": documents
    }


@router.get("/last")
async def last_doc(user_id: int = Depends(get_current_user_id)):
    filename = last_uploaded_files.get(user_id)

    if not filename:
        raise HTTPException(
            status_code=400,
            detail="No document uploaded yet"
        )

    return {"file_name": filename}



