Write-Host "==============================="
Write-Host "Starting Legal Backend Setup"
Write-Host "==============================="

# Go to backend directory
Set-Location "$PSScriptRoot\legal_backend"

# Show Python version
python --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Python not found in PATH"
    exit 1
}

# Create venv if not exists
if (-Not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv venv
}

# Activate venv
Write-Host "Activating virtual environment..."
& ".\venv\Scripts\Activate.ps1"

# Upgrade pip tools
Write-Host "Upgrading pip, setuptools, wheel..."
python -m pip install --upgrade pip setuptools wheel

# Install dependencies
Write-Host "Installing requirements..."
python -m pip install -r requirements.txt

# Start FastAPI server
Write-Host "Starting FastAPI backend..."
python -m uvicorn app.main:app --reload
