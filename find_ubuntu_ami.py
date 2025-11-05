import boto3

ec2 = boto3.client('ec2', region_name='ap-south-1')

# Find Ubuntu 22.04 AMI
response = ec2.describe_images(
    Owners=['099720109477'],  # Canonical (Ubuntu) owner ID
    Filters=[
        {'Name': 'name', 'Values': ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*']},
        {'Name': 'state', 'Values': ['available']}
    ]
)

if response['Images']:
    images = sorted(response['Images'], key=lambda x: x['CreationDate'])
    latest = images[-1]
    print(f"AMI ID: {latest['ImageId']}")
    print(f"Name: {latest['Name']}")
    print(f"Description: {latest.get('Description', 'N/A')}")
else:
    print("No Ubuntu 22.04 AMI found")
