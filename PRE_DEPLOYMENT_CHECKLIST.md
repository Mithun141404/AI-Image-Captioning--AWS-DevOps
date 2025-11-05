# 🚀 Pre-Deployment Checklist

## Before Running `./scripts/deploy.sh`

Use this checklist to ensure you're ready for deployment.

---

## ✅ Prerequisites Check

### 1. Tools Installed
```bash
# Check all required tools
aws --version          # ✅ AWS CLI 2.0+
terraform --version    # ✅ Terraform 1.0+
kubectl version        # ✅ kubectl 1.28+
docker --version       # ✅ Docker 20.10+
ansible --version      # ✅ Ansible 2.9+
git --version          # ✅ Git 2.0+
```

- [ ] All tools installed
- [ ] All tools in PATH

---

### 2. AWS Account Setup

```bash
# Configure AWS credentials
aws configure
```

**Enter:**
- AWS Access Key ID: `YOUR_KEY_ID`
- AWS Secret Access Key: `YOUR_SECRET_KEY`
- Default region: `ap-south-1` (or your region)
- Default output format: `json`

**Verify:**
```bash
aws sts get-caller-identity
# Should show your AWS account info
```

- [ ] AWS credentials configured
- [ ] AWS account has necessary permissions:
  - [ ] VPC creation
  - [ ] EC2 instances
  - [ ] EKS cluster
  - [ ] S3 buckets
  - [ ] DynamoDB tables
  - [ ] ECR repositories
  - [ ] IAM roles

---

### 3. SSH Keys

```bash
# Check if SSH key exists
ls ~/.ssh/id_rsa.pub

# If not, create one
ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N ""
```

- [ ] SSH key pair exists at `~/.ssh/id_rsa` and `~/.ssh/id_rsa.pub`

---

### 4. Docker Running

```bash
# Check Docker service
docker ps

# If not running, start Docker Desktop (Windows/Mac) or:
# Linux:
sudo systemctl start docker
```

- [ ] Docker daemon is running
- [ ] Docker has at least 4GB RAM allocated (for ML model)

---

### 5. System Requirements

**Minimum:**
- RAM: 8GB (16GB recommended)
- Disk: 20GB free space
- Internet: Stable connection

**Check Disk Space:**
```bash
# Linux/Mac
df -h

# Windows (PowerShell)
Get-PSDrive
```

- [ ] Sufficient RAM available
- [ ] Sufficient disk space
- [ ] Stable internet connection

---

## ⚙️ Configuration Check

### 1. Review Terraform Variables

Edit `infra/terraform/variables.tf` if needed:

```hcl
variable "aws_region" {
  default = "ap-south-1"  # ← Change if needed
}

variable "project_name" {
  default = "ai-captioning"  # ← Change if needed
}

variable "s3_bucket_name" {
  default = "krisghhhh"  # ← MUST BE UNIQUE globally
}

variable "dynamodb_table_name" {
  default = "krissssghhhh"  # ← Change if needed
}
```

**Important**: S3 bucket names must be globally unique!

- [ ] Region is correct
- [ ] S3 bucket name is unique
- [ ] Project name is appropriate

---

### 2. Update Kubernetes Secrets

Edit `infra/k8s/backend.yaml` and update:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: backend-secret
stringData:
  SECRET_KEY: "your-new-secret-key-here"  # ← CHANGE THIS
  AWS_ACCESS_KEY_ID: "your-aws-key"       # ← UPDATE
  AWS_SECRET_ACCESS_KEY: "your-secret"    # ← UPDATE
```

**Generate new SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

- [ ] SECRET_KEY updated
- [ ] AWS credentials updated in K8s secrets

---

### 3. Check ConfigMaps

Verify `infra/k8s/backend.yaml` ConfigMap:

```yaml
data:
  S3_BUCKET: "your-bucket-name"      # ← Match Terraform
  DDB_TABLE: "your-dynamodb-table"   # ← Match Terraform
  AWS_REGION: "ap-south-1"           # ← Match Terraform
