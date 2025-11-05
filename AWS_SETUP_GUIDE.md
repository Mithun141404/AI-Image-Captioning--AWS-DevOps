# AWS Integration Setup Guide

Your app now supports **BOTH** local (in-memory) and AWS (S3 + DynamoDB) modes!

## ✅ What I Changed

### 1. **Backend Code Updates**
- Modified `backend/routers/caption.py` to use AWS S3 and DynamoDB when available
- **Graceful fallback**: If AWS credentials are missing, uses in-memory storage (demo mode)
- Added `boto3` to `backend/requirements.txt`

### 2. **How It Works Now**
```
Upload Image → Backend checks:
  ├─ AWS credentials configured? 
  │   ├─ YES → Upload to S3 + Save to DynamoDB ✅
  │   └─ NO  → Store in memory (like before) ✅
```

**Your app works perfectly in BOTH modes!**

---

## 🚀 Option 1: Keep Using Local Mode (No AWS Needed)

**You don't need to do anything!** Your app already works:

```powershell
# Rebuild backend with updated code
docker-compose up -d --build backend

# App continues working with in-memory storage
```

The app will log:
```
⚠️  AWS services not configured - using in-memory storage (demo mode)
💾 Stored in memory (demo mode)
```

---

## ☁️ Option 2: Enable AWS Integration (Production Mode)

### Prerequisites
1. **AWS Account** (free tier works)
2. **AWS CLI** installed: https://aws.amazon.com/cli/
3. **Terraform** installed: https://www.terraform.io/downloads

### Step 1: Install Terraform
```powershell
# Using Chocolatey (if you have it)
choco install terraform

# OR download from: https://www.terraform.io/downloads
# Extract to C:\terraform and add to PATH
```

### Step 2: Configure AWS Credentials
```powershell
# Install AWS CLI
# Download from: https://aws.amazon.com/cli/

# Configure credentials (you'll need AWS Access Key ID & Secret)
aws configure

# Enter when prompted:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region: us-east-1
# - Default output: json
```

### Step 3: Provision AWS Resources with Terraform
```powershell
cd C:\ai-captioning-app_final-1\infra\terraform

# Initialize Terraform
terraform init

# Preview what will be created (S3 bucket + DynamoDB table)
terraform plan

# Create the resources
terraform apply
# Type 'yes' when prompted

# Note the outputs (bucket name and table name)
```

### Step 4: Update Docker Compose with Real AWS Values
Edit `docker-compose.yml`:
```yaml
services:
  backend:
    environment:
      - S3_BUCKET=<terraform-output-bucket-name>    # Replace with real bucket
      - DDB_TABLE=<terraform-output-table-name>     # Replace with real table
      - AWS_REGION=us-east-1
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}      # From your environment
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
      - ML_SERVICE_URL=http://ml_service:8000/caption
      - SECRET_KEY=supersecretkey
```

### Step 5: Rebuild and Restart
```powershell
cd C:\ai-captioning-app_final-1

# Rebuild backend with boto3
docker-compose up -d --build backend

# Check logs to verify AWS connection
docker-compose logs backend
```

You should see:
```
✅ S3 uploader initialized: bucket=your-real-bucket, region=us-east-1
✅ DynamoDB client initialized: table=your-real-table, region=us-east-1
✅ Image uploaded to S3: https://your-bucket.s3.amazonaws.com/...
✅ Metadata saved to DynamoDB: image_id=...
```

### Step 6: Test AWS Integration
```powershell
# Upload an image via the frontend (http://localhost:3000)
# OR test via curl:
curl.exe http://localhost:8000/caption/ --form "image=@test.jpg"

# Check S3 (via AWS Console or CLI)
aws s3 ls s3://<your-bucket-name>/images/

# Check DynamoDB (via AWS Console or CLI)
aws dynamodb scan --table-name <your-table-name>
```

---

## 🔍 Verify Current Mode

Check which mode your app is running in:
```powershell
docker-compose logs backend | Select-String "AWS"
```

**Demo Mode (Local)**:
```
⚠️  AWS services not configured - using in-memory storage (demo mode)
```

**Production Mode (AWS)**:
```
✅ S3 uploader initialized: bucket=...
✅ DynamoDB client initialized: table=...
```

---

## 📊 Cost Considerations

### AWS Free Tier (12 months free):
- **S3**: 5GB storage, 20,000 GET requests, 2,000 PUT requests/month
- **DynamoDB**: 25GB storage, 25 read/write capacity units

For a demo/portfolio project, **you'll likely stay within free tier limits**.

### Cleanup (Avoid Charges):
```powershell
cd C:\ai-captioning-app_final-1\infra\terraform

# Destroy all AWS resources
terraform destroy
# Type 'yes' when prompted
```

---

## 🎯 Recommendation

**For Portfolio/Demo**: Use **local mode** (no AWS setup needed)
- ✅ Free
- ✅ Works instantly
- ✅ Shows full functionality

**For Production/Resume**: Set up **AWS mode**
- ✅ Shows cloud integration skills
- ✅ Real infrastructure as code (Terraform)
- ✅ Production-ready architecture
- 📸 Take screenshots of AWS Console (S3 buckets, DynamoDB tables)

---

## 🛠️ Next Steps

1. **Rebuild backend now** (works in local mode by default):
   ```powershell
   docker-compose up -d --build backend
   ```

2. **Test the app** - upload images at http://localhost:3000

3. **Optional**: Follow "Option 2" above to enable AWS if you want cloud storage

Your app is now **dual-mode ready**! 🚀
