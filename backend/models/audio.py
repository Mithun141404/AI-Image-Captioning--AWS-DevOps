from pydantic import BaseModel

class AudioRequest(BaseModel):
    caption: str

class AudioResponse(BaseModel):
    audio_url: str
