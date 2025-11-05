# Quick AWS Deployment Script
# This assumes you have AWS credentials configured

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   AWS DEPLOYMENT STARTING" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Set environment variables
$env:Path += ";C:\terraform"
$env:AWS_ACCESS_KEY_ID = "AKIAZQJEGXA5RR3PSXKV"
$env:AWS_SECRET_ACCESS_KEY = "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"
$env:AWS_DEFAULT_REGION = "ap-south-1"

Write-Host "Configuration:" -ForegroundColor Yellow
Write-Host "  S3 Bucket: krisghhhh" -ForegroundColor White
Write-Host "  DynamoDB Table: krissssghhhh" -ForegroundColor White
Write-Host "  AWS Region: ap-south-1`n" -ForegroundColor White

Write-Host "========================================" -ForegroundColor Yellow
Write-Host " Phase 1: Terraform Infrastructure" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Yellow

Set-Location "infra\terraform"

Write-Host "Initializing Terraform..." -ForegroundColor Cyan
terraform init

Write-Host "`nCreating deployment plan..." -ForegroundColor Cyan
terraform plan -out=tfplan

Write-Host "`nReview the plan above. Press any key to apply (or Ctrl+C to cancel)..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')

Write-Host "`nApplying Terraform (this takes 15-20 minutes)...`n" -ForegroundColor Cyan
terraform apply tfplan

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host " Infrastructure Deployed Successfully!" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    # Get outputs
    Write-Host "Getting deployment outputs..." -ForegroundColor Cyan
    $EKS_CLUSTER = terraform output -raw eks_cluster_name
    $JENKINS_IP = terraform output -raw jenkins_public_ip
    $MONITORING_IP = terraform output -raw monitoring_public_ip
    
    Write-Host "`nEKS Cluster: $EKS_CLUSTER" -ForegroundColor White
    Write-Host "Jenkins: http://$JENKINS_IP:8080" -ForegroundColor White
    Write-Host "Grafana: http://$MONITORING_IP:3000`n" -ForegroundColor White
    
    Set-Location ..\..
    
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host " Phase 2: Configure kubectl" -ForegroundColor Yellow
    Write-Host "========================================`n" -ForegroundColor Yellow
    
    Write-Host "Configuring kubectl for EKS..." -ForegroundColor Cyan
    aws eks update-kubeconfig --region ap-south-1 --name $EKS_CLUSTER
    
    Write-Host "`nWaiting for nodes..." -ForegroundColor Cyan
    Start-Sleep -Seconds 30
    kubectl get nodes
    
    Write-Host "`n========================================" -ForegroundColor Yellow
    Write-Host " Phase 3: Build Docker Images" -ForegroundColor Yellow
    Write-Host "========================================`n" -ForegroundColor Yellow
    
    # Continue with Docker builds...
    Write-Host "Next: Build and push Docker images" -ForegroundColor Green
    Write-Host "Run: .\build-and-deploy.ps1`n" -ForegroundColor Cyan
    
} else {
    Write-Host "`nTerraform deployment failed!" -ForegroundColor Red
    Set-Location ..\..
    exit 1
}
