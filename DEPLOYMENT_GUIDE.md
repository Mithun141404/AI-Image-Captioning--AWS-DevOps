# AI Captioning Application - Complete DevOps Implementation Guide

## 🚀 Overview

This guide walks you through the complete deployment of the AI Captioning Application with full DevOps implementation including:

- **Containerization**: Docker containers for Backend, Frontend, and ML Service
- **Orchestration**: Kubernetes (EKS) with auto-scaling
- **Infrastructure as Code**: Terraform for AWS resources
- **CI/CD**: Jenkins pipeline with automated builds and deployments
- **Configuration Management**: Ansible for server provisioning
- **Monitoring**: Prometheus + Grafana stack

## 📋 Prerequisites

### Required Tools
```bash
# AWS CLI
aws --version

# Terraform
terraform --version

# kubectl
kubectl version --client

# Docker
docker --version

# Ansible
ansible --version

# Git
git --version
```

### AWS Requirements
- AWS Account with appropriate permissions
- AWS CLI configured with credentials
- AWS Access Key ID and Secret Access Key

### Local Setup
```bash
# Install required tools
# On Ubuntu/Debian:
sudo apt-get update
sudo apt-get install -y awscli terraform kubectl docker.io ansible git

# On macOS:
brew install awscli terraform kubectl docker ansible git
```

## 🏗️ Architecture

### Infrastructure Components

```
┌─────────────────────────────────────────────────────────────┐
│                         AWS Cloud                            │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐      ┌──────────────┐                    │
│  │   Jenkins    │      │  Monitoring  │                    │
│  │  (EC2 t3.m)  │      │  (EC2 t3.m)  │                    │
│  │              │      │              │                    │
│  │ • CI/CD      │      │ • Prometheus │                    │
│  │ • Ansible    │      │ • Grafana    │                    │
│  └──────────────┘      └──────────────┘                    │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              EKS Cluster (Kubernetes)                │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │  Namespace: ai-captioning                    │    │   │
│  │  │                                              │    │   │
│  │  │  ┌──────────┐  ┌──────────┐  ┌──────────┐ │    │   │
│  │  │  │ Backend  │  │ Frontend │  │ML Service│ │    │   │
│  │  │  │ (2 pods) │  │ (2 pods) │  │ (1 pod)  │ │    │   │
│  │  │  └──────────┘  └──────────┘  └──────────┘ │    │   │
│  │  │                                              │    │   │
│  │  │  • Auto-scaling (HPA)                       │    │   │
│  │  │  • Load Balancer                            │    │   │
│  │  │  • Ingress Controller                       │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────┐      ┌──────────────┐      ┌─────────┐  │
│  │   S3 Bucket  │      │   DynamoDB   │      │   ECR   │  │
│  │   (Images)   │      │  (Captions)  │      │(Images) │  │
│  └──────────────┘      └──────────────┘      └─────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start Deployment

### Option 1: Automated Deployment (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-captioning-app_final-1

# Make the deployment script executable
chmod +x scripts/deploy.sh

# Run the complete deployment
./scripts/deploy.sh
```

This script will:
1. ✅ Generate SSH keys
2. ✅ Initialize and apply Terraform
3. ✅ Create EKS cluster, EC2 instances, VPC, S3, DynamoDB
4. ✅ Build and push Docker images to ECR
5. ✅ Deploy applications to Kubernetes
6. ✅ Configure monitoring stack
7. ✅ Run Ansible playbooks

**Estimated Time**: 30-45 minutes

### Option 2: Manual Step-by-Step Deployment

#### Step 1: Setup SSH Keys
```bash
ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N ""
```

#### Step 2: Configure AWS Credentials
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: ap-south-1
# Default output format: json
```

#### Step 3: Deploy Infrastructure with Terraform
```bash
cd infra/terraform

# Initialize Terraform
terraform init

# Review the plan
terraform plan

# Apply the configuration
terraform apply -auto-approve

