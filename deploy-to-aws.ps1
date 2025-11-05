# AWS Deployment Automation Script
# This script deploys the AI Captioning App to AWS

param(
    [string]$SkipToolCheck = "false"
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   AI CAPTIONING APP - AWS DEPLOYMENT   ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Function to check if command exists
function Test-Command {
    param($Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# PHASE 1: Check Prerequisites
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 1: Checking Prerequisites" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

$allGood = $true

# Check Docker
if (Test-Command "docker") {
    Write-Host "✅ Docker installed" -ForegroundColor Green
    try {
        docker ps | Out-Null
        Write-Host "✅ Docker is running" -ForegroundColor Green
    } catch {
        Write-Host "❌ Docker is not running. Please start Docker Desktop." -ForegroundColor Red
        $allGood = $false
    }
} else {
    Write-Host "❌ Docker not found" -ForegroundColor Red
    $allGood = $false
}

# Check kubectl
if (Test-Command "kubectl") {
    $kubectlVersion = kubectl version --client --short 2>$null
    Write-Host "✅ kubectl installed: $kubectlVersion" -ForegroundColor Green
} else {
    Write-Host "❌ kubectl not found" -ForegroundColor Red
    $allGood = $false
}

# Check AWS CLI
if (Test-Command "aws") {
    $awsVersion = aws --version 2>&1
    Write-Host "✅ AWS CLI installed: $awsVersion" -ForegroundColor Green
} else {
    Write-Host "❌ AWS CLI not installed" -ForegroundColor Red
    Write-Host "`n📥 Install AWS CLI:" -ForegroundColor Yellow
    Write-Host "   Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile `$env:TEMP\AWSCLIV2.msi" -ForegroundColor Gray
    Write-Host "   Start-Process msiexec.exe -ArgumentList '/i `$env:TEMP\AWSCLIV2.msi /quiet' -Wait`n" -ForegroundColor Gray
    $allGood = $false
}

# Check Terraform
if (Test-Command "terraform") {
    $terraformVersion = terraform version -json 2>$null | ConvertFrom-Json
    Write-Host "✅ Terraform installed: $($terraformVersion.terraform_version)" -ForegroundColor Green
} else {
    Write-Host "❌ Terraform not installed" -ForegroundColor Red
    Write-Host "`n📥 Install Terraform:" -ForegroundColor Yellow
    Write-Host "   Download from: https://www.terraform.io/downloads" -ForegroundColor Gray
    Write-Host "   Or run:" -ForegroundColor Gray
    Write-Host "   Invoke-WebRequest -Uri 'https://releases.hashicorp.com/terraform/1.6.6/terraform_1.6.6_windows_amd64.zip' -OutFile `$env:TEMP\terraform.zip" -ForegroundColor Gray
    Write-Host "   Expand-Archive -Path `$env:TEMP\terraform.zip -DestinationPath C:\terraform -Force`n" -ForegroundColor Gray
    $allGood = $false
}

if (-not $allGood) {
    Write-Host "`n❌ Prerequisites not met. Please install missing tools and try again.`n" -ForegroundColor Red
    Write-Host "📚 Read AWS_DEPLOYMENT_GUIDE.md for detailed installation instructions.`n" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n✅ All prerequisites met!`n" -ForegroundColor Green

# PHASE 2: Verify AWS Configuration
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 2: Verifying AWS Configuration" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

try {
    $awsIdentity = aws sts get-caller-identity 2>&1 | ConvertFrom-Json
    Write-Host "✅ AWS Account ID: $($awsIdentity.Account)" -ForegroundColor Green
    Write-Host "✅ AWS User/Role: $($awsIdentity.Arn)" -ForegroundColor Green
    $AWS_ACCOUNT_ID = $awsIdentity.Account
} catch {
    Write-Host "❌ AWS not configured properly" -ForegroundColor Red
    Write-Host "`n⚙️  Configure AWS:" -ForegroundColor Yellow
    Write-Host "   aws configure" -ForegroundColor Gray
    Write-Host "`n   You'll need:" -ForegroundColor Gray
    Write-Host "   - AWS Access Key ID" -ForegroundColor Gray
    Write-Host "   - AWS Secret Access Key" -ForegroundColor Gray
    Write-Host "   - Default region (ap-south-1)" -ForegroundColor Gray
    Write-Host "`n📚 Read AWS_DEPLOYMENT_GUIDE.md for help.`n" -ForegroundColor Yellow
    exit 1
}

$AWS_REGION = (aws configure get region)
if (-not $AWS_REGION) {
    $AWS_REGION = "ap-south-1"
}
Write-Host "✅ AWS Region: $AWS_REGION`n" -ForegroundColor Green

# PHASE 3: Configuration Check
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 3: Configuration Check" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "⚠️  IMPORTANT: Before proceeding, ensure you have:`n" -ForegroundColor Yellow
Write-Host "  1. Updated infra/terraform/variables.tf with unique S3 bucket name" -ForegroundColor White
Write-Host "  2. Updated infra/k8s/backend.yaml with your AWS credentials" -ForegroundColor White
Write-Host "  3. Generated new SECRET_KEY for backend.yaml" -ForegroundColor White
Write-Host "  4. Have an SSH key at ~/.ssh/id_rsa.pub`n" -ForegroundColor White

Write-Host "💰 COST WARNING: This will create AWS resources costing ~`$250-270/month`n" -ForegroundColor Red

$confirm = Read-Host "Do you want to continue? (yes/no)"
if ($confirm -ne "yes") {
    Write-Host "`n⏸️  Deployment cancelled.`n" -ForegroundColor Yellow
    exit 0
}

# PHASE 4: Terraform Deployment
Write-Host "`n═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 4: Deploying Infrastructure" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Set-Location "$PSScriptRoot\infra\terraform"

Write-Host "🔧 Initializing Terraform..." -ForegroundColor Cyan
terraform init

Write-Host "`n📋 Creating deployment plan..." -ForegroundColor Cyan
terraform plan -out=tfplan

Write-Host "`n🚀 Deploying infrastructure (this will take 15-20 minutes)...`n" -ForegroundColor Cyan
terraform apply tfplan

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Terraform deployment failed!`n" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Infrastructure deployed successfully!`n" -ForegroundColor Green

# Get outputs
Write-Host "📊 Getting deployment outputs..." -ForegroundColor Cyan
$EKS_CLUSTER_NAME = terraform output -raw eks_cluster_name
$JENKINS_IP = terraform output -raw jenkins_public_ip
$MONITORING_IP = terraform output -raw monitoring_public_ip
$ECR_BACKEND = terraform output -raw ecr_backend_url
$ECR_FRONTEND = terraform output -raw ecr_frontend_url
$ECR_ML = terraform output -raw ecr_ml_service_url

Write-Host "✅ EKS Cluster: $EKS_CLUSTER_NAME" -ForegroundColor Green
Write-Host "✅ Jenkins IP: $JENKINS_IP" -ForegroundColor Green
Write-Host "✅ Monitoring IP: $MONITORING_IP`n" -ForegroundColor Green

Set-Location $PSScriptRoot

# PHASE 5: Configure kubectl
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 5: Configuring kubectl" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "🔧 Updating kubeconfig..." -ForegroundColor Cyan
aws eks update-kubeconfig --region $AWS_REGION --name $EKS_CLUSTER_NAME

Write-Host "⏳ Waiting for EKS nodes to be ready..." -ForegroundColor Cyan
$maxRetries = 30
$retryCount = 0
while ($retryCount -lt $maxRetries) {
    $nodes = kubectl get nodes --no-headers 2>$null
    if ($nodes) {
        Write-Host "✅ EKS nodes are ready!`n" -ForegroundColor Green
        kubectl get nodes
        break
    }
    Start-Sleep -Seconds 10
    $retryCount++
    Write-Host "  Waiting for nodes... ($retryCount/$maxRetries)" -ForegroundColor Gray
}

# PHASE 6: Build and Push Docker Images
Write-Host "`n═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 6: Building Docker Images" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "🔐 Logging into ECR..." -ForegroundColor Cyan
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

Write-Host "`n🏗️  Building Backend..." -ForegroundColor Cyan
docker build -t ai-captioning-backend ./backend
docker tag ai-captioning-backend:latest "$ECR_BACKEND:latest"
docker tag ai-captioning-backend:latest "$ECR_BACKEND:v1.0"
Write-Host "📤 Pushing Backend..." -ForegroundColor Cyan
docker push "$ECR_BACKEND:latest"
docker push "$ECR_BACKEND:v1.0"
Write-Host "✅ Backend pushed to ECR`n" -ForegroundColor Green

Write-Host "🏗️  Building Frontend..." -ForegroundColor Cyan
docker build -t ai-captioning-frontend ./frontend
docker tag ai-captioning-frontend:latest "$ECR_FRONTEND:latest"
docker tag ai-captioning-frontend:latest "$ECR_FRONTEND:v1.0"
Write-Host "📤 Pushing Frontend..." -ForegroundColor Cyan
docker push "$ECR_FRONTEND:latest"
docker push "$ECR_FRONTEND:v1.0"
Write-Host "✅ Frontend pushed to ECR`n" -ForegroundColor Green

Write-Host "🏗️  Building ML Service..." -ForegroundColor Cyan
docker build -t ai-captioning-ml ./ml_service
docker tag ai-captioning-ml:latest "$ECR_ML:latest"
docker tag ai-captioning-ml:latest "$ECR_ML:v1.0"
Write-Host "📤 Pushing ML Service..." -ForegroundColor Cyan
docker push "$ECR_ML:latest"
docker push "$ECR_ML:v1.0"
Write-Host "✅ ML Service pushed to ECR`n" -ForegroundColor Green

# PHASE 7: Update K8s Manifests
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 7: Updating Kubernetes Manifests" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "📝 Updating image URLs in manifests..." -ForegroundColor Cyan

# Update backend.yaml
(Get-Content infra/k8s/backend.yaml) -replace '.*image:.*backend.*', "        image: $ECR_BACKEND:latest" | Set-Content infra/k8s/backend-updated.yaml

# Update frontend.yaml
(Get-Content infra/k8s/frontend.yaml) -replace '.*image:.*frontend.*', "        image: $ECR_FRONTEND:latest" | Set-Content infra/k8s/frontend-updated.yaml

# Update ml_service.yaml
(Get-Content infra/k8s/ml_service.yaml) -replace '.*image:.*ml.*', "        image: $ECR_ML:latest" | Set-Content infra/k8s/ml_service-updated.yaml

Write-Host "✅ Manifests updated`n" -ForegroundColor Green

# PHASE 8: Deploy to Kubernetes
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 8: Deploying to Kubernetes" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "🚀 Deploying applications..." -ForegroundColor Cyan

kubectl apply -f infra/k8s/backend-updated.yaml
kubectl apply -f infra/k8s/frontend-updated.yaml
kubectl apply -f infra/k8s/ml_service-updated.yaml
kubectl apply -f infra/k8s/ingress.yaml
kubectl apply -f infra/k8s/monitoring.yaml

Write-Host "`n⏳ Waiting for deployments to be ready..." -ForegroundColor Cyan
kubectl wait --for=condition=available --timeout=600s deployment/backend -n ai-captioning
kubectl wait --for=condition=available --timeout=600s deployment/frontend -n ai-captioning
kubectl wait --for=condition=available --timeout=600s deployment/ml-service -n ai-captioning

Write-Host "`n✅ All deployments ready!`n" -ForegroundColor Green

# PHASE 9: Get Access URLs
Write-Host "═══════════════════════════════════════" -ForegroundColor Yellow
Write-Host " PHASE 9: Getting Access URLs" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Yellow

Write-Host "⏳ Waiting for LoadBalancer..." -ForegroundColor Cyan
Start-Sleep -Seconds 30

$FRONTEND_URL = kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>$null

# Summary
Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║     DEPLOYMENT SUCCESSFUL! 🎉          ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "🌐 ACCESS POINTS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan

if ($FRONTEND_URL) {
    Write-Host "  🎨 Frontend:    http://$FRONTEND_URL" -ForegroundColor White
} else {
    Write-Host "  🎨 Frontend:    Getting LoadBalancer URL..." -ForegroundColor Yellow
    Write-Host "     Run: kubectl get svc frontend -n ai-captioning" -ForegroundColor Gray
}

Write-Host "  🔧 Jenkins:     http://$JENKINS_IP:8080" -ForegroundColor White
Write-Host "  📊 Grafana:     http://$MONITORING_IP:3000" -ForegroundColor White
Write-Host "  📈 Prometheus:  http://$MONITORING_IP:9090`n" -ForegroundColor White

Write-Host "🔑 CREDENTIALS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan
Write-Host "  Jenkins:  Get password with:" -ForegroundColor White
Write-Host "            ssh ubuntu@$JENKINS_IP 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword'" -ForegroundColor Gray
Write-Host "`n  Grafana:  admin / admin (change on first login)`n" -ForegroundColor White

Write-Host "📋 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan
Write-Host "  1. Wait 2-3 minutes for LoadBalancer DNS to propagate" -ForegroundColor White
Write-Host "  2. Access your frontend application" -ForegroundColor White
Write-Host "  3. Configure Jenkins for CI/CD" -ForegroundColor White
Write-Host "  4. Import Grafana dashboards (IDs: 3119, 16110, 1860)" -ForegroundColor White
Write-Host "  5. Test your application!`n" -ForegroundColor White

Write-Host "📊 VIEW STATUS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan
Write-Host "  kubectl get pods -n ai-captioning" -ForegroundColor Gray
Write-Host "  kubectl get svc -n ai-captioning`n" -ForegroundColor Gray

Write-Host "🗑️  TO DESTROY EVERYTHING:" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Yellow
Write-Host "  cd infra/terraform" -ForegroundColor Gray
Write-Host "  terraform destroy`n" -ForegroundColor Gray

Write-Host "✨ Deployment complete! Enjoy your cloud-native application! ✨`n" -ForegroundColor Magenta
