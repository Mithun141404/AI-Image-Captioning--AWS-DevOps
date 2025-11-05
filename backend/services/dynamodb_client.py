import boto3
from boto3.dynamodb.conditions import Key
import uuid
from datetime import datetime

class DynamoDBClient:
    def __init__(self, table_name: str, region: str = "us-east-1"):
        self.table_name = table_name
        self.dynamodb = boto3.resource("dynamodb", region_name=region)
        self.table = self.dynamodb.Table(table_name)

    def save_caption_metadata(self, user_id: str, image_url: str, caption: str, quiz_score: int = None):
        item = {
            "user_id": user_id,
            "image_id": str(uuid.uuid4()),
            "image_url": image_url,
            "caption": caption,
            "quiz_score": quiz_score,
            "timestamp": datetime.utcnow().isoformat()
        }
        self.table.put_item(Item=item)
        return item

    def get_user_progress(self, user_id: str):
        response = self.table.query(
            KeyConditionExpression=Key("user_id").eq(user_id)
        )
        return response.get("Items", [])