# Save outputs
terraform output > ../../terraform-outputs.txt
```

#### Step 4: Configure kubectl for EKS
```bash
# Get EKS cluster name from outputs
EKS_CLUSTER_NAME=$(terraform output -raw eks_cluster_name)

# Configure kubectl
aws eks update-kubeconfig --region ap-south-1 --name $EKS_CLUSTER_NAME

# Verify connection
kubectl get nodes
```

#### Step 5: Install NGINX Ingress Controller
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/aws/deploy.yaml

# Wait for controller to be ready
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=300s
```

#### Step 6: Build and Push Docker Images
```bash
# Get ECR URLs from Terraform outputs
ECR_BACKEND=$(terraform output -raw ecr_backend_repository_url)
ECR_FRONTEND=$(terraform output -raw ecr_frontend_repository_url)
ECR_ML_SERVICE=$(terraform output -raw ecr_ml_service_repository_url)

# Login to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin $(echo $ECR_BACKEND | cut -d'/' -f1)

# Build and push backend
cd ../../backend
docker build -t $ECR_BACKEND:latest .
docker push $ECR_BACKEND:latest

# Build and push frontend
cd ../frontend
docker build -t $ECR_FRONTEND:latest .
docker push $ECR_FRONTEND:latest

# Build and push ML service
cd ../ml_service
docker build -t $ECR_ML_SERVICE:latest .
docker push $ECR_ML_SERVICE:latest
```

#### Step 7: Update Kubernetes Manifests
```bash
cd ../infra/k8s

# Update image references
sed -i "s|<BACKEND_IMAGE>|${ECR_BACKEND}:latest|g" backend.yaml
sed -i "s|<FRONTEND_IMAGE>|${ECR_FRONTEND}:latest|g" frontend.yaml
sed -i "s|<ML_SERVICE_IMAGE>|${ECR_ML_SERVICE}:latest|g" ml_service.yaml
```

#### Step 8: Deploy to Kubernetes
```bash
# Apply all manifests
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
kubectl apply -f ml_service.yaml
kubectl apply -f ingress.yaml
kubectl apply -f monitoring.yaml

# Wait for deployments
kubectl rollout status deployment/backend -n ai-captioning
kubectl rollout status deployment/frontend -n ai-captioning
kubectl rollout status deployment/ml-service -n ai-captioning
```

#### Step 9: Configure Jenkins
```bash
# Get Jenkins IP
JENKINS_IP=$(cd ../terraform && terraform output -raw jenkins_public_ip)

# Wait for Jenkins to be ready (takes ~5 minutes after EC2 launch)
sleep 300

# Get initial admin password
ssh -i ~/.ssh/ai-captioning-key.pem ubuntu@$JENKINS_IP 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword'

# Access Jenkins at: http://<JENKINS_IP>:8080
echo "Jenkins URL: http://$JENKINS_IP:8080"
```

#### Step 10: Configure Monitoring
```bash
# Get Monitoring server IP
MONITORING_IP=$(cd ../terraform && terraform output -raw monitoring_public_ip)

# Access Grafana
echo "Grafana URL: http://$MONITORING_IP:3000"
echo "Default credentials: admin/admin"

# Access Prometheus
echo "Prometheus URL: http://$MONITORING_IP:9090"
```

#### Step 11: Run Ansible Configuration
```bash
cd ../../ansible

# Update inventory with actual IPs
sed -i "s|JENKINS_PUBLIC_IP|${JENKINS_IP}|g" inventory/production
sed -i "s|MONITORING_PUBLIC_IP|${MONITORING_IP}|g" inventory/production

# Run post-deployment playbook
ansible-playbook -i inventory/production playbooks/post-deploy.yml
```

## 🔧 Jenkins Pipeline Setup

### 1. Create Jenkins Pipeline Job

1. Access Jenkins: `http://<JENKINS_IP>:8080`
2. Install initial plugins
3. Create new item → Pipeline
4. Name: `ai-captioning-pipeline`
5. Configure:
   - Pipeline Definition: Pipeline script from SCM
   - SCM: Git
   - Repository URL: Your repository URL
   - Script Path: `Jenkinsfile`

