#!/bin/bash
# Complete Deployment Script for AI Captioning Application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}AI Captioning App - Complete Deployment${NC}"
echo -e "${GREEN}========================================${NC}"

# Configuration
AWS_REGION="ap-south-1"
PROJECT_NAME="ai-captioning"
SSH_KEY_PATH="$HOME/.ssh/${PROJECT_NAME}-key.pem"

# Step 1: Generate SSH Key
echo -e "\n${YELLOW}Step 1: Generating SSH Key...${NC}"
if [ ! -f "$HOME/.ssh/id_rsa.pub" ]; then
    ssh-keygen -t rsa -b 4096 -f "$HOME/.ssh/id_rsa" -N ""
    echo -e "${GREEN}SSH key generated${NC}"
else
    echo -e "${GREEN}SSH key already exists${NC}"
fi

# Step 2: Initialize Terraform
echo -e "\n${YELLOW}Step 2: Initializing Terraform...${NC}"
cd infra/terraform
terraform init
echo -e "${GREEN}Terraform initialized${NC}"

# Step 3: Plan Infrastructure
echo -e "\n${YELLOW}Step 3: Planning Infrastructure...${NC}"
terraform plan -out=tfplan
echo -e "${GREEN}Terraform plan created${NC}"

# Step 4: Apply Infrastructure
echo -e "\n${YELLOW}Step 4: Creating Infrastructure...${NC}"
echo -e "${YELLOW}This will create EKS cluster, EC2 instances, VPC, and more...${NC}"
terraform apply tfplan
echo -e "${GREEN}Infrastructure created successfully${NC}"

# Step 5: Get Terraform Outputs
echo -e "\n${YELLOW}Step 5: Getting Infrastructure Details...${NC}"
JENKINS_IP=$(terraform output -raw jenkins_public_ip)
MONITORING_IP=$(terraform output -raw monitoring_public_ip)
EKS_CLUSTER_NAME=$(terraform output -raw eks_cluster_name)
ECR_BACKEND=$(terraform output -raw ecr_backend_repository_url)
ECR_FRONTEND=$(terraform output -raw ecr_frontend_repository_url)
ECR_ML_SERVICE=$(terraform output -raw ecr_ml_service_repository_url)

echo -e "${GREEN}Jenkins IP: ${JENKINS_IP}${NC}"
echo -e "${GREEN}Monitoring IP: ${MONITORING_IP}${NC}"
echo -e "${GREEN}EKS Cluster: ${EKS_CLUSTER_NAME}${NC}"

# Step 6: Configure kubectl
echo -e "\n${YELLOW}Step 6: Configuring kubectl...${NC}"
aws eks update-kubeconfig --region $AWS_REGION --name $EKS_CLUSTER_NAME
echo -e "${GREEN}kubectl configured${NC}"

# Step 7: Wait for nodes to be ready
echo -e "\n${YELLOW}Step 7: Waiting for EKS nodes to be ready...${NC}"
kubectl wait --for=condition=ready nodes --all --timeout=600s
echo -e "${GREEN}EKS nodes are ready${NC}"

# Step 8: Install NGINX Ingress Controller
echo -e "\n${YELLOW}Step 8: Installing NGINX Ingress Controller...${NC}"
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/aws/deploy.yaml
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=300s
echo -e "${GREEN}NGINX Ingress Controller installed${NC}"

# Step 9: Build and Push Docker Images
echo -e "\n${YELLOW}Step 9: Building and Pushing Docker Images...${NC}"
cd ../..

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $(echo $ECR_BACKEND | cut -d'/' -f1)

# Build and push backend
echo -e "${YELLOW}Building backend...${NC}"
docker build -t $ECR_BACKEND:latest backend/
docker push $ECR_BACKEND:latest

# Build and push frontend
echo -e "${YELLOW}Building frontend...${NC}"
docker build -t $ECR_FRONTEND:latest frontend/
docker push $ECR_FRONTEND:latest

