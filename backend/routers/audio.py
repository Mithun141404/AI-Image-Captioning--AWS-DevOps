from fastapi import APIRouter
from fastapi.responses import FileResponse
from models.audio import AudioRequest, AudioResponse
from services.audio_generator import AudioGenerator
import os

router = APIRouter(prefix="/audio", tags=["audio"])
audio_generator = AudioGenerator()

@router.post("/", response_model=AudioResponse)
async def generate_audio(data: AudioRequest):
    audio_path = audio_generator.generate_audio(data.caption)
    # In production, serve from S3 or a static server. For demo, serve local file.
    audio_url = f"/audio/files/{os.path.basename(audio_path)}"
    return {"audio_url": audio_url}

# Serve audio files (for demo only)
@router.get("/files/{filename}")
def get_audio_file(filename: str):
    audio_path = os.path.join(audio_generator.audio_dir, filename)
    if not os.path.exists(audio_path):
        return {"error": "File not found"}
    return FileResponse(audio_path, media_type="audio/mpeg")
