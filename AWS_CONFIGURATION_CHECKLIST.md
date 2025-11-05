# AWS Configuration Checklist - Required Details

## 📋 What You Need to Fill In

### **Option 1: Quick Manual Setup (For Testing/Demo)**
Use existing AWS resources or defaults - **5 minutes**

### **Option 2: Terraform Setup (Recommended for Production)**
Auto-provision everything - **10-15 minutes**

---

## 🔑 **1. AWS Account Credentials** (Required for BOTH options)

You need an AWS account and access credentials:

### Get Your AWS Credentials:
1. **Create AWS Account** (if you don't have one)
   - Go to: https://aws.amazon.com/free/
   - Sign up for free tier (12 months free)

2. **Create IAM User with Programmatic Access**
   - AWS Console → IAM → Users → Add User
   - Username: `ai-captioning-app-user` (or any name)
   - Access type: ✅ **Programmatic access**
   - Permissions: Attach existing policies:
     - ✅ `AmazonS3FullAccess`
     - ✅ `AmazonDynamoDBFullAccess`

3. **Save Your Credentials** (you'll get these once):
   ```
   AWS_ACCESS_KEY_ID=AKIA********************
   AWS_SECRET_ACCESS_KEY=****************************************
   ```
   ⚠️ **Save these securely - you can't retrieve the secret key again!**

---

## 📝 **2. Configuration Values to Fill**

### A. **Terraform Variables** (`infra/terraform/main.tf`)

Current defaults you need to customize:

```hcl
variable "aws_region" {
  default = "us-east-1"              # ← Change if you want different region
}

variable "s3_bucket_name" {
  default = "your-s3-bucket"         # ← MUST BE GLOBALLY UNIQUE!
}

variable "dynamodb_table_name" {
  default = "your-dynamodb-table"    # ← Change to meaningful name
}
```

**What to fill:**

| Variable | Example Value | Rules |
|----------|--------------|-------|
| `aws_region` | `us-east-1` | Any AWS region (us-east-1, eu-west-1, etc.) |
| `s3_bucket_name` | `ai-caption-images-john-2025` | **Must be globally unique across ALL AWS users**. Use lowercase, numbers, hyphens only. Try: `ai-caption-[your-name]-[random-number]` |
| `dynamodb_table_name` | `ai-captions-metadata` | Any name (only needs to be unique in your account) |

**Example filled values:**
```hcl
variable "aws_region" {
  default = "us-east-1"
}

variable "s3_bucket_name" {
  default = "ai-caption-images-john-12345"  # Must be globally unique!
}

variable "dynamodb_table_name" {
  default = "ai-captions-metadata"
}
```

---

### B. **Docker Compose Environment Variables** (`docker-compose.yml`)

After Terraform creates resources, update these:

```yaml
services:
  backend:
    environment:
      - S3_BUCKET=your-s3-bucket                    # ← From Terraform output
      - DDB_TABLE=your-dynamodb-table               # ← From Terraform output
      - AWS_REGION=us-east-1                        # ← Same as Terraform
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}      # ← From IAM user creation
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}  # ← From IAM user creation
      - ML_SERVICE_URL=http://ml_service:8000/caption
      - SECRET_KEY=supersecretkey
```

**What to fill:**

| Environment Variable | Where to Get It | Example |
|---------------------|-----------------|---------|
| `S3_BUCKET` | Terraform output after `terraform apply` | `ai-caption-images-john-12345` |
| `DDB_TABLE` | Terraform output after `terraform apply` | `ai-captions-metadata` |
| `AWS_REGION` | Same region you used in Terraform | `us-east-1` |
| `AWS_ACCESS_KEY_ID` | IAM user credentials (step 1) | `AKIA******************` |
| `AWS_SECRET_ACCESS_KEY` | IAM user credentials (step 1) | `****************************************` |

---

## 🚀 **Complete Step-by-Step Implementation**

### **Prerequisites:**
- [ ] AWS Account created
- [ ] IAM user created with S3 + DynamoDB permissions
- [ ] AWS credentials saved (Access Key ID + Secret Access Key)
- [ ] Terraform installed: https://www.terraform.io/downloads
- [ ] AWS CLI installed: https://aws.amazon.com/cli/

---

### **Step 1: Configure AWS CLI** ⏱️ 2 minutes
```powershell
# Install AWS CLI (if not installed)
# Download: https://aws.amazon.com/cli/

# Configure with your credentials
aws configure

# You'll be prompted for:
# AWS Access Key ID: [paste your AKIA... key]
# AWS Secret Access Key: [paste your secret key]
# Default region: us-east-1
# Default output format: json
```

**Verify it works:**
```powershell
aws sts get-caller-identity
# Should show your AWS account info
```

---

### **Step 2: Customize Terraform Variables** ⏱️ 1 minute

Edit `infra/terraform/main.tf`:

```hcl
variable "aws_region" {
  default = "us-east-1"  # Your preferred region
}

variable "s3_bucket_name" {
  default = "ai-caption-YOUR-NAME-12345"  # ← Change this! Must be globally unique
}

variable "dynamodb_table_name" {
  default = "ai-captions-metadata"  # ← Optional: customize name
}
```

**Pro tip for unique S3 bucket name:**
```powershell
# Generate a random suffix
$suffix = Get-Random -Maximum 99999
Write-Host "ai-caption-images-$suffix"
# Example output: ai-caption-images-48273
```

---

### **Step 3: Run Terraform** ⏱️ 5 minutes

```powershell
# Navigate to terraform directory
cd C:\ai-captioning-app_final-1\infra\terraform

# Initialize Terraform (downloads AWS provider)
terraform init

# Preview what will be created
terraform plan
# You'll see:
# + aws_s3_bucket.images (will be created)
# + aws_dynamodb_table.captions (will be created)

# Create the resources
terraform apply
# Review the plan, type: yes

# 🎉 Wait for completion (30-60 seconds)
```

**Terraform outputs you'll get:**
```
Outputs:
s3_bucket_name = "ai-caption-images-48273"
dynamodb_table_name = "ai-captions-metadata"
```

**💾 SAVE THESE VALUES!** You need them for docker-compose.yml

---

### **Step 4: Update Docker Compose** ⏱️ 2 minutes

Edit `docker-compose.yml`:

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      # Replace with YOUR values from Terraform output
      - S3_BUCKET=ai-caption-images-48273           # ← From terraform output
      - DDB_TABLE=ai-captions-metadata              # ← From terraform output
      - AWS_REGION=us-east-1                        # ← Same as terraform
      
      # Replace with YOUR IAM credentials
      - AWS_ACCESS_KEY_ID=AKIA******************    # ← From IAM user
      - AWS_SECRET_ACCESS_KEY=************************  # ← From IAM user
      
      # Keep these as-is
      - ML_SERVICE_URL=http://ml_service:8000/caption
      - SECRET_KEY=supersecretkey
    depends_on:
      - ml_service
```

---

### **Step 5: Rebuild & Test** ⏱️ 3 minutes

```powershell
cd C:\ai-captioning-app_final-1

# Rebuild backend with new environment variables
docker-compose up -d --build backend

# Check logs - should see AWS initialization
docker-compose logs backend --tail 20

# Expected logs:
# ✅ S3 uploader initialized: bucket=ai-caption-images-48273, region=us-east-1
# ✅ DynamoDB client initialized: table=ai-captions-metadata, region=us-east-1
```

---

### **Step 6: Verify AWS Integration** ⏱️ 2 minutes

```powershell
# Test upload
curl.exe http://localhost:8000/caption/ --form "image=@test.jpg"

# Check backend logs
docker-compose logs backend --tail 10
# Should show:
# ✅ Image uploaded to S3: https://ai-caption-images-48273.s3.us-east-1.amazonaws.com/...
# ✅ Metadata saved to DynamoDB: image_id=...

# Verify in AWS Console or CLI
aws s3 ls s3://ai-caption-images-48273/images/
aws dynamodb scan --table-name ai-captions-metadata --limit 5
```

---

## 📸 **Screenshots for Portfolio**

After setup, take screenshots of:

1. **AWS Console → S3**
   - Show bucket with uploaded images
   - Show folder structure: `images/demo-user/[uuid]_filename.jpg`

2. **AWS Console → DynamoDB**
   - Show table with caption records
   - Show items with `user_id`, `image_id`, `caption`, `image_url`, `timestamp`

3. **Backend Logs**
   ```powershell
   docker-compose logs backend
   ```
   - Show AWS initialization messages
   - Show successful S3 upload and DynamoDB save

4. **Terraform Code**
   - `infra/terraform/main.tf` open in VS Code

5. **Docker Compose Config**
   - `docker-compose.yml` showing AWS environment variables

---

## 💰 **Cost Estimate (AWS Free Tier)**

For demo/portfolio project with light usage:

| Service | Free Tier | Typical Demo Usage | Cost |
|---------|-----------|-------------------|------|
| **S3** | 5GB storage, 20k GET, 2k PUT/month | ~50 images = 10MB | **$0** |
| **DynamoDB** | 25GB storage, 25 RCU/WCU | ~100 caption records | **$0** |
| **Total** | | | **$0** (stays in free tier) |

**After 12 months:** ~$0.50-$1.00/month for low usage

---

## 🧹 **Cleanup (Stop Charges)**

When done with demo/screenshots:

```powershell
cd C:\ai-captioning-app_final-1\infra\terraform

# Destroy all AWS resources
terraform destroy
# Type: yes

# This deletes:
# - S3 bucket (and all uploaded images)
# - DynamoDB table (and all caption data)
```

---

## ⚠️ **Common Issues & Solutions**

### Issue 1: S3 Bucket Name Already Exists
```
Error: bucket already exists
```
**Solution:** Change bucket name in `main.tf` to something more unique:
```hcl
variable "s3_bucket_name" {
  default = "ai-caption-images-YOURNAME-RANDOM12345"
}
```

### Issue 2: AWS Credentials Not Found
```
Error: No valid credential sources found
```
**Solution:** Run `aws configure` again and enter credentials

### Issue 3: Backend Still Using Memory Storage
```
⚠️  AWS services not configured - using in-memory storage
```
**Solution:** Check docker-compose.yml environment variables:
- `S3_BUCKET` must NOT be "your-s3-bucket"
- `DDB_TABLE` must NOT be "your-dynamodb-table"
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` must be set

### Issue 4: Terraform Not Found
```
terraform : The term 'terraform' is not recognized
```
**Solution:** Install Terraform:
```powershell
# Option 1: Chocolatey
choco install terraform

# Option 2: Manual
# Download from: https://www.terraform.io/downloads
# Extract to C:\terraform
# Add C:\terraform to PATH environment variable
```

---

## ✅ **Final Checklist**

Before you start, make sure you have:

- [ ] AWS Account created
- [ ] IAM user with S3 + DynamoDB permissions
- [ ] AWS Access Key ID saved
- [ ] AWS Secret Access Key saved
- [ ] Terraform installed
- [ ] AWS CLI installed and configured
- [ ] Unique S3 bucket name chosen
- [ ] `main.tf` customized with your bucket name
- [ ] Ready to run `terraform apply`
- [ ] Ready to update `docker-compose.yml` with outputs

**Total time: ~15-20 minutes for complete setup** ⏱️

---

## 🎯 **Quick Summary**

**3 things you MUST customize:**

1. **S3 Bucket Name** (in `main.tf`)
   - Must be globally unique
   - Example: `ai-caption-images-john-48273`

2. **AWS Credentials** (in `docker-compose.yml`)
   - `AWS_ACCESS_KEY_ID=AKIA...`
   - `AWS_SECRET_ACCESS_KEY=...`

3. **Terraform Outputs** (in `docker-compose.yml`)
   - `S3_BUCKET=<from terraform>`
   - `DDB_TABLE=<from terraform>`

**Everything else is already configured!** 🚀
