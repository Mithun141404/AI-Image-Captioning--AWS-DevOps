"""
AWS Resource Setup Script
Creates S3 bucket and DynamoDB table for the AI Captioning App
"""
import boto3
import sys

# AWS Configuration
AWS_REGION = "us-east-1"
S3_BUCKET = "krisghhhh"
DDB_TABLE = "krissssghhhh"
AWS_ACCESS_KEY = "AKIAZQJEGXA5RR3PSXKV"
AWS_SECRET_KEY = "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"

def create_s3_bucket():
    """Create S3 bucket for image storage"""
    try:
        s3 = boto3.client(
            's3',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        
        print(f"Creating S3 bucket: {S3_BUCKET}")
        s3.create_bucket(Bucket=S3_BUCKET)
        print(f"✅ S3 bucket '{S3_BUCKET}' created successfully!")
        return True
    except s3.exceptions.BucketAlreadyOwnedByYou:
        print(f"✅ S3 bucket '{S3_BUCKET}' already exists (owned by you)")
        return True
    except Exception as e:
        print(f"❌ Error creating S3 bucket: {e}")
        return False

def create_dynamodb_table():
    """Create DynamoDB table for caption metadata"""
    try:
        dynamodb = boto3.client(
            'dynamodb',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        
        print(f"\nCreating DynamoDB table: {DDB_TABLE}")
        dynamodb.create_table(
            TableName=DDB_TABLE,
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'image_id', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'image_id', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        print("⏳ Waiting for table to be created...")
        waiter = dynamodb.get_waiter('table_exists')
        waiter.wait(TableName=DDB_TABLE)
        print(f"✅ DynamoDB table '{DDB_TABLE}' created successfully!")
        return True
    except dynamodb.exceptions.ResourceInUseException:
        print(f"✅ DynamoDB table '{DDB_TABLE}' already exists")
        return True
    except Exception as e:
        print(f"❌ Error creating DynamoDB table: {e}")
        return False

def verify_resources():
    """Verify AWS resources are accessible"""
    try:
        print("\n🔍 Verifying AWS resources...")
        
        # Verify S3
        s3 = boto3.client(
            's3',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        s3.head_bucket(Bucket=S3_BUCKET)
        print(f"✅ S3 bucket '{S3_BUCKET}' is accessible")
        
        # Verify DynamoDB
        dynamodb = boto3.client(
            'dynamodb',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        response = dynamodb.describe_table(TableName=DDB_TABLE)
        status = response['Table']['TableStatus']
        print(f"✅ DynamoDB table '{DDB_TABLE}' is {status}")
        
        return True
    except Exception as e:
        print(f"❌ Error verifying resources: {e}")
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("AWS Resource Setup for AI Captioning App")
    print("=" * 60)
    
    # Create resources
    s3_success = create_s3_bucket()
    ddb_success = create_dynamodb_table()
    
    if s3_success and ddb_success:
        verify_success = verify_resources()
        
        if verify_success:
            print("\n" + "=" * 60)
            print("🎉 SUCCESS! AWS resources are ready!")
            print("=" * 60)
            print("\n📋 Configuration Summary:")
            print(f"   Region: {AWS_REGION}")
            print(f"   S3 Bucket: {S3_BUCKET}")
            print(f"   DynamoDB Table: {DDB_TABLE}")
            print("\n✅ Your docker-compose.yml is already configured!")
            print("\n🚀 Next step: Rebuild backend container")
            print("   Run: docker-compose up -d --build backend")
            sys.exit(0)
        else:
            sys.exit(1)
    else:
        print("\n❌ Failed to create AWS resources")
        sys.exit(1)
