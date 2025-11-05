# AWS Deployment Status

## ✅ Completed Tasks

1. **AWS CLI Installed** - Version 2
2. **Terraform Installed** - Version 1.6.6 at C:\terraform
3. **Configuration Files Updated**
   - `variables.tf` - Updated with bucket "krisghhhh" and table "krissssghhhh"
   - `main.tf` - Modified to use existing S3/DynamoDB resources
   - `backend.yaml` - Updated with AWS credentials and resource names
   - `outputs.tf` - Fixed to output existing resource ARNs

4. **Terraform Initialized** - Successfully ran `terraform init`
5. **AWS Credentials** - Access Key and Secret Key configured

## ⚠️ CRITICAL: IAM Permissions Required

Your IAM user **`devops_proj`** (arn:aws:iam::653447837755:user/devops_proj) needs permissions!

### Current Errors:
```
❌ AccessDenied: s3:ListAllMyBuckets
❌ AccessDenied: dynamodb:DescribeTable
❌ UnauthorizedOperation: ec2:DescribeAvailabilityZones
❌ UnauthorizedOperation: ec2:DescribeImages
```

### Required AWS Actions:

**Go to AWS Console → IAM → Users → devops_proj → Add permissions**

Add these managed policies:
- ✅ **AmazonEC2FullAccess**
- ✅ **AmazonEKSClusterPolicy**
- ✅ **AmazonEKSServicePolicy**
- ✅ **AmazonS3FullAccess**
- ✅ **AmazonDynamoDBFullAccess**
- ✅ **AmazonEC2ContainerRegistryFullAccess**
- ✅ **IAMFullAccess** (to create roles for EKS)

## 📝 What Terraform Will Create

Once permissions are fixed, running `terraform apply` will create:

### Network Infrastructure
- 1x VPC (10.0.0.0/16)
- 2x Public Subnets
- 2x Private Subnets
- 1x Internet Gateway
- 1x NAT Gateway
- 2x Route Tables

### Security
- 3x Security Groups (Jenkins, Monitoring, EKS)
- 1x SSH Key Pair
- 4x IAM Roles (EKS cluster, EKS nodes + attachments)

### Compute
- **EKS Cluster** (Kubernetes 1.28)
  - Node Group with 2-5 t3.medium instances
- **Jenkins EC2** (t3.medium) - CI/CD Server
  - Port 22 (SSH), Port 8080 (Jenkins UI)
- **Monitoring EC2** (t3.large) - Grafana + Prometheus
  - Port 22 (SSH), Port 3000 (Grafana), Port 9090 (Prometheus)

### Container Registry
- 3x ECR Repositories
  - ai-captioning-backend
  - ai-captioning-frontend
  - ai-captioning-ml-service

### Storage (Existing - Not Creating)
- S3 Bucket: **krisghhhh** (already exists)
- DynamoDB Table: **krissssghhhh** (already exists)

## 💰 Estimated Monthly Cost

- EKS Cluster: ~$72/month
- EKS Nodes (2x t3.medium): ~$60/month
- Jenkins EC2 (t3.medium): ~$30/month
- Monitoring EC2 (t3.large): ~$60/month
- NAT Gateway: ~$32/month
- **Total: ~$254/month**

## 🚀 Next Steps

### 1. Fix IAM Permissions (5 minutes)
```
1. Login: https://console.aws.amazon.com/
2. Navigate: IAM → Users → devops_proj
3. Click: Add permissions → Attach policies
4. Select all 7 policies listed above
5. Click: Add permissions
```

### 2. Run Terraform Deployment (15-20 minutes)
```powershell
cd c:\ai-captioning-app_final-1\infra\terraform
$env:Path += ";C:\terraform"
$env:AWS_ACCESS_KEY_ID="AKIAZQJEGXA5RR3PSXKV"
$env:AWS_SECRET_ACCESS_KEY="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"
$env:AWS_DEFAULT_REGION="ap-south-1"

# Plan
terraform plan -out=tfplan

# Apply (creates infrastructure)
terraform apply tfplan
```

### 3. Configure kubectl (2 minutes)
```powershell
aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks
kubectl get nodes
```

### 4. Build and Push Docker Images (10 minutes)
```powershell
# Get ECR login
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 653447837755.dkr.ecr.ap-south-1.amazonaws.com

# Build images
cd c:\ai-captioning-app_final-1
docker build -t ai-captioning-backend ./backend
docker build -t ai-captioning-frontend ./frontend
docker build -t ai-captioning-ml-service ./ml_service

# Tag for ECR
docker tag ai-captioning-backend:latest 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest
docker tag ai-captioning-frontend:latest 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest
docker tag ai-captioning-ml-service:latest 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest

# Push to ECR
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest
```

### 5. Update K8s Manifests with ECR URLs (2 minutes)
Update image URLs in:
- `infra/k8s/backend.yaml`
- `infra/k8s/frontend.yaml`
- `infra/k8s/ml_service.yaml`

### 6. Deploy to Kubernetes (5 minutes)
```powershell
cd c:\ai-captioning-app_final-1\infra\k8s
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
kubectl apply -f ml_service.yaml
kubectl apply -f monitoring.yaml

# Wait for pods to be ready
kubectl get pods --watch

# Get LoadBalancer URL
kubectl get svc
```

### 7. Access Services
- **Frontend**: http://<LoadBalancer-URL>
- **Jenkins**: http://<Jenkins-EC2-IP>:8080
- **Grafana**: http://<Monitoring-EC2-IP>:3000
- **Prometheus**: http://<Monitoring-EC2-IP>:9090

## 📊 Monitoring

After deployment:
1. Configure Grafana dashboards
2. Set up alerts in Prometheus
3. Monitor application metrics at :8000/metrics, :3000/metrics, :8001/metrics

## 🔐 Security Notes

- SSH keys are in `~/.ssh/id_rsa`
- AWS credentials are in environment variables
- Secret key for JWT: `TnF3jHktOh0gwJL7HMq-8jHdvitKettwDPrFLK9apFU`
- All secrets are in Kubernetes Secret objects (base64 encoded)

## ⚠️ Important

Your AWS credentials are currently saved in:
- `deploy-terraform.ps1`
- `infra/k8s/backend.yaml`

**Do NOT commit these files to Git without encrypting secrets!**
