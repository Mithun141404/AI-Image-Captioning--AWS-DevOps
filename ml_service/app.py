
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from blip_captioner import BLIPCaptioner
from prometheus_fastapi_instrumentator import Instrumentator
import time

app = FastAPI(title="BLIP Captioning Service")
captioner = BLIPCaptioner()

# Prometheus metrics
Instrumentator().instrument(app).expose(app)

@app.post("/caption")
async def generate_caption(image: UploadFile = File(...)):
    contents = await image.read()
    caption = captioner.generate_caption(contents)
    return JSONResponse({"caption": caption})

@app.get("/")
def root():
    return {"message": "BLIP Captioning Service is running."}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "service": "ml_service",
        "model_loaded": captioner is not None
    }

@app.get("/ready")
def readiness_check():
    return {
        "status": "ready",
        "timestamp": time.time(),
        "model_ready": captioner is not None
    }