### 2. Configure Jenkins Credentials

Add these credentials in Jenkins (Manage Jenkins → Credentials):

1. **AWS Credentials**
   - ID: `aws-credentials`
   - Type: AWS Credentials
   - Access Key ID: Your AWS Access Key
   - Secret Access Key: Your AWS Secret Key

2. **AWS Account ID**
   - ID: `aws-account-id`
   - Type: Secret text
   - Secret: Your AWS Account ID

3. **GitHub Credentials** (if private repo)
   - ID: `github-credentials`
   - Type: Username with password
   - Username: Your GitHub username
   - Password: Your GitHub token

### 3. Run the Pipeline

1. Click "Build Now"
2. Monitor the pipeline stages
3. View console output for details

## 📊 Monitoring Setup

### Grafana Dashboards

1. Access Grafana: `http://<MONITORING_IP>:3000`
2. Login: admin/admin (change on first login)
3. Add Prometheus data source:
   - URL: `http://prometheus:9090`
4. Import dashboards:
   - Kubernetes Cluster Monitoring: Dashboard ID 3119
   - FastAPI Monitoring: Dashboard ID 16110
   - Node Exporter: Dashboard ID 1860

### Prometheus Targets

Access Prometheus: `http://<MONITORING_IP>:9090`

Configured targets:
- Backend pods: `backend:8000/metrics`
- ML Service pods: `ml-service:8000/metrics`
- Kubernetes metrics: via kube-state-metrics
- Node metrics: via node-exporter

## 🔍 Verification and Testing

### Check Infrastructure
```bash
# Check all Terraform resources
cd infra/terraform
terraform show

# Verify AWS resources
aws eks list-clusters
aws s3 ls
aws dynamodb list-tables
aws ecr describe-repositories
```

### Check Kubernetes
```bash
# Get all resources
kubectl get all -n ai-captioning

# Check pod logs
kubectl logs -f deployment/backend -n ai-captioning
kubectl logs -f deployment/frontend -n ai-captioning
kubectl logs -f deployment/ml-service -n ai-captioning

# Check ingress
kubectl get ingress -n ai-captioning

# Check HPA status
kubectl get hpa -n ai-captioning
```

### Test Application
```bash
# Get frontend URL
FRONTEND_URL=$(kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

# Test frontend
curl http://$FRONTEND_URL

# Test backend health
kubectl exec -n ai-captioning deployment/backend -- curl http://localhost:8000/health

# Test ML service health
kubectl exec -n ai-captioning deployment/ml-service -- curl http://localhost:8000/health
```

## 🛠️ Maintenance and Operations

### Update Application

#### Using Jenkins Pipeline (Automated)
```bash
# Just push to the repository
git add .
git commit -m "Update application"
git push

# Jenkins will automatically:
# 1. Build new Docker images
# 2. Push to ECR
# 3. Update Kubernetes deployments
```

#### Manual Update
```bash
# Build new images
docker build -t $ECR_BACKEND:v2 backend/
docker push $ECR_BACKEND:v2

# Update deployment
kubectl set image deployment/backend backend=$ECR_BACKEND:v2 -n ai-captioning

# Check rollout status
kubectl rollout status deployment/backend -n ai-captioning
```

### Scale Applications
```bash
# Manual scaling
kubectl scale deployment backend --replicas=5 -n ai-captioning

# Auto-scaling is configured via HPA
kubectl get hpa -n ai-captioning
```

### View Logs
```bash
# Application logs
kubectl logs -f deployment/backend -n ai-captioning
kubectl logs -f deployment/ml-service -n ai-captioning

# Previous pod logs
kubectl logs -p <pod-name> -n ai-captioning

# All pods logs
kubectl logs -f deployment/backend -n ai-captioning --all-containers=true
```

