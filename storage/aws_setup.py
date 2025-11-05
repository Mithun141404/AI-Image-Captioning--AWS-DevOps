import boto3

# S3 bucket setup
s3 = boto3.client('s3')
def create_bucket(bucket_name, region='us-east-1'):
    try:
        s3.create_bucket(Bucket=bucket_name, CreateBucketConfiguration={'LocationConstraint': region})
        print(f"Bucket '{bucket_name}' created.")
    except Exception as e:
        print(f"Error creating bucket: {e}")

# DynamoDB table setup
dynamodb = boto3.client('dynamodb')
def create_table(table_name):
    try:
        dynamodb.create_table(
            TableName=table_name,
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'image_id', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'image_id', 'AttributeType': 'S'}
            ],
            ProvisionedThroughput={'ReadCapacityUnits': 5, 'WriteCapacityUnits': 5}
        )
        print(f"Table '{table_name}' created.")
    except Exception as e:
        print(f"Error creating table: {e}")

if __name__ == "__main__":
    # Replace with your bucket and table names
    create_bucket('your-s3-bucket', region='us-east-1')
    create_table('your-dynamodb-table')
