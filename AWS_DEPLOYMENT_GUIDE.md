# 🚀 AWS DEPLOYMENT - COMPLETE GUIDE

**Date:** October 23, 2025  
**Status:** Ready to Deploy to AWS  

---

## 📋 CURRENT STATUS

### ✅ What We Have:
- ✅ Docker installed (v28.3.2)
- ✅ kubectl installed (v1.32.2)
- ✅ 3 Dockerfiles ready
- ✅ Kubernetes manifests ready (5 files)
- ✅ Terraform infrastructure code ready
- ✅ Jenkins pipeline ready
- ✅ Ansible playbooks ready
- ✅ Application tested locally and working

### ⚠️ What We Need to Install:
- ❌ AWS CLI (Not installed)
- ❌ Terraform (Not installed)
- ⚠️ AWS Account credentials

---

## 🎯 DEPLOYMENT OVERVIEW

We will deploy:
```
AWS Cloud
├── VPC (Virtual Private Cloud)
├── EKS Cluster (Kubernetes)
│   ├── Backend Pods (auto-scaling 2-10)
│   ├── Frontend Pods (auto-scaling 2-5)
│   └── ML Service Pods (auto-scaling 1-5)
├── EC2 Instances
│   ├── Jenkins Server (CI/CD)
│   └── Monitoring Server (Prometheus + Grafana)
├── S3 Bucket (Image storage)
├── DynamoDB (Metadata storage)
└── ECR (Container registry)
```

**Estimated Time:** 30-45 minutes  
**Estimated Cost:** $250-270/month

---

## 📝 STEP-BY-STEP DEPLOYMENT PLAN

### **PHASE 1: Install Required Tools** ⏱️ 10 minutes

#### Step 1.1: Install AWS CLI
```powershell
# Download AWS CLI installer
Invoke-WebRequest -Uri "https://awscli.amazonaws.com/AWSCLIV2.msi" -OutFile "$env:TEMP\AWSCLIV2.msi"

# Install AWS CLI
Start-Process msiexec.exe -ArgumentList "/i $env:TEMP\AWSCLIV2.msi /quiet" -Wait

# Verify installation (restart PowerShell after install)
aws --version
```

#### Step 1.2: Install Terraform
```powershell
# Download Terraform
Invoke-WebRequest -Uri "https://releases.hashicorp.com/terraform/1.6.6/terraform_1.6.6_windows_amd64.zip" -OutFile "$env:TEMP\terraform.zip"

# Extract to C:\terraform
Expand-Archive -Path "$env:TEMP\terraform.zip" -DestinationPath "C:\terraform" -Force

# Add to PATH (run as Administrator)
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\terraform", [EnvironmentVariableTarget]::Machine)

# Verify installation (restart PowerShell after install)
terraform --version
```

#### Step 1.3: Verify Docker is Running
```powershell
docker ps
# Should show running containers or empty list (not an error)
```

---

### **PHASE 2: Configure AWS Account** ⏱️ 5 minutes

#### Step 2.1: Get AWS Credentials
You need:
- AWS Account (Free tier or paid)
- Access Key ID
- Secret Access Key
- Preferred Region (default: ap-south-1)

**How to get credentials:**
1. Log in to AWS Console: https://console.aws.amazon.com
2. Go to IAM → Users → Your User → Security Credentials
3. Click "Create Access Key"
4. Save the Access Key ID and Secret Access Key

#### Step 2.2: Configure AWS CLI
```powershell
aws configure
# Enter:
# AWS Access Key ID: YOUR_ACCESS_KEY
# AWS Secret Access Key: YOUR_SECRET_KEY
# Default region: ap-south-1
# Default output format: json
```

#### Step 2.3: Verify AWS Connection
```powershell
aws sts get-caller-identity
# Should show your AWS account details
```

---

### **PHASE 3: Update Configuration Files** ⏱️ 5 minutes

#### Step 3.1: Update Terraform Variables
Edit `infra/terraform/variables.tf`:

```hcl
# Change these values:
variable "s3_bucket_name" {
  default = "ai-captioning-YOUR-UNIQUE-NAME-12345"  # ← Must be globally unique!
}

variable "ssh_key_path" {
  default = "~/.ssh/id_rsa.pub"  # ← Your SSH public key path
}
```

#### Step 3.2: Generate SSH Key (if you don't have one)
```powershell
# Check if you have SSH key
Test-Path "$env:USERPROFILE\.ssh\id_rsa.pub"

# If FALSE, generate new key:
ssh-keygen -t rsa -b 4096 -f "$env:USERPROFILE\.ssh\id_rsa" -N '""'
```