### Monitoring and Alerts
```bash
# Check metrics in Prometheus
# http://<MONITORING_IP>:9090

# View dashboards in Grafana
# http://<MONITORING_IP>:3000

# Check pod metrics
kubectl top pods -n ai-captioning

# Check node metrics
kubectl top nodes
```

## 🔐 Security Best Practices

1. **Secrets Management**
   - Store sensitive data in Kubernetes Secrets
   - Use AWS Secrets Manager for production
   - Rotate credentials regularly

2. **Network Security**
   - Use security groups properly
   - Implement network policies in Kubernetes
   - Use private subnets for EKS nodes

3. **Image Security**
   - Scan images for vulnerabilities
   - Use minimal base images
   - Keep images updated

4. **Access Control**
   - Use IAM roles for service accounts
   - Implement RBAC in Kubernetes
   - Limit SSH access to instances

## 🚨 Troubleshooting

### Pods Not Starting
```bash
# Check pod status
kubectl get pods -n ai-captioning

# Describe pod for events
kubectl describe pod <pod-name> -n ai-captioning

# Check logs
kubectl logs <pod-name> -n ai-captioning
```

### Cannot Access Application
```bash
# Check service
kubectl get svc -n ai-captioning

# Check ingress
kubectl get ingress -n ai-captioning
kubectl describe ingress -n ai-captioning

# Check security groups
aws ec2 describe-security-groups
```

### Jenkins Build Failing
```bash
# Check Jenkins logs
ssh ubuntu@<JENKINS_IP> 'sudo tail -f /var/log/jenkins/jenkins.log'

# Check Docker on Jenkins
ssh ubuntu@<JENKINS_IP> 'docker ps'

# Verify kubectl access
ssh ubuntu@<JENKINS_IP> 'kubectl get nodes'
```

### Monitoring Not Working
```bash
# Check Prometheus
curl http://<MONITORING_IP>:9090/-/healthy

# Check Grafana
curl http://<MONITORING_IP>:3000/api/health

# Check containers
ssh ubuntu@<MONITORING_IP> 'docker ps'
```

## 🧹 Cleanup

### Destroy Everything
```bash
# WARNING: This will delete all resources!

# Delete Kubernetes resources
kubectl delete namespace ai-captioning
kubectl delete -f infra/k8s/

# Destroy Terraform infrastructure
cd infra/terraform
terraform destroy -auto-approve

# Clean up Docker images
docker system prune -a
```

### Delete Specific Components
```bash
# Delete only Kubernetes apps
kubectl delete -f infra/k8s/backend.yaml
kubectl delete -f infra/k8s/frontend.yaml
kubectl delete -f infra/k8s/ml_service.yaml

# Delete specific Terraform resources
cd infra/terraform
terraform destroy -target=aws_instance.jenkins
terraform destroy -target=aws_instance.monitoring
```

## 📞 Support and Contact

For issues or questions:
- Check logs: `kubectl logs -n ai-captioning`
- Review documentation in `/docs`
- View logs in Grafana dashboards
- Check Prometheus metrics

## 📚 Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Ansible Documentation](https://docs.ansible.com/)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)

## ✅ Success Criteria

Your deployment is successful when:

- ✅ All Terraform resources are created
- ✅ EKS cluster is running with nodes
- ✅ All pods are in "Running" state
- ✅ Frontend is accessible via LoadBalancer URL
- ✅ Backend health endpoint returns 200
- ✅ ML Service health endpoint returns 200
- ✅ Jenkins is accessible and pipeline runs successfully
- ✅ Grafana shows metrics from all pods
- ✅ Prometheus shows all targets as "UP"
- ✅ Image upload and captioning works end-to-end

## 🎉 Congratulations!

You now have a fully functional, production-ready AI Captioning application with:
- Container orchestration (Kubernetes)
- Infrastructure as Code (Terraform)
- CI/CD pipeline (Jenkins)
- Configuration management (Ansible)
- Comprehensive monitoring (Prometheus + Grafana)
- Auto-scaling and high availability
- Security best practices

---

**Last Updated**: October 2025
**Version**: 1.0.0
