"""
AWS Resource Checker - Check existing resources and provide manual setup instructions
"""
import boto3
import sys

AWS_REGION = "ap-south-1"
S3_BUCKET = "krisghhhh"
DDB_TABLE = "krissssghhhh"
AWS_ACCESS_KEY = "AKIAZQJEGXA5RR3PSXKV"
AWS_SECRET_KEY = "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"

def check_s3_bucket():
    """Check if S3 bucket exists"""
    try:
        s3 = boto3.client(
            's3',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        s3.head_bucket(Bucket=S3_BUCKET)
        print(f"✅ S3 Bucket '{S3_BUCKET}' EXISTS and is accessible!")
        return True
    except Exception as e:
        print(f"❌ S3 Bucket '{S3_BUCKET}' NOT FOUND")
        print(f"   Error: {e}")
        return False

def check_dynamodb_table():
    """Check if DynamoDB table exists"""
    try:
        dynamodb = boto3.client(
            'dynamodb',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        response = dynamodb.describe_table(TableName=DDB_TABLE)
        status = response['Table']['TableStatus']
        print(f"✅ DynamoDB Table '{DDB_TABLE}' EXISTS (Status: {status})")
        return True
    except Exception as e:
        print(f"❌ DynamoDB Table '{DDB_TABLE}' NOT FOUND")
        print(f"   Error: {e}")
        return False

def get_user_info():
    """Get current AWS user information"""
    try:
        sts = boto3.client(
            'sts',
            region_name=AWS_REGION,
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY
        )
        identity = sts.get_caller_identity()
        print(f"📋 AWS User: {identity['Arn']}")
        print(f"📋 Account ID: {identity['Account']}")
        return True
    except Exception as e:
        print(f"❌ Cannot get AWS user info: {e}")
        return False

if __name__ == "__main__":
    print("=" * 70)
    print("AWS Resource Checker")
    print("=" * 70)
    
    # Get user info
    print("\n🔍 Checking AWS Credentials...")
    get_user_info()
    
    # Check resources
    print("\n🔍 Checking AWS Resources...")
    s3_exists = check_s3_bucket()
    ddb_exists = check_dynamodb_table()
    
    if s3_exists and ddb_exists:
        print("\n" + "=" * 70)
        print("🎉 GREAT NEWS! All AWS resources already exist!")
        print("=" * 70)
        print("\n✅ Your project is READY to use AWS!")
        print("\n🚀 Next steps:")
        print("   1. Rebuild backend: docker-compose up -d --build backend")
        print("   2. Check logs: docker-compose logs backend")
        print("   3. Upload an image at http://localhost:3000")
        print("\n✅ Images will be stored in S3 and metadata in DynamoDB!")
        sys.exit(0)
    else:
        print("\n" + "=" * 70)
        print("⚠️  AWS Resources Need to Be Created Manually")
        print("=" * 70)
        print("\n❌ Your IAM user 'devops_proj' doesn't have permissions to create resources.")
        print("\n📝 MANUAL SETUP INSTRUCTIONS:")
        print("\n1. Go to AWS Console: https://console.aws.amazon.com/")
        print("   (Login with account: 653447837755)")
        
        if not s3_exists:
            print("\n2. Create S3 Bucket:")
            print("   a) Go to: https://s3.console.aws.amazon.com/s3/")
            print(f"   b) Click 'Create bucket'")
            print(f"   c) Bucket name: {S3_BUCKET}")
            print(f"   d) Region: {AWS_REGION}")
            print(f"   e) Keep all defaults → Click 'Create bucket'")
        
        if not ddb_exists:
            print("\n3. Create DynamoDB Table:")
            print("   a) Go to: https://console.aws.amazon.com/dynamodbv2/")
            print(f"   b) Click 'Create table'")
            print(f"   c) Table name: {DDB_TABLE}")
            print(f"   d) Partition key: user_id (String)")
            print(f"   e) Sort key: image_id (String)")
            print(f"   f) Table settings: On-demand")
            print(f"   g) Click 'Create table'")
        
        print("\n4. After creating resources, run this script again to verify")
        print("   python setup_aws.py")
        
        print("\n5. Then rebuild backend:")
        print("   docker-compose up -d --build backend")
        
        print("\n" + "=" * 70)
        sys.exit(1)
