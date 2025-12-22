
Set-Location legal_backend

# Activate virtual environment
& ".\venv\Scripts\Activate.ps1"

# Start FastAPI server
python -m uvicorn app.main:app --reload
