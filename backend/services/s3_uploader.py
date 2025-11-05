import boto3
import uuid

class S3Uploader:
    def __init__(self, bucket_name: str, region: str = "us-east-1"):
        self.bucket = bucket_name
        self.s3 = boto3.client("s3", region_name=region)

    def upload_image(self, image_bytes: bytes, user_id: str) -> str:
        image_id = str(uuid.uuid4())
        key = f"images/{user_id}/{image_id}.jpg"
        self.s3.put_object(Bucket=self.bucket, Key=key, Body=image_bytes, ContentType="image/jpeg")
        url = f"https://{self.bucket}.s3.{self.s3.meta.region_name}.amazonaws.com/{key}"
        return url
