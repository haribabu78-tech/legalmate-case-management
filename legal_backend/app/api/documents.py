import os
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse

from app.auth import get_current_user_id

# -------------------------------------------------
# Router
# -------------------------------------------------
router = APIRouter()

# -------------------------------------------------
# Base directories
# -------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

UPLOAD_BASE = os.path.join(BASE_DIR, "uploads")
PREDICT_BASE = os.path.join(BASE_DIR, "Predicted_cases")


# -------------------------------------------------
# Helpers
# -------------------------------------------------
def get_user_upload_dir(user_id: int) -> str:
    return os.path.join(UPLOAD_BASE, f"user_{user_id}")


def get_user_predict_dir(user_id: int) -> str:
    return os.path.join(PREDICT_BASE, f"user_{user_id}")


def list_files(dir_path: str):
    if not os.path.exists(dir_path):
        return []

    files = [
        f for f in os.listdir(dir_path)
        if f.lower().endswith(".pdf")
    ]

    files.sort(
        key=lambda f: os.path.getmtime(os.path.join(dir_path, f)),
        reverse=True
    )

    return [
        {
            "file_name": f,
            "uploaded_at": datetime.fromtimestamp(
                os.path.getmtime(os.path.join(dir_path, f))
            ).strftime("%Y-%m-%d %H:%M:%S")
        }
        for f in files
    ]


# -------------------------------------------------
# DASHBOARD: ALL USER DOCUMENTS
# -------------------------------------------------
@router.get("/my")
async def get_my_documents(
    user_id: int = Depends(get_current_user_id)
):
    upload_dir = get_user_upload_dir(user_id)
    predict_dir = get_user_predict_dir(user_id)

    return {
        "uploaded_documents": list_files(upload_dir),
        "predicted_documents": list_files(predict_dir)
    }


# -------------------------------------------------
# VIEW / DOWNLOAD UPLOADED DOCUMENT
# -------------------------------------------------
@router.get("/upload/download/{file_name}")
async def download_uploaded_document(
    file_name: str,
    user_id: int = Depends(get_current_user_id)
):
    file_path = os.path.join(get_user_upload_dir(user_id), file_name)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=file_name
    )


# -------------------------------------------------
# VIEW / DOWNLOAD PREDICTED DOCUMENT
# -------------------------------------------------
@router.get("/predict/download/{file_name}")
async def download_predicted_document(
    file_name: str,
    user_id: int = Depends(get_current_user_id)
):
    file_path = os.path.join(get_user_predict_dir(user_id), file_name)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=file_name
    )


# -------------------------------------------------
# DELETE UPLOADED DOCUMENT
# -------------------------------------------------
@router.delete("/upload/delete/{file_name}")
async def delete_uploaded_document(
    file_name: str,
    user_id: int = Depends(get_current_user_id)
):
    file_path = os.path.join(get_user_upload_dir(user_id), file_name)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    os.remove(file_path)

    return {
        "status": "success",
        "message": f"{file_name} deleted from uploads"
    }


# -------------------------------------------------
# DELETE PREDICTED DOCUMENT
# -------------------------------------------------
@router.delete("/predict/delete/{file_name}")
async def delete_predicted_document(
    file_name: str,
    user_id: int = Depends(get_current_user_id)
):
    file_path = os.path.join(get_user_predict_dir(user_id), file_name)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    os.remove(file_path)

    return {
        "status": "success",
        "message": f"{file_name} deleted from predicted cases"
    }
