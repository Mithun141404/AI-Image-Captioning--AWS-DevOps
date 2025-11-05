#!/bin/bash
# Ansible Setup and Execution Script for WSL
# This script helps configure and run Ansible from WSL

set -e

echo "=== Ansible Configuration for AI Captioning Deployment ==="
echo ""

# Check if Ansible is installed
if ! command -v ansible &> /dev/null; then
    echo "[INFO] Ansible not found. Installing Ansible..."
    sudo apt-get update
    sudo apt-get install -y software-properties-common
    sudo add-apt-repository --yes --update ppa:ansible/ansible
    sudo apt-get install -y ansible python3-pip
    echo "[SUCCESS] Ansible installed"
else
    echo "[INFO] Ansible is already installed: $(ansible --version | head -n1)"
fi

# Install required Python packages for Ansible
echo ""
echo "[INFO] Installing required Python packages..."
sudo pip3 install boto3 botocore

# Check if SSH key exists
if [ ! -f ~/.ssh/id_rsa ]; then
    echo ""
    echo "[WARNING] SSH key not found at ~/.ssh/id_rsa"
    echo "[INFO] Generating new SSH key..."
    ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N ""
    echo "[SUCCESS] SSH key generated"
fi

# Get Terraform outputs to populate inventory
echo ""
echo "[INFO] Fetching server IPs from Terraform..."

cd /mnt/c/ai-captioning-app_final-1/infra/terraform

export AWS_ACCESS_KEY_ID="AKIAZQJEGXA553KWN5VB"
export AWS_SECRET_ACCESS_KEY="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"
export AWS_DEFAULT_REGION="ap-south-1"

# Get IPs from Terraform
JENKINS_IP=$(C:/terraform/terraform.exe output -raw jenkins_public_ip 2>/dev/null || echo "")
MONITORING_IP=$(C:/terraform/terraform.exe output -raw monitoring_public_ip 2>/dev/null || echo "")

if [ -z "$JENKINS_IP" ] || [ -z "$MONITORING_IP" ]; then
    echo "[ERROR] Could not retrieve server IPs from Terraform"
    echo "[INFO] Make sure Terraform deployment is complete"
    echo "[INFO] Run: cd /mnt/c/ai-captioning-app_final-1/infra/terraform && terraform output"
    exit 1
fi

echo "[INFO] Jenkins IP: $JENKINS_IP"
echo "[INFO] Monitoring IP: $MONITORING_IP"

# Update Ansible inventory
echo ""
echo "[INFO] Updating Ansible inventory..."
cd /mnt/c/ai-captioning-app_final-1/infra/ansible

cat > inventory.ini <<EOF
[jenkins]
jenkins_server ansible_host=$JENKINS_IP ansible_user=ubuntu ansible_ssh_private_key_file=~/.ssh/id_rsa

[monitoring]
monitoring_server ansible_host=$MONITORING_IP ansible_user=ubuntu ansible_ssh_private_key_file=~/.ssh/id_rsa

[all:vars]
ansible_python_interpreter=/usr/bin/python3
aws_access_key=AKIAZQJEGXA553KWN5VB
aws_secret_key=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
aws_region=ap-south-1
eks_cluster_name=ai-captioning-eks
ansible_ssh_common_args='-o StrictHostKeyChecking=no'
EOF

echo "[SUCCESS] Inventory updated"

# Test connectivity
echo ""
echo "[INFO] Testing SSH connectivity to servers..."
echo "[INFO] Waiting 30 seconds for servers to boot..."
sleep 30

echo "[INFO] Testing Jenkins server..."
if ansible jenkins -i inventory.ini -m ping; then
    echo "[SUCCESS] Jenkins server is reachable"
else
    echo "[WARNING] Jenkins server not reachable yet. It may still be booting."
fi

echo ""
echo "[INFO] Testing Monitoring server..."
if ansible monitoring -i inventory.ini -m ping; then
    echo "[SUCCESS] Monitoring server is reachable"
else
    echo "[WARNING] Monitoring server not reachable yet. It may still be booting."
fi

# Run Ansible playbook
echo ""
echo "=== Ready to Run Ansible Playbook ==="
echo ""
echo "To configure the servers, run:"
echo "  cd /mnt/c/ai-captioning-app_final-1/infra/ansible"
echo "  ansible-playbook -i inventory.ini configure-servers.yml"
echo ""
echo "Or run it now? (y/n)"
read -r response

if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
    echo ""
    echo "[INFO] Running Ansible playbook..."
    ansible-playbook -i inventory.ini configure-servers.yml -v
    echo ""
    echo "[SUCCESS] Configuration complete!"
else
    echo "[INFO] Skipping playbook execution"
fi

echo ""
echo "=== Ansible Setup Complete ==="
echo ""
echo "Access your services:"
echo "  Jenkins: http://$JENKINS_IP:8080"
echo "  Grafana: http://$MONITORING_IP:3000 (admin/admin)"
echo "  Prometheus: http://$MONITORING_IP:9090"
