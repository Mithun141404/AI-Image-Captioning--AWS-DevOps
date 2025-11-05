from fastapi import APIRouter, UploadFile, File, HTTPException
from models.caption import CaptionResponse
import requests
import os
import uuid
from datetime import datetime
import logging

logger = logging.getLogger("backend.caption")
if not logger.handlers:
    # basic configuration if not already configured by the app
    logging.basicConfig(level=logging.INFO)

router = APIRouter(prefix="/caption", tags=["caption"])

# Use local ML service instead of AWS
ML_SERVICE_URL = os.getenv("ML_SERVICE_URL", "http://ml_service:8000/caption")

# Initialize AWS services (with fallback to in-memory storage)
s3_uploader = None
dynamodb_client = None
captions_storage = []  # Fallback in-memory storage

try:
    from services.s3_uploader import S3Uploader
    from services.dynamodb_client import DynamoDBClient
    
    s3_bucket = os.getenv("S3_BUCKET")
    ddb_table = os.getenv("DDB_TABLE")
    aws_region = os.getenv("AWS_REGION", "us-east-1")
    
    if s3_bucket and s3_bucket != "your-s3-bucket":
        s3_uploader = S3Uploader(bucket=s3_bucket, region=aws_region)
        logger.info(f"✅ S3 uploader initialized: bucket={s3_bucket}, region={aws_region}")
    
    if ddb_table and ddb_table != "your-dynamodb-table":
        dynamodb_client = DynamoDBClient(table_name=ddb_table, region=aws_region)
        logger.info(f"✅ DynamoDB client initialized: table={ddb_table}, region={aws_region}")
    
    if not s3_uploader and not dynamodb_client:
        logger.warning("⚠️  AWS services not configured - using in-memory storage (demo mode)")
except Exception as e:
    logger.warning(f"⚠️  Could not initialize AWS services: {e} - using in-memory storage")
    s3_uploader = None
    dynamodb_client = None

@router.post("/", response_model=CaptionResponse)
async def generate_caption(image: UploadFile = File(...)):
    try:
        # Read image bytes
        image_bytes = await image.read()
        logger.info(f"Received image upload: filename={image.filename}, content_type={image.content_type}, size={len(image_bytes)} bytes")

        # Call ML service for caption
        files = {"image": (image.filename, image_bytes, image.content_type)}
        resp = requests.post(ML_SERVICE_URL, files=files, timeout=30)

        # Log ML service response for debugging
        try:
            resp_json = resp.json()
        except Exception:
            resp_json = None

        logger.info(f"ML service response: status={resp.status_code}, json={resp_json}")

        resp.raise_for_status()
        caption = resp_json.get("caption", "") if isinstance(resp_json, dict) else ""

        # If caption is empty, log a warning
        if not caption:
            logger.warning(f"ML service returned empty caption for file {image.filename}")

        # Generate unique IDs
        image_id = str(uuid.uuid4())
        user_id = "demo-user"  # In production, get from auth token
        timestamp = datetime.now().isoformat()
        
        # Upload to S3 if available
        image_url = None
        if s3_uploader:
            try:
                image_key = f"images/{user_id}/{image_id}_{image.filename}"
                image_url = s3_uploader.upload_image(image_bytes, image_key)
                logger.info(f"✅ Image uploaded to S3: {image_url}")
            except Exception as e:
                logger.error(f"❌ S3 upload failed: {e}")
        
        # Store metadata in DynamoDB if available
        if dynamodb_client:
            try:
                item = {
                    "user_id": user_id,
                    "image_id": image_id,
                    "filename": image.filename,
                    "caption": caption,
                    "image_url": image_url or "local",
                    "timestamp": timestamp,
                }
                dynamodb_client.put_item(item)
                logger.info(f"✅ Metadata saved to DynamoDB: image_id={image_id}")
            except Exception as e:
                logger.error(f"❌ DynamoDB save failed: {e}")
        else:
            # Fallback: Store in memory for dashboard
            caption_data = {
                "id": image_id,
                "user_id": user_id,
                "filename": image.filename,
                "caption": caption,
                "image_url": image_url or "local",
                "timestamp": timestamp,
            }
            captions_storage.append(caption_data)
            logger.info(f"💾 Stored in memory (demo mode): {caption_data}")

        return {"caption": caption}

    except requests.exceptions.RequestException as e:
        logger.error(f"Error calling ML service: {e}")
        raise HTTPException(status_code=500, detail=f"ML service error: {str(e)}")
    except Exception as e:
        logger.exception("Caption generation failed")
        raise HTTPException(status_code=500, detail=f"Caption generation failed: {str(e)}")

@router.get("/history")
def get_caption_history():
    """Get all processed captions for the dashboard"""
    if dynamodb_client:
        try:
            # Fetch from DynamoDB
            items = dynamodb_client.query_by_user("demo-user")
            logger.info(f"✅ Retrieved {len(items)} items from DynamoDB")
            return {"history": items, "source": "dynamodb"}
        except Exception as e:
            logger.error(f"❌ DynamoDB query failed: {e}")
            return {"history": [], "source": "dynamodb-error", "error": str(e)}
    else:
        # Fallback to in-memory storage
        logger.info(f"💾 Retrieved {len(captions_storage)} items from memory (demo mode)")
        return {"history": captions_storage, "source": "memory"}