#### Step 3.3: Update Kubernetes Secrets
Edit `infra/k8s/backend.yaml`:

Find this section and update with YOUR credentials:
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: backend-secret
  namespace: ai-captioning
type: Opaque
stringData:
  AWS_ACCESS_KEY_ID: "YOUR_AWS_ACCESS_KEY"        # ← Update this
  AWS_SECRET_ACCESS_KEY: "YOUR_AWS_SECRET_KEY"    # ← Update this
  SECRET_KEY: "YOUR_NEW_RANDOM_SECRET_KEY"        # ← Generate new one
```

**Generate new SECRET_KEY:**
```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
# Copy the output and paste in backend.yaml
```

---

### **PHASE 4: Deploy Infrastructure with Terraform** ⏱️ 15-20 minutes

#### Step 4.1: Initialize Terraform
```powershell
cd infra/terraform
terraform init
```

#### Step 4.2: Review Deployment Plan
```powershell
terraform plan
# Review what will be created:
# - VPC and networking
# - EKS cluster
# - EC2 instances
# - S3 bucket
# - DynamoDB table
# - ECR repositories
```

#### Step 4.3: Deploy Infrastructure
```powershell
terraform apply
# Type 'yes' when prompted
# Wait 15-20 minutes for AWS to create everything
```

#### Step 4.4: Save Outputs
```powershell
# After successful deployment, save these:
terraform output

# You'll get:
# - EKS cluster name
# - Jenkins IP
# - Monitoring server IP
# - ECR repository URLs
# - S3 bucket name
# - DynamoDB table name
```

---

### **PHASE 5: Configure kubectl for EKS** ⏱️ 2 minutes

#### Step 5.1: Update kubeconfig
```powershell
# Get cluster name from terraform output
$CLUSTER_NAME = terraform output -raw eks_cluster_name
$AWS_REGION = "ap-south-1"

# Configure kubectl
aws eks update-kubeconfig --region $AWS_REGION --name $CLUSTER_NAME
```

#### Step 5.2: Verify Cluster Access
```powershell
kubectl get nodes
# Should show EKS nodes (may take a few minutes to appear)
```

---

### **PHASE 6: Build and Push Docker Images** ⏱️ 10 minutes

#### Step 6.1: Login to ECR
```powershell
cd c:\ai-captioning-app_final-1

# Get ECR login
$AWS_REGION = "ap-south-1"
$AWS_ACCOUNT_ID = (aws sts get-caller-identity --query Account --output text)

aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
```

#### Step 6.2: Build and Push Backend
```powershell
# Get ECR URL from terraform output
$ECR_BACKEND = terraform output -raw ecr_backend_url

# Build
docker build -t ai-captioning-backend ./backend

# Tag
docker tag ai-captioning-backend:latest "$ECR_BACKEND:latest"
docker tag ai-captioning-backend:latest "$ECR_BACKEND:v1.0"

# Push
docker push "$ECR_BACKEND:latest"
docker push "$ECR_BACKEND:v1.0"
```

#### Step 6.3: Build and Push Frontend
```powershell
$ECR_FRONTEND = terraform output -raw ecr_frontend_url

docker build -t ai-captioning-frontend ./frontend
docker tag ai-captioning-frontend:latest "$ECR_FRONTEND:latest"
docker tag ai-captioning-frontend:latest "$ECR_FRONTEND:v1.0"
docker push "$ECR_FRONTEND:latest"
docker push "$ECR_FRONTEND:v1.0"
```

#### Step 6.4: Build and Push ML Service
```powershell
$ECR_ML = terraform output -raw ecr_ml_service_url

docker build -t ai-captioning-ml ./ml_service
docker tag ai-captioning-ml:latest "$ECR_ML:latest"
docker tag ai-captioning-ml:latest "$ECR_ML:v1.0"
docker push "$ECR_ML:latest"
docker push "$ECR_ML:v1.0"
```

---

### **PHASE 7: Deploy to Kubernetes** ⏱️ 5 minutes

#### Step 7.1: Update K8s Manifests with ECR URLs
```powershell
# Update backend.yaml
$ECR_BACKEND = terraform output -raw ecr_backend_url
(Get-Content infra/k8s/backend.yaml) -replace 'ACCOUNT_ID\.dkr\.ecr\.REGION\.amazonaws\.com/ai-captioning-backend', "$ECR_BACKEND" | Set-Content infra/k8s/backend.yaml