# Build and push ML service
echo -e "${YELLOW}Building ML service...${NC}"
docker build -t $ECR_ML_SERVICE:latest ml_service/
docker push $ECR_ML_SERVICE:latest

echo -e "${GREEN}All images pushed to ECR${NC}"

# Step 10: Update Kubernetes manifests with image URLs
echo -e "\n${YELLOW}Step 10: Updating Kubernetes manifests...${NC}"
cd infra/k8s
sed -i.bak "s|<BACKEND_IMAGE>|${ECR_BACKEND}:latest|g" backend.yaml
sed -i.bak "s|<FRONTEND_IMAGE>|${ECR_FRONTEND}:latest|g" frontend.yaml
sed -i.bak "s|<ML_SERVICE_IMAGE>|${ECR_ML_SERVICE}:latest|g" ml_service.yaml
echo -e "${GREEN}Manifests updated${NC}"

# Step 11: Deploy to Kubernetes
echo -e "\n${YELLOW}Step 11: Deploying to Kubernetes...${NC}"
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
kubectl apply -f ml_service.yaml
kubectl apply -f ingress.yaml
kubectl apply -f monitoring.yaml
echo -e "${GREEN}Applications deployed${NC}"

# Step 12: Wait for deployments
echo -e "\n${YELLOW}Step 12: Waiting for deployments to be ready...${NC}"
kubectl rollout status deployment/backend -n ai-captioning --timeout=600s
kubectl rollout status deployment/frontend -n ai-captioning --timeout=600s
kubectl rollout status deployment/ml-service -n ai-captioning --timeout=600s
echo -e "${GREEN}All deployments are ready${NC}"

# Step 13: Update Ansible inventory
echo -e "\n${YELLOW}Step 13: Updating Ansible inventory...${NC}"
cd ../../ansible/inventory
sed -i.bak "s|JENKINS_PUBLIC_IP|${JENKINS_IP}|g" production
sed -i.bak "s|MONITORING_PUBLIC_IP|${MONITORING_IP}|g" production
echo -e "${GREEN}Ansible inventory updated${NC}"

# Step 14: Run Ansible playbooks
echo -e "\n${YELLOW}Step 14: Running Ansible configuration...${NC}"
cd ..
sleep 60  # Wait for instances to be fully ready
ansible-playbook -i inventory/production playbooks/post-deploy.yml
echo -e "${GREEN}Ansible configuration completed${NC}"

# Step 15: Get application URLs
echo -e "\n${YELLOW}Step 15: Getting Application URLs...${NC}"
FRONTEND_LB=$(kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

cd ../..

# Print summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\n${GREEN}Access URLs:${NC}"
echo -e "${YELLOW}Frontend:${NC} http://${FRONTEND_LB}"
echo -e "${YELLOW}Jenkins:${NC} http://${JENKINS_IP}:8080"
echo -e "${YELLOW}Grafana:${NC} http://${MONITORING_IP}:3000 (admin/admin)"
echo -e "${YELLOW}Prometheus:${NC} http://${MONITORING_IP}:9090"

echo -e "\n${GREEN}Next Steps:${NC}"
echo -e "1. Configure Jenkins: http://${JENKINS_IP}:8080"
echo -e "   - Initial password: ssh ubuntu@${JENKINS_IP} 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword'"
echo -e "2. Import Grafana dashboards: http://${MONITORING_IP}:3000"
echo -e "3. Set up Jenkins pipeline with the provided Jenkinsfile"
echo -e "4. Configure AWS credentials in Jenkins"

echo -e "\n${GREEN}Useful Commands:${NC}"
echo -e "kubectl get all -n ai-captioning"
echo -e "kubectl logs -f deployment/backend -n ai-captioning"
echo -e "kubectl get ingress -n ai-captioning"

echo -e "\n${GREEN}========================================${NC}"
