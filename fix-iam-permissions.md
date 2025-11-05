# Fix IAM Permissions for devops_proj User

Your AWS user `devops_proj` needs additional permissions. You need to add these policies in AWS Console:

## Required Permissions

### 1. Go to AWS Console → IAM → Users → devops_proj

### 2. Add these managed policies:
- **AmazonEC2FullAccess** - For creating VPC, subnets, instances
- **AmazonEKSClusterPolicy** - For EKS cluster management
- **AmazonEKSServicePolicy** - For EKS service
- **AmazonS3FullAccess** - For S3 operations
- **AmazonDynamoDBFullAccess** - For DynamoDB operations
- **AmazonEC2ContainerRegistryFullAccess** - For ECR repositories
- **IAMFullAccess** - For creating roles and policies

### 3. OR create a custom policy with minimum required permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:*",
        "eks:*",
        "s3:*",
        "dynamodb:*",
        "ecr:*",
        "iam:CreateRole",
        "iam:AttachRolePolicy",
        "iam:PutRolePolicy",
        "iam:GetRole",
        "iam:PassRole",
        "iam:ListRolePolicies",
        "iam:ListAttachedRolePolicies"
      ],
      "Resource": "*"
    }
  ]
}
```

## Quick Fix (AWS Console)

1. **Login to AWS Console**: https://console.aws.amazon.com/
2. **Navigate**: IAM → Users → devops_proj
3. **Click**: "Add permissions" → "Attach policies directly"
4. **Select**: 
   - AmazonEC2FullAccess
   - AmazonEKSClusterPolicy
   - AmazonS3FullAccess
   - AmazonDynamoDBFullAccess
   - AmazonEC2ContainerRegistryFullAccess
   - IAMFullAccess
5. **Click**: "Next" → "Add permissions"

## Verify Bucket and Table Names

Also, verify your resources exist:
- S3 bucket: **krisghhhh** (couldn't be found - check if it exists in ap-south-1 region)
- DynamoDB table: **krissssghhhh** (exists but access denied)

## After fixing permissions, run:

```powershell
cd c:\ai-captioning-app_final-1\infra\terraform
$env:Path += ";C:\terraform"
$env:AWS_ACCESS_KEY_ID="AKIAZQJEGXA5RR3PSXKV"
$env:AWS_SECRET_ACCESS_KEY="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"
$env:AWS_DEFAULT_REGION="ap-south-1"
terraform plan -out=tfplan
terraform apply tfplan
```
