# 🎯 AI Captioning Application - Complete DevOps Implementation

<div align="center">

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Kubernetes](https://img.shields.io/badge/Kubernetes-EKS-326CE5?logo=kubernetes)
![Terraform](https://img.shields.io/badge/Terraform-IaC-7B42BC?logo=terraform)
![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?logo=jenkins)
![Ansible](https://img.shields.io/badge/Ansible-Automation-EE0000?logo=ansible)
![Prometheus](https://img.shields.io/badge/Prometheus-Monitoring-E6522C?logo=prometheus)
![Grafana](https://img.shields.io/badge/Grafana-Visualization-F46800?logo=grafana)

**A production-ready AI image captioning platform with full DevOps implementation**

</div>

---

## ✨ What You Get

This project provides a **complete, production-ready DevOps implementation** including:

- ✅ **3 Dockerized Microservices** (Backend, Frontend, ML Service)
- ✅ **Kubernetes (EKS) Orchestration** with auto-scaling
- ✅ **Terraform Infrastructure** (VPC, EKS, EC2, S3, DynamoDB, ECR)
- ✅ **Jenkins CI/CD Pipeline** with automated builds and deployments
- ✅ **Ansible Configuration Management** for server provisioning
- ✅ **Prometheus + Grafana** monitoring stack
- ✅ **Complete documentation** and automation scripts

## 🏗️ Architecture Overview

```
AWS Cloud
├── Jenkins Server (EC2) - CI/CD + Ansible
├── Monitoring Server (EC2) - Prometheus + Grafana
├── EKS Cluster
│   ├── Backend Pods (2-10, auto-scaled)
│   ├── Frontend Pods (2-5, auto-scaled)
│   └── ML Service Pods (1-5, auto-scaled)
├── S3 Bucket - Image storage
├── DynamoDB - Metadata storage
└── ECR - Container registry
```

## 🚀 Quick Start (Choose Your Path)

### Path 1: Automated Deployment (30-45 min)
```bash
git clone <repo-url>
cd ai-captioning-app_final-1
aws configure
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

**This automatically sets up EVERYTHING:**
- ✅ AWS Infrastructure (Terraform)
- ✅ Kubernetes Cluster (EKS)
- ✅ CI/CD Server (Jenkins)
- ✅ Monitoring (Prometheus + Grafana)
- ✅ Application Deployment

### Path 2: Local Development (5 min)
```bash
git clone <repo-url>
cd ai-captioning-app_final-1
docker-compose up -d
```

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

### Path 3: Manual Step-by-Step
See **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** for detailed walkthrough

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** | Complete deployment walkthrough with detailed steps |
| **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** | Quick commands, troubleshooting, common tasks |
| **[docs/](docs/)** | Team workflow, Git guide, onboarding |

## 🛠️ Technology Stack

### Application
- **Backend**: FastAPI (Python) with Prometheus metrics
- **Frontend**: React + Nginx with health checks
- **ML Service**: BLIP model (Hugging Face Transformers)

### DevOps
- **Containers**: Docker with multi-stage builds
- **Orchestration**: Kubernetes (Amazon EKS)
- **IaC**: Terraform for complete AWS infrastructure
- **CI/CD**: Jenkins with pipeline as code
- **Config Management**: Ansible playbooks and roles
- **Monitoring**: Prometheus + Grafana with custom dashboards
- **Cloud**: AWS (VPC, EKS, EC2, S3, DynamoDB, ECR)

## 📁 Project Structure

```
ai-captioning-app_final-1/
├── backend/              # FastAPI microservice
├── frontend/             # React application
├── ml_service/           # ML inference service
├── infra/
│   ├── terraform/        # Complete AWS infrastructure
│   │   ├── main.tf       # VPC, EKS, EC2, S3, DynamoDB
│   │   ├── variables.tf  # Configuration
│   │   └── scripts/      # Jenkins & monitoring setup
│   └── k8s/              # Kubernetes manifests
│       ├── backend.yaml  # Deployment + Service + HPA
│       ├── frontend.yaml # Deployment + Service + HPA
│       ├── ml_service.yaml
│       ├── ingress.yaml  # NGINX ingress
│       └── monitoring.yaml
├── ansible/              # Configuration management
│   ├── playbooks/        # Automation playbooks
│   └── roles/            # Common, Docker, etc.
├── scripts/
│   └── deploy.sh         # One-command deployment
├── Jenkinsfile           # CI/CD pipeline definition
├── docker-compose.yml    # Local development
├── DEPLOYMENT_GUIDE.md   # Complete guide
└── QUICK_REFERENCE.md    # Quick commands
```

## 🎯 Key Features

### DevOps Implementation
- ✅ **Infrastructure as Code**: Everything defined in Terraform
- ✅ **Continuous Integration**: Automated builds on Git push
- ✅ **Continuous Deployment**: Auto-deploy to Kubernetes
- ✅ **Auto-Scaling**: HPA based on CPU/memory metrics
- ✅ **Health Checks**: Liveness and readiness probes
- ✅ **Monitoring**: Real-time metrics and dashboards
- ✅ **High Availability**: Multi-replica deployments with load balancing
- ✅ **Security**: Non-root containers, secrets management, security groups
- ✅ **Rollback**: Easy deployment rollback capability

### Application Features
- 🖼️ **Image Upload**: From files or camera
- 🤖 **AI Captioning**: BLIP model integration
- 🔊 **Text-to-Speech**: Audio generation
- 📝 **Quiz Generation**: Interactive learning
- 📊 **Dashboard**: Analytics and history

## 🚢 Deployment Stages

The automated deployment script handles:

1. **Infrastructure Setup** (Terraform)
   - VPC with public/private subnets
   - EKS cluster with node groups
   - EC2 instances (Jenkins, Monitoring)
   - S3, DynamoDB, ECR repositories

2. **Container Build & Push**
   - Build Docker images for all services
   - Push to Amazon ECR
   - Tag with version numbers

3. **Kubernetes Deployment**
   - Apply all K8s manifests
   - Configure ingress controller
   - Set up auto-scaling

4. **CI/CD Setup**
   - Configure Jenkins server
   - Install required plugins
   - Set up pipeline

5. **Monitoring Setup**
   - Deploy Prometheus
   - Configure Grafana
   - Import dashboards

6. **Configuration Management**
   - Run Ansible playbooks
   - Configure servers
   - Verify deployment

## 📊 Monitoring

### Access Points
- **Grafana**: `http://<MONITORING_IP>:3000` (admin/admin)
- **Prometheus**: `http://<MONITORING_IP>:9090`
- **Jenkins**: `http://<JENKINS_IP>:8080`

### Metrics Collected
- Application performance (requests, latency, errors)
- Kubernetes resources (pods, nodes, deployments)
- Infrastructure metrics (CPU, memory, disk, network)
- ML service performance (inference time)

### Pre-configured Dashboards
1. Kubernetes Cluster Overview
2. Application Performance
3. ML Service Metrics
4. Infrastructure Monitoring

## 🔐 Security

- **Container Security**: Non-root users, minimal images
- **Network Security**: VPC with private subnets, security groups
- **Secrets Management**: Kubernetes secrets, AWS Secrets Manager ready
- **Access Control**: IAM roles, RBAC in Kubernetes
- **Image Scanning**: ECR vulnerability scanning enabled

## 🧪 Testing & Verification

### Check Infrastructure
```bash
terraform show
aws eks list-clusters
kubectl get nodes
```

### Check Applications
```bash
kubectl get all -n ai-captioning
kubectl logs -f deployment/backend -n ai-captioning
```

### Test Endpoints
```bash
# Frontend
FRONTEND_URL=$(kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
curl $FRONTEND_URL

# Backend health
kubectl exec -n ai-captioning deployment/backend -- curl http://localhost:8000/health
```

## 🔄 CI/CD Pipeline

The Jenkins pipeline automatically:

1. **Build** - Docker images for all services
2. **Scan** - Security vulnerability scanning
3. **Push** - Images to ECR with versioning
4. **Deploy** - Update Kubernetes deployments
5. **Test** - Run smoke tests
6. **Notify** - Success/failure notifications

**Trigger**: Push to repository or manual build

## 📈 Scaling

### Auto-Scaling (HPA)
- Backend: 2-10 pods (70% CPU, 80% memory)
- Frontend: 2-5 pods (70% CPU)
- ML Service: 1-5 pods (60% CPU, 75% memory)

### Manual Scaling
```bash
kubectl scale deployment backend --replicas=5 -n ai-captioning
```

## 🛠️ Common Operations

### View Logs
```bash
kubectl logs -f deployment/backend -n ai-captioning
```

### Update Application
```bash
# Push code → Jenkins automatically builds & deploys
git push origin main

# Or manually:
kubectl set image deployment/backend backend=<new-image> -n ai-captioning
```

### Rollback
```bash
kubectl rollout undo deployment/backend -n ai-captioning
```

### Access Services
```bash
# Port forward for debugging
kubectl port-forward svc/backend 8000:8000 -n ai-captioning
```

## 🧹 Cleanup

```bash
# Destroy everything
cd infra/terraform
terraform destroy -auto-approve

# Or just Kubernetes resources
kubectl delete namespace ai-captioning
```

## 🚨 Troubleshooting

### Quick Fixes

| Issue | Solution |
|-------|----------|
| Pods not starting | `kubectl describe pod <name> -n ai-captioning` |
| Can't access app | Check ingress: `kubectl get ingress -n ai-captioning` |
| Build failing | Check Jenkins logs: `ssh ubuntu@<IP> 'sudo tail -f /var/log/jenkins/jenkins.log'` |
| Metrics missing | Check Prometheus targets: `http://<IP>:9090/targets` |

See **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** for more troubleshooting tips.

## ✅ Success Criteria

Your deployment is successful when:

- ✅ All Terraform resources created
- ✅ EKS cluster running with nodes
- ✅ All pods in "Running" state
- ✅ Frontend accessible via LoadBalancer
- ✅ Health endpoints return 200 OK
- ✅ Jenkins pipeline runs successfully
- ✅ Grafana shows metrics
- ✅ Application works end-to-end

## 🎓 What You'll Learn

This project demonstrates:
- Container orchestration with Kubernetes
- Infrastructure as Code with Terraform
- CI/CD pipeline implementation
- Configuration management with Ansible
- Monitoring and observability
- Cloud architecture (AWS)
- DevOps best practices
- Production deployment strategies

## 📞 Support

- **Documentation**: Check deployment guides
- **Logs**: `kubectl logs -n ai-captioning`
- **Monitoring**: Grafana dashboards
- **Events**: `kubectl get events -n ai-captioning`

## 🏆 Production-Ready Features

- ✅ High availability with load balancing
- ✅ Auto-scaling based on metrics
- ✅ Comprehensive monitoring
- ✅ Automated CI/CD
- ✅ Infrastructure as Code
- ✅ Security best practices
- ✅ Disaster recovery capabilities
- ✅ Complete documentation

## 📝 License

MIT License

---

**Made with ❤️ and DevOps best practices**

**Ready to deploy? Start with:** `./scripts/deploy.sh`

**Questions?** Read **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** for detailed instructions.
