# 🚀 AWS DEPLOYMENT - QUICK START

**Current Status:** Ready to deploy to AWS  
**Estimated Time:** 30-45 minutes  
**Estimated Cost:** $250-270/month  

---

## ⚡ FASTEST PATH TO AWS DEPLOYMENT

### **Step 1: Install Required Tools** (5 minutes)

Run as Administrator:
```powershell
cd c:\ai-captioning-app_final-1
.\install-tools.ps1
```

This installs:
- ✅ AWS CLI
- ✅ Terraform

Then **RESTART PowerShell**

---

### **Step 2: Configure AWS** (3 minutes)

```powershell
aws configure
```

Enter:
- **AWS Access Key ID:** (from AWS Console → IAM → Your User → Security Credentials)
- **AWS Secret Access Key:** (from AWS Console)
- **Default region:** `ap-south-1`
- **Default output format:** `json`

Verify:
```powershell
aws sts get-caller-identity
```

---

### **Step 3: Update Configuration** (2 minutes)

#### 3.1: Generate SSH Key
```powershell
ssh-keygen -t rsa -b 4096 -f "$env:USERPROFILE\.ssh\id_rsa" -N '""'
```

#### 3.2: Generate SECRET_KEY
```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```
Copy the output (you'll use it in next step)

#### 3.3: Edit Files

**File 1:** `infra/terraform/variables.tf`
- Change `s3_bucket_name` to something unique like: `ai-captioning-yourname-12345`

**File 2:** `infra/k8s/backend.yaml`
Find the `Secret` section and update:
```yaml
stringData:
  AWS_ACCESS_KEY_ID: "YOUR_AWS_ACCESS_KEY_HERE"
  AWS_SECRET_ACCESS_KEY: "YOUR_AWS_SECRET_KEY_HERE"
  SECRET_KEY: "PASTE_THE_SECRET_KEY_YOU_GENERATED"
```

---

### **Step 4: Deploy Everything!** (30-40 minutes)

**ONE COMMAND DEPLOYMENT:**
```powershell
cd c:\ai-captioning-app_final-1
.\deploy-to-aws.ps1
```

This script will:
1. ✅ Check all prerequisites
2. ✅ Deploy AWS infrastructure (VPC, EKS, EC2, S3, DynamoDB, ECR)
3. ✅ Configure kubectl for EKS
4. ✅ Build Docker images
5. ✅ Push images to ECR
6. ✅ Deploy to Kubernetes
7. ✅ Show you all access URLs

**Just sit back and watch! ☕**

---

## 📊 WHAT GETS DEPLOYED

```
AWS Cloud (Region: ap-south-1)
│
├── VPC (10.0.0.0/16)
│   ├── Public Subnets (2)
│   └── Private Subnets (2)
│
├── EKS Cluster
│   ├── Backend Pods (2-10, auto-scaling)
│   ├── Frontend Pods (2-5, auto-scaling)
│   └── ML Service Pods (1-5, auto-scaling)
│
├── EC2 Instances
│   ├── Jenkins (CI/CD) - t3.medium
│   └── Monitoring (Grafana + Prometheus) - t3.medium
│
├── Storage
│   ├── S3 Bucket (images)
│   └── DynamoDB Table (metadata)
│
└── Container Registry
    └── ECR (3 repositories)
```

---

## 🌐 ACCESS YOUR APPLICATION

After deployment completes, you'll get:

### **Application:**
- **Frontend:** `http://<LOAD-BALANCER-URL>` (shown in script output)

### **DevOps Tools:**
- **Jenkins:** `http://<JENKINS-IP>:8080`
- **Grafana:** `http://<MONITORING-IP>:3000` (admin/admin)
- **Prometheus:** `http://<MONITORING-IP>:9090`

---

## 💰 COST BREAKDOWN

| Service | Monthly Cost |
|---------|-------------|
| EKS Cluster | $73 |
| EC2 Nodes (2x t3.medium) | $60 |
| Jenkins EC2 (t3.medium) | $30 |
| Monitoring EC2 (t3.medium) | $30 |
| NAT Gateway | $32 |
| Application Load Balancer | $16 |
| S3 + DynamoDB + ECR | $5-10 |
| **TOTAL** | **~$250/month** |

---

## 🛑 TO DESTROY EVERYTHING

When you're done testing or want to stop paying:

```powershell
cd infra/terraform
terraform destroy
# Type 'yes' to confirm
```

**WARNING:** This deletes everything! Your data will be lost.

---

## ✅ PRE-DEPLOYMENT CHECKLIST

Before running `deploy-to-aws.ps1`:

- [ ] AWS CLI installed ✅
- [ ] Terraform installed ✅
- [ ] Docker Desktop running ✅
- [ ] kubectl installed ✅
- [ ] AWS credentials configured (`aws sts get-caller-identity` works)
- [ ] SSH key generated (`~/.ssh/id_rsa.pub` exists)
- [ ] Updated `infra/terraform/variables.tf` (unique S3 bucket name)
- [ ] Updated `infra/k8s/backend.yaml` (AWS credentials + SECRET_KEY)
- [ ] Budget approved (~$250/month)
- [ ] Read and understood AWS costs

---

## 🆘 TROUBLESHOOTING

### "AWS CLI not found"
- Restart PowerShell after running `install-tools.ps1`
- Or install manually: https://aws.amazon.com/cli/

### "Terraform not found"
- Restart PowerShell
- Or check: `C:\terraform\terraform.exe` exists
- Add `C:\terraform` to PATH manually

### "Docker not running"
- Start Docker Desktop
- Wait for it to fully start
- Run: `docker ps` (should work)

### "AWS credentials not configured"
- Run: `aws configure`
- Enter your Access Key ID and Secret Access Key
- Get keys from: AWS Console → IAM → Users → Your User → Security Credentials

### "Permission denied" errors
- Your AWS IAM user needs permissions for:
  - VPC, EC2, EKS (full access)
  - S3, DynamoDB (full access)
  - ECR (full access)
  - IAM (create roles)

### "S3 bucket already exists"
- S3 bucket names are globally unique
- Change the name in `infra/terraform/variables.tf`
- Use something like: `ai-captioning-yourname-12345`

---

## 📚 DETAILED DOCUMENTATION

- **AWS_DEPLOYMENT_GUIDE.md** - Complete step-by-step guide
- **DEPLOYMENT_GUIDE.md** - General deployment guide
- **START_HERE.md** - Project overview
- **QUICK_REFERENCE.md** - Command reference

---

## 🎯 DEPLOYMENT PHASES

The `deploy-to-aws.ps1` script runs these phases:

1. **Check Prerequisites** - Verify tools installed
2. **Verify AWS** - Check credentials and connection
3. **Configuration Check** - Confirm you're ready
4. **Deploy Infrastructure** - Terraform creates AWS resources (15-20 min)
5. **Configure kubectl** - Connect to EKS cluster
6. **Build Images** - Docker build for 3 services (5-10 min)
7. **Push to ECR** - Upload images to AWS
8. **Update Manifests** - Set correct image URLs
9. **Deploy to Kubernetes** - Apply all manifests (2-5 min)
10. **Get Access URLs** - Show you where to access everything

**Total Time:** 30-45 minutes

---

## ✨ AFTER DEPLOYMENT

### Verify Everything Works:

```powershell
# Check Kubernetes pods
kubectl get pods -n ai-captioning

# Check services
kubectl get svc -n ai-captioning

# Check deployments
kubectl get deployments -n ai-captioning

# Get frontend URL
kubectl get svc frontend -n ai-captioning
```

### Test Your Application:

1. Open the frontend URL in browser
2. Upload an image
3. Get AI-generated caption
4. Try the quiz feature
5. Listen to audio

### Configure Monitoring:

1. Access Grafana: `http://<MONITORING-IP>:3000`
2. Login: admin/admin
3. Add Prometheus data source: `http://localhost:9090`
4. Import dashboards:
   - Kubernetes Cluster: ID 3119
   - FastAPI: ID 16110
   - Node Exporter: ID 1860

---

## 🎉 YOU'RE READY!

**Current System Status:**
- ✅ Application running locally (3 services)
- ✅ All DevOps code ready (Docker, K8s, Terraform, Jenkins, Ansible)
- ✅ Documentation complete
- 📋 Ready to deploy to AWS

**To Deploy:**
1. Run `.\install-tools.ps1` (if needed)
2. Restart PowerShell
3. Configure AWS credentials
4. Update config files
5. Run `.\deploy-to-aws.ps1`
6. Wait 30-45 minutes
7. Access your cloud application! 🚀

---

**Let's deploy to AWS! 🎊**
