from typing import Optional

def _simple_sentence_split(text: str):
    try:
        import nltk
        from nltk.tokenize import sent_tokenize
        # ensure punkt is available; nltk downloader may have been run in main startup
        return sent_tokenize(text)
    except Exception:
        # fallback: split on double newlines or periods
        parts = [p.strip() for p in text.split('\n') if p.strip()]
        if len(parts) > 1:
            # further split long paragraphs into sentences by '. '
            out = []
            for p in parts:
                out.extend([s.strip() for s in p.split('. ') if s.strip()])
            return out
        return [s.strip() for s in text.split('. ') if s.strip()]


def summarize_document_text(text: str, lines: Optional[int] = 8) -> str:
    """Return a simple extractive summary from the document text.

    This is a lightweight fallback summarizer used for quick summaries
    in environments where heavy ML models may not be available.
    """
    if not text:
        return ""

    sentences = _simple_sentence_split(text)
    if not sentences:
        return text[:512]

    # select up to `lines` sentences
    try:
        n = int(lines) if lines is not None else 8
    except Exception:
        n = 8

    selected = sentences[:max(1, n)]
    summary = ' '.join(selected).strip()
    # ensure summary isn't excessively long
    if len(summary) > 4000:
        return summary[:4000]
    return summary
