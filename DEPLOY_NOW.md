# Complete AWS Deployment Steps

## Step 1: Tool Installation (Running...)
✅ AWS CLI - Installing now
✅ Terraform - Will install next
- After installation completes, RESTART PowerShell

## Step 2: AWS Configuration
Run these commands in NEW PowerShell window:

```powershell
# Configure AWS credentials
aws configure

# You'll be asked for:
# - AWS Access Key ID: [Get from AWS Console]
# - AWS Secret Access Key: [Get from AWS Console]
# - Default region: ap-south-1
# - Default output format: json

# Verify configuration
aws sts get-caller-identity
```

## Step 3: Generate SSH Key
```powershell
ssh-keygen -t rsa -b 4096 -f "$env:USERPROFILE\.ssh\id_rsa" -N '""'
```

## Step 4: Generate SECRET_KEY
```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```
Copy the output!

## Step 5: Update Configuration Files

### File 1: infra/terraform/variables.tf
Find this line and change the S3 bucket name to something UNIQUE:
```hcl
variable "s3_bucket_name" {
  default = "ai-captioning-YOUR-NAME-12345"  # ← Change this!
}
```

### File 2: infra/k8s/backend.yaml
Find the Secret section (around line 15-25) and update:
```yaml
stringData:
  AWS_ACCESS_KEY_ID: "YOUR_AWS_ACCESS_KEY"        # ← Your key
  AWS_SECRET_ACCESS_KEY: "YOUR_AWS_SECRET_KEY"    # ← Your secret
  SECRET_KEY: "PASTE_SECRET_KEY_FROM_STEP_4"      # ← Paste here
```

## Step 6: Deploy to AWS!
```powershell
cd c:\ai-captioning-app_final-1
.\deploy-to-aws.ps1
```

This will take 30-45 minutes and deploy EVERYTHING automatically!

## What Gets Deployed:
- VPC with networking
- EKS Kubernetes cluster  
- 3 application services (auto-scaling)
- Jenkins CI/CD server
- Grafana monitoring server
- S3 bucket
- DynamoDB table
- ECR container registry

## Estimated Cost: $250-270/month

## After Deployment:
You'll get URLs for:
- Frontend application
- Jenkins (CI/CD)
- Grafana (monitoring)
- Prometheus (metrics)

---

**CURRENT STATUS: Installing AWS CLI and Terraform...**
**NEXT: Restart PowerShell and continue with Step 2**