# Update frontend.yaml
$ECR_FRONTEND = terraform output -raw ecr_frontend_url
(Get-Content infra/k8s/frontend.yaml) -replace 'ACCOUNT_ID\.dkr\.ecr\.REGION\.amazonaws\.com/ai-captioning-frontend', "$ECR_FRONTEND" | Set-Content infra/k8s/frontend.yaml

# Update ml_service.yaml
$ECR_ML = terraform output -raw ecr_ml_service_url
(Get-Content infra/k8s/ml_service.yaml) -replace 'ACCOUNT_ID\.dkr\.ecr\.REGION\.amazonaws\.com/ai-captioning-ml', "$ECR_ML" | Set-Content infra/k8s/ml_service.yaml
```

#### Step 7.2: Deploy to Kubernetes
```powershell
cd c:\ai-captioning-app_final-1

# Deploy all manifests
kubectl apply -f infra/k8s/backend.yaml
kubectl apply -f infra/k8s/frontend.yaml
kubectl apply -f infra/k8s/ml_service.yaml
kubectl apply -f infra/k8s/ingress.yaml
kubectl apply -f infra/k8s/monitoring.yaml
```

#### Step 7.3: Verify Deployments
```powershell
# Check pods
kubectl get pods -n ai-captioning

# Check services
kubectl get svc -n ai-captioning

# Wait for all pods to be Running
kubectl wait --for=condition=Ready pod -l app=backend -n ai-captioning --timeout=300s
```

---

### **PHASE 8: Access Your Application** ⏱️ 2 minutes

#### Step 8.1: Get Frontend URL
```powershell
# Get LoadBalancer URL
kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# Wait a few minutes for DNS to propagate, then access:
# http://<LOAD-BALANCER-URL>
```

#### Step 8.2: Get Jenkins URL
```powershell
# From terraform output
terraform output jenkins_url
# Access Jenkins at this URL
```

#### Step 8.3: Get Grafana URL
```powershell
# From terraform output
terraform output grafana_url
# Access Grafana at this URL (admin/admin)
```

---

## 🔄 AUTOMATED DEPLOYMENT SCRIPT

I'll create an automated script that does all of this for you!

**Script:** `deploy-to-aws.ps1`

This script will:
1. ✅ Check prerequisites
2. ✅ Verify AWS credentials
3. ✅ Run Terraform
4. ✅ Configure kubectl
5. ✅ Build and push Docker images
6. ✅ Deploy to Kubernetes
7. ✅ Show access URLs

---

## ⚠️ IMPORTANT NOTES

### AWS Costs (Monthly):
- EKS Cluster: ~$73
- EC2 Nodes (2x t3.medium): ~$60
- Jenkins EC2: ~$30
- Monitoring EC2: ~$30
- NAT Gateway: ~$32
- Load Balancer: ~$16
- S3 + DynamoDB: ~$5-10
- **Total: ~$250-270/month**

### Free Tier:
If you have AWS Free Tier:
- EC2 t2.micro free for 12 months
- S3 first 5GB free
- DynamoDB first 25GB free
- **But EKS costs $73/month (no free tier)**

---

## 🆘 TROUBLESHOOTING

### AWS CLI Not Found
```powershell
# Restart PowerShell after installing AWS CLI
# Or add to PATH manually
```

### Terraform Not Found
```powershell
# Restart PowerShell after adding to PATH
# Or use full path: C:\terraform\terraform.exe
```

### Docker Not Running
```powershell
# Start Docker Desktop
# Wait for it to fully start
docker ps  # Should work
```

### AWS Permissions Error
You need these IAM permissions:
- VPC, EC2, EKS (full access)
- S3, DynamoDB (full access)
- ECR (full access)
- IAM (create roles)

---

## 📊 DEPLOYMENT CHECKLIST

Before starting, ensure:

- [ ] Docker Desktop is running
- [ ] AWS CLI installed
- [ ] Terraform installed
- [ ] kubectl installed (✅ Already done)
- [ ] AWS account with credentials
- [ ] SSH key generated
- [ ] S3 bucket name chosen (globally unique)
- [ ] Kubernetes secrets updated
- [ ] Budget approved (~$250/month)

---

## 🚀 NEXT STEPS

**Option 1: Manual Deployment (Follow phases above)**
- Complete control
- Learn each step
- Time: 45-60 minutes

**Option 2: Automated Deployment (Use script I'll create)**
- One command deployment
- Faster execution
- Time: 30-45 minutes

**Which option do you prefer?**

---

I'll now create the automated deployment script for you!
