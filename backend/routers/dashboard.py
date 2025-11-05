from fastapi import APIRouter
from routers.caption import captions_storage
import os

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/")
def get_user_progress():
    """Return all captions and quiz scores for demo user."""
    return {
        "progress": captions_storage,
        "total_images": len(captions_storage),
        "message": "Dashboard showing all processed images"
    }
