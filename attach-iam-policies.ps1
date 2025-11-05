# Attach required IAM policies to devops_proj user
# Run this if you have AWS CLI configured with admin credentials

$userName = "devops_proj"

$policies = @(
    "arn:aws:iam::aws:policy/AmazonEC2FullAccess",
    "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy",
    "arn:aws:iam::aws:policy/AmazonS3FullAccess",
    "arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess",
    "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryFullAccess",
    "arn:aws:iam::aws:policy/IAMFullAccess"
)

Write-Host "Attaching policies to user: $userName" -ForegroundColor Cyan

foreach ($policy in $policies) {
    $policyName = $policy.Split('/')[-1]
    Write-Host "Attaching $policyName..." -ForegroundColor Yellow
    
    try {
        aws iam attach-user-policy --user-name $userName --policy-arn $policy
        Write-Host "✓ $policyName attached successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "✗ Failed to attach $policyName" -ForegroundColor Red
        Write-Host $_.Exception.Message
    }
}

Write-Host "`nVerifying attached policies..." -ForegroundColor Cyan
aws iam list-attached-user-policies --user-name $userName

Write-Host "`nDone! Now you can run terraform plan" -ForegroundColor Green
