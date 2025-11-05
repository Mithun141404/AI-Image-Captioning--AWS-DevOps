from gtts import gTTS
import uuid
import os

class AudioGenerator:
    def __init__(self, audio_dir: str = "audio"):
        self.audio_dir = audio_dir
        os.makedirs(audio_dir, exist_ok=True)

    def generate_audio(self, caption: str) -> str:
        audio_id = str(uuid.uuid4())
        audio_path = os.path.join(self.audio_dir, f"{audio_id}.mp3")
        tts = gTTS(text=caption, lang='en')
        tts.save(audio_path)
        return audio_path
