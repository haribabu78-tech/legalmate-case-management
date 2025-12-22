import os
from typing import Dict

import pdfplumber
from docx import Document as DocxDocument


def _cache_path_for(file_path: str) -> str:
    return f"{file_path}.extracted.txt"


def extract_and_cache_text(file_path: str) -> str:
    """Extract text from PDF or DOCX and cache result to a .extracted.txt file.

    Returns the extracted text (may be empty string on failure).
    """
    cache_path = _cache_path_for(file_path)
    # Return cached version when available
    if os.path.exists(cache_path):
        try:
            with open(cache_path, "r", encoding="utf-8") as fh:
                return fh.read()
        except Exception:
            # proceed to re-extract
            pass

    text = ""
    try:
        lower = file_path.lower()
        if lower.endswith('.pdf'):
            with pdfplumber.open(file_path) as pdf:
                pages = []
                for p in pdf.pages:
                    try:
                        pages.append(p.extract_text() or "")
                    except Exception:
                        pages.append("")
                text = "\n\n".join(pages)

        elif lower.endswith('.docx') or lower.endswith('.doc'):
            try:
                doc = DocxDocument(file_path)
                paragraphs = [p.text for p in doc.paragraphs if p.text]
                text = "\n\n".join(paragraphs)
            except Exception:
                text = ""
        else:
            # unknown type: try treating as PDF first
            try:
                with pdfplumber.open(file_path) as pdf:
                    pages = [p.extract_text() or "" for p in pdf.pages]
                    text = "\n\n".join(pages)
            except Exception:
                text = ""
    except Exception as e:
        print(f"Error extracting text from {file_path}: {e}")

    # Save cache (best-effort)
    try:
        with open(cache_path, "w", encoding="utf-8") as fh:
            fh.write(text or "")
    except Exception:
        pass

    return text or ""


def validate_extracted_text(text: str) -> bool:
    """Simple validation: ensure text has at least some words and characters."""
    if not text:
        return False
    stripped = text.strip()
    if len(stripped) < 50:
        return False
    # require at least 10 words
    words = [w for w in stripped.split() if w.isalpha() or any(c.isalpha() for c in w)]
    return len(words) >= 10


def get_text_stats(text: str) -> Dict[str, int]:
    chars = len(text)
    words = len(text.split())
    paragraphs = len([p for p in text.split('\n') if p.strip()])
    return {
        'character_count': chars,
        'word_count': words,
        'paragraph_count': paragraphs,
    }
