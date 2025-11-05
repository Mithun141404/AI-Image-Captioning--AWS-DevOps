"""
Attach IAM policies to devops_proj user
Run this with admin AWS credentials
"""

import boto3
from botocore.exceptions import ClientError

# Initialize IAM client
iam = boto3.client('iam', region_name='ap-south-1')

user_name = 'devops_proj'

# Required policy ARNs
policies = [
    'arn:aws:iam::aws:policy/AmazonEC2FullAccess',
    'arn:aws:iam::aws:policy/AmazonEKSClusterPolicy',
    'arn:aws:iam::aws:policy/AmazonS3FullAccess',
    'arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess',
    'arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryFullAccess',
    'arn:aws:iam::aws:policy/IAMFullAccess'
]

print(f"Attaching policies to user: {user_name}\n")

for policy_arn in policies:
    policy_name = policy_arn.split('/')[-1]
    try:
        iam.attach_user_policy(
            UserName=user_name,
            PolicyArn=policy_arn
        )
        print(f"✓ {policy_name} attached successfully")
    except ClientError as e:
        if e.response['Error']['Code'] == 'EntityAlreadyExists':
            print(f"→ {policy_name} already attached")
        else:
            print(f"✗ Failed to attach {policy_name}: {e}")

# Verify attached policies
print("\nVerifying attached policies...")
response = iam.list_attached_user_policies(UserName=user_name)

print(f"\nPolicies attached to {user_name}:")
for policy in response['AttachedPolicies']:
    print(f"  ✓ {policy['PolicyName']}")

print("\nDone! Now you can run terraform plan")