```

- [ ] ConfigMap values match Terraform variables

---

## 💰 Cost Estimate

**Estimated AWS Costs (per month):**

| Service | Configuration | Est. Cost |
|---------|--------------|-----------|
| EKS Cluster | 1 cluster | $73 |
| EC2 (EKS Nodes) | 2x t3.medium | $60 |
| EC2 (Jenkins) | 1x t3.medium | $30 |
| EC2 (Monitoring) | 1x t3.medium | $30 |
| NAT Gateway | 1 gateway | $32 |
| Load Balancer | 1 ALB | $16 |
| S3 | ~10GB | $1 |
| DynamoDB | Pay-per-request | $1-5 |
| ECR | ~5GB | $0.50 |
| Data Transfer | Varies | $5-20 |
| **Total** | | **~$250-270/month** |

**To reduce costs:**
- Use smaller instance types (t3.small)
- Reduce EKS node count (1 node minimum)
- Delete resources when not in use

- [ ] Budget approved
- [ ] Cost alerts configured (optional)

---

## 📋 Pre-Deployment Steps

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd ai-captioning-app_final-1
```

- [ ] Repository cloned
- [ ] In correct directory

---

### 2. Test Locally First (Optional but Recommended)

```bash
# Test with Docker Compose
docker-compose up -d

# Wait 2 minutes for ML service to download model

# Test endpoints
curl http://localhost:8000/health
curl http://localhost:8001/health
curl http://localhost:3000

# Check logs
docker-compose logs

# Stop when done
docker-compose down
```

- [ ] Local test successful (optional)

---

### 3. Make Deploy Script Executable

```bash
chmod +x scripts/deploy.sh
```

- [ ] Deploy script is executable

---

## 🎯 Final Checklist

Before running deployment:

- [ ] All tools installed and working
- [ ] AWS credentials configured
- [ ] SSH keys generated
- [ ] Docker running with sufficient resources
- [ ] Terraform variables reviewed and updated
- [ ] Kubernetes secrets updated
- [ ] S3 bucket name is unique
- [ ] Budget approved
- [ ] Backup plan in place (optional)
- [ ] Ready to wait 30-45 minutes for deployment

---

## 🚀 Ready to Deploy!

If all boxes are checked, run:

```bash
./scripts/deploy.sh
```

**What happens next:**
1. ⏱️ Infrastructure creation (15-20 min)
2. ⏱️ EKS cluster setup (10-15 min)
3. ⏱️ Docker builds and pushes (5-10 min)
4. ⏱️ Application deployment (5 min)
5. ⏱️ Verification (2-3 min)

**Total time**: 30-45 minutes

---

## 📱 Monitoring Deployment

### Watch Progress

**Terminal 1: Main deployment**
```bash
./scripts/deploy.sh
```

**Terminal 2: Watch Terraform**
```bash
cd infra/terraform
watch -n 5 terraform show
```

**Terminal 3: Watch Kubernetes**
```bash
# After EKS is created
aws eks update-kubeconfig --name ai-captioning-eks --region ap-south-1
watch -n 5 kubectl get all -n ai-captioning
```

---

## 🆘 If Something Goes Wrong

### Rollback Steps

1. **Terraform fails**
   ```bash
   cd infra/terraform
   terraform destroy -auto-approve
   # Fix the issue
   # Try again
   ```

2. **Kubernetes deployment fails**
   ```bash
   kubectl delete namespace ai-captioning
   # Fix manifests
   kubectl apply -f infra/k8s/
   ```

3. **Check logs**
   ```bash
   # Terraform logs in terminal
   # Kubernetes logs:
   kubectl logs -f deployment/backend -n ai-captioning
   ```

---

## 📞 Get Help

- **Deployment Guide**: See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- **Quick Commands**: See [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
- **Troubleshooting**: Check error messages and logs
- **AWS Errors**: Verify IAM permissions and quotas

---

## ✅ Post-Deployment Verification

After deployment completes:

```bash
# 1. Check Terraform
cd infra/terraform
terraform output

# 2. Check Kubernetes
kubectl get all -n ai-captioning
kubectl get nodes

# 3. Test endpoints
FRONTEND_URL=$(kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
curl $FRONTEND_URL

# 4. Access services
JENKINS_IP=$(terraform output -raw jenkins_public_ip)
MONITORING_IP=$(terraform output -raw monitoring_public_ip)

echo "Jenkins: http://$JENKINS_IP:8080"
echo "Grafana: http://$MONITORING_IP:3000"
echo "Prometheus: http://$MONITORING_IP:9090"
echo "Frontend: http://$FRONTEND_URL"
```

---

## 🎉 Success!

If all checks pass, your deployment is successful!

**Next steps:**
1. Configure Jenkins pipeline
2. Import Grafana dashboards
3. Test the application
4. Set up monitoring alerts
5. Document your specific configuration

---

**Good luck with your deployment! 🚀**

**Remember**: First deployment takes 30-45 minutes. Be patient!
