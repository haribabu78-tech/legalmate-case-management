import sys
from pathlib import Path
import markdown
from xhtml2pdf import pisa

ROOT = Path(r"d:\Final year project\LEGAL_AI_ASSISTANT")

JOBS = [
    ("Study_Guide_HariBabu_Frontend.md",    "Study_Guide_HariBabu_Frontend.pdf"),
    ("Study_Guide_BhaskarRao_Backend.md",   "Study_Guide_BhaskarRao_Backend.pdf"),
    ("Study_Guide_SharonSwetha_AI_ML.md",   "Study_Guide_SharonSwetha_AI_ML.pdf"),
    ("Study_Guide_LakshmiSruthi_Database.md", "Study_Guide_LakshmiSruthi_Database.pdf"),
]

# Unicode chars the default PDF font cannot render -> ASCII substitutes
CHAR_FIXES = {
    "├──": "|--", "└──": "`--", "│": "|", "─": "-",
    "→": "->", "←": "<-", "—": "--", "–": "-",
    "…": "...", "₹": "Rs.",
    "✓": "[x]", "✗": "[ ]", "•": "*",
    "“": '"', "”": '"', "‘": "'", "’": "'",
}

CSS = """
@page { size: A4; margin: 2cm 1.8cm 2cm 1.8cm; }
body { font-family: Helvetica, Arial, sans-serif; font-size: 11pt; color: #1f2937; line-height: 1.5; }
h1 { font-size: 22pt; color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 4px; margin-top: 18pt; margin-bottom: 10pt; }
h2 { font-size: 16pt; color: #1e40af; border-bottom: 1px solid #93c5fd; padding-bottom: 3px; margin-top: 18pt; margin-bottom: 8pt; }
h3 { font-size: 13pt; color: #1d4ed8; margin-top: 14pt; margin-bottom: 6pt; }
h4 { font-size: 11.5pt; color: #2563eb; margin-top: 10pt; margin-bottom: 4pt; }
p  { margin: 5pt 0; }
ul, ol { margin: 5pt 0 5pt 20pt; }
li { margin: 3pt 0; }
strong { color: #111827; }
a { color: #1d4ed8; text-decoration: none; }

code {
    font-family: "Courier New", Courier, monospace;
    background: #eef2ff; color: #3730a3;
    padding: 1pt 4pt; border-radius: 2pt; font-size: 10pt;
}
pre {
    font-family: "Courier New", Courier, monospace;
    background: #f8fafc; color: #0f172a;
    border: 1px solid #cbd5e1; border-left: 4px solid #3b82f6;
    padding: 10pt 12pt; font-size: 10pt; line-height: 1.5;
    white-space: pre-wrap; page-break-inside: avoid; margin: 8pt 0;
}
pre code { background: transparent; color: inherit; padding: 0; font-size: 10pt; }

table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 10pt; }
th, td { border: 1px solid #cbd5e1; padding: 5pt 7pt; text-align: left; vertical-align: top; }
th { background: #e0e7ff; color: #1e3a8a; }
tr:nth-child(even) td { background: #f8fafc; }

blockquote { border-left: 3px solid #60a5fa; padding: 6pt 12pt; margin: 8pt 0; background: #eff6ff; color: #1e3a8a; }
hr { border: none; border-top: 1px solid #cbd5e1; margin: 14pt 0; }
"""

def convert_one(src_md: Path, dst_pdf: Path) -> bool:
    md_text = src_md.read_text(encoding="utf-8")
    for bad, good in CHAR_FIXES.items():
        md_text = md_text.replace(bad, good)

    html_body = markdown.markdown(
        md_text,
        extensions=["tables", "fenced_code", "sane_lists"],
    )
    html = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<title>{src_md.stem}</title><style>{CSS}</style></head>
<body>{html_body}</body></html>"""

    try:
        with open(dst_pdf, "wb") as f:
            result = pisa.CreatePDF(html, dest=f, encoding="utf-8")
    except PermissionError:
        print(f"SKIP (locked/open): {dst_pdf.name}")
        return False
    if result.err:
        print(f"ERROR: {result.err} errors converting {src_md.name}", file=sys.stderr)
        return False
    print(f"OK: {dst_pdf.name}")
    return True

def main():
    ok = 0
    for src_name, dst_name in JOBS:
        src = ROOT / src_name
        dst = ROOT / dst_name
        if not src.exists():
            print(f"MISSING: {src}")
            continue
        if convert_one(src, dst):
            ok += 1
    print(f"\nDone. {ok}/{len(JOBS)} PDFs generated.")

if __name__ == "__main__":
    main()
