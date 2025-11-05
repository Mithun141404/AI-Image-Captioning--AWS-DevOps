# ========================================
# INSTALL AWS CLI AND DEPLOY TO AWS
# ========================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  AWS CLI INSTALLATION & DEPLOYMENT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Download and Install AWS CLI
Write-Host "Step 1: Installing AWS CLI..." -ForegroundColor Yellow
Write-Host ""

$awsCliInstaller = "$env:TEMP\AWSCLIV2.msi"
$awsCliUrl = "https://awscli.amazonaws.com/AWSCLIV2.msi"

Write-Host "Downloading AWS CLI..." -ForegroundColor Cyan
try {
    Invoke-WebRequest -Uri $awsCliUrl -OutFile $awsCliInstaller
    Write-Host "Download complete!" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "Installing AWS CLI (this will open an installer)..." -ForegroundColor Cyan
    Write-Host "Click 'Next' through the installation wizard." -ForegroundColor Yellow
    
    Start-Process msiexec.exe -Wait -ArgumentList "/i $awsCliInstaller /quiet"
    
    Write-Host "AWS CLI installed!" -ForegroundColor Green
    
    # Refresh PATH
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
} catch {
    Write-Host "Download failed. Opening browser to download manually..." -ForegroundColor Yellow
    Start-Process "https://awscli.amazonaws.com/AWSCLIV2.msi"
    Write-Host ""
    Write-Host "Please:" -ForegroundColor Yellow
    Write-Host "1. Download the installer" -ForegroundColor White
    Write-Host "2. Run the installer" -ForegroundColor White
    Write-Host "3. After installation, close this window and run this script again" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter after you've installed AWS CLI"
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 2: Configure AWS CLI
Write-Host "Step 2: Configuring AWS credentials..." -ForegroundColor Yellow
Write-Host ""

try {
    aws configure set aws_access_key_id AKIAZQJEGXA553KWN5VB
    aws configure set aws_secret_access_key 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
    aws configure set region ap-south-1
    aws configure set output json
    
    Write-Host "AWS credentials configured!" -ForegroundColor Green
} catch {
    Write-Host "Error: AWS CLI not found. Please restart your terminal after installation." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 3: Login to ECR
Write-Host "Step 3: Logging in to AWS ECR..." -ForegroundColor Yellow
Write-Host ""

try {
    $ecrLogin = aws ecr get-login-password --region ap-south-1
    $ecrLogin | docker login --username AWS --password-stdin 653447837755.dkr.ecr.ap-south-1.amazonaws.com
    Write-Host "Logged in to ECR!" -ForegroundColor Green
} catch {
    Write-Host "ECR login failed. Continuing..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 4: Push Docker Images to ECR
Write-Host "Step 4: Pushing Docker images to AWS ECR..." -ForegroundColor Yellow
Write-Host ""

Write-Host "Pushing backend image..." -ForegroundColor Cyan
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest

Write-Host ""
Write-Host "Pushing frontend image..." -ForegroundColor Cyan
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest

Write-Host ""
Write-Host "Pushing ML service image..." -ForegroundColor Cyan
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest

Write-Host ""
Write-Host "All images pushed to ECR!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 5: Configure kubectl
Write-Host "Step 5: Configuring kubectl for EKS..." -ForegroundColor Yellow
Write-Host ""

try {
    aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks
    Write-Host "kubectl configured!" -ForegroundColor Green
} catch {
    Write-Host "kubectl configuration failed. Continuing..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 6: Deploy to Kubernetes
Write-Host "Step 6: Deploying to AWS EKS..." -ForegroundColor Yellow
Write-Host ""

Write-Host "Deploying backend..." -ForegroundColor Cyan
kubectl apply -f c:\ai-captioning-app_final-1\infra\k8s\backend.yaml

Write-Host ""
Write-Host "Deploying frontend..." -ForegroundColor Cyan
kubectl apply -f c:\ai-captioning-app_final-1\infra\k8s\frontend.yaml

Write-Host ""
Write-Host "Deploying ML service..." -ForegroundColor Cyan
kubectl apply -f c:\ai-captioning-app_final-1\infra\k8s\ml_service.yaml

Write-Host ""
Write-Host "Deployment initiated!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 7: Check deployment status
Write-Host "Step 7: Checking deployment status..." -ForegroundColor Yellow
Write-Host ""

Write-Host "Namespaces:" -ForegroundColor Cyan
kubectl get namespaces

Write-Host ""
Write-Host "Pods (this may take 2-3 minutes to start):" -ForegroundColor Cyan
kubectl get pods -n ai-captioning

Write-Host ""
Write-Host "Services:" -ForegroundColor Cyan
kubectl get svc -n ai-captioning

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 8: Wait for LoadBalancer
Write-Host "Step 8: Waiting for LoadBalancer URL..." -ForegroundColor Yellow
Write-Host "This can take 2-3 minutes..." -ForegroundColor Cyan
Write-Host ""

$attempts = 0
$maxAttempts = 30

while ($attempts -lt $maxAttempts) {
    Start-Sleep -Seconds 10
    $attempts++
    
    $frontendSvc = kubectl get svc frontend -n ai-captioning -o json 2>$null | ConvertFrom-Json
    
    if ($frontendSvc.status.loadBalancer.ingress) {
        $loadBalancerUrl = $frontendSvc.status.loadBalancer.ingress[0].hostname
        if (-not $loadBalancerUrl) {
            $loadBalancerUrl = $frontendSvc.status.loadBalancer.ingress[0].ip
        }
        
        if ($loadBalancerUrl) {
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "  DEPLOYMENT SUCCESSFUL!" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Your application is LIVE on AWS!" -ForegroundColor Green
            Write-Host ""
            Write-Host "Public URL: http://$loadBalancerUrl" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "Services:" -ForegroundColor Yellow
            Write-Host "  - Frontend: http://$loadBalancerUrl" -ForegroundColor White
            Write-Host "  - Backend: http://$loadBalancerUrl/api" -ForegroundColor White
            Write-Host "  - Jenkins: http://13.232.51.206:8080" -ForegroundColor White
            Write-Host "  - Grafana: http://3.111.168.50:3000" -ForegroundColor White
            Write-Host "  - Prometheus: http://3.111.168.50:9090" -ForegroundColor White
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            
            # Open in browser
            Start-Process "http://$loadBalancerUrl"
            break
        }
    }
    
    Write-Host "Waiting for LoadBalancer... ($attempts/$maxAttempts)" -ForegroundColor Yellow
}

if ($attempts -eq $maxAttempts) {
    Write-Host ""
    Write-Host "LoadBalancer is still creating. Check manually with:" -ForegroundColor Yellow
    Write-Host "kubectl get svc frontend -n ai-captioning" -ForegroundColor White
    Write-Host ""
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Useful commands:" -ForegroundColor Yellow
Write-Host "  kubectl get pods -n ai-captioning        # Check pods" -ForegroundColor White
Write-Host "  kubectl get svc -n ai-captioning         # Check services" -ForegroundColor White
Write-Host "  kubectl logs -n ai-captioning <pod-name> # View logs" -ForegroundColor White
Write-Host "  kubectl describe pod -n ai-captioning <pod-name> # Pod details" -ForegroundColor White
Write-Host ""

Write-Host "Done! Your app is deploying to AWS EKS!" -ForegroundColor Green
Write-Host ""
