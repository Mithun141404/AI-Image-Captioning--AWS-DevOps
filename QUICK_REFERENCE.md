# Quick Reference Guide - AI Captioning DevOps

## 🚀 Quick Commands

### Deployment
```bash
# Complete automated deployment
./scripts/deploy.sh

# Or step by step:
cd infra/terraform && terraform apply -auto-approve
aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks
kubectl apply -f infra/k8s/
```

### Docker Commands
```bash
# Build all images locally
docker-compose build

# Run locally
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all
docker-compose down
```

### Kubernetes Commands
```bash
# Get all resources
kubectl get all -n ai-captioning

# Get pods
kubectl get pods -n ai-captioning

# Get services
kubectl get svc -n ai-captioning

# Get logs
kubectl logs -f deployment/backend -n ai-captioning
kubectl logs -f deployment/ml-service -n ai-captioning

# Describe pod (for troubleshooting)
kubectl describe pod <pod-name> -n ai-captioning

# Execute command in pod
kubectl exec -it <pod-name> -n ai-captioning -- /bin/bash

# Port forward for local testing
kubectl port-forward svc/backend 8000:8000 -n ai-captioning
kubectl port-forward svc/frontend 3000:80 -n ai-captioning

# Scale deployment
kubectl scale deployment backend --replicas=5 -n ai-captioning

# Restart deployment
kubectl rollout restart deployment/backend -n ai-captioning

# Check rollout status
kubectl rollout status deployment/backend -n ai-captioning

# Rollback deployment
kubectl rollout undo deployment/backend -n ai-captioning

# Check HPA
kubectl get hpa -n ai-captioning

# Check ingress
kubectl get ingress -n ai-captioning
```

### Terraform Commands
```bash
cd infra/terraform

# Initialize
terraform init

# Plan
terraform plan

# Apply
terraform apply -auto-approve

# Show current state
terraform show

# List resources
terraform state list

# Get outputs
terraform output

# Destroy specific resource
terraform destroy -target=aws_instance.jenkins

# Destroy everything
terraform destroy -auto-approve
```

### Ansible Commands
```bash
cd ansible

# Check connectivity
ansible all -i inventory/production -m ping

# Run playbook
ansible-playbook -i inventory/production playbooks/site.yml

# Run specific role
ansible-playbook -i inventory/production playbooks/site.yml --tags docker

# Dry run
ansible-playbook -i inventory/production playbooks/site.yml --check

# Verbose output
ansible-playbook -i inventory/production playbooks/site.yml -vvv
```

### AWS CLI Commands
```bash
# EKS
aws eks list-clusters
aws eks describe-cluster --name ai-captioning-eks
aws eks update-kubeconfig --name ai-captioning-eks --region ap-south-1

# ECR
aws ecr describe-repositories
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.ap-south-1.amazonaws.com

# EC2
aws ec2 describe-instances --filters "Name=tag:Name,Values=ai-captioning*"
aws ec2 describe-security-groups

# S3
aws s3 ls
aws s3 ls s3://krisghhhh

# DynamoDB
aws dynamodb list-tables
aws dynamodb describe-table --table-name krissssghhhh
aws dynamodb scan --table-name krissssghhhh
```

### Jenkins Commands
```bash
# Access Jenkins server
ssh -i ~/.ssh/ai-captioning-key.pem ubuntu@<JENKINS_IP>

# Get initial password
ssh ubuntu@<JENKINS_IP> 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword'

# Check Jenkins service
ssh ubuntu@<JENKINS_IP> 'sudo systemctl status jenkins'

# Restart Jenkins
ssh ubuntu@<JENKINS_IP> 'sudo systemctl restart jenkins'

# View Jenkins logs
ssh ubuntu@<JENKINS_IP> 'sudo tail -f /var/log/jenkins/jenkins.log'
```

### Monitoring Commands
```bash
# Access Grafana
http://<MONITORING_IP>:3000
# Default: admin/admin

# Access Prometheus
http://<MONITORING_IP>:9090

# Check monitoring containers
ssh ubuntu@<MONITORING_IP> 'docker ps'

# View Prometheus logs
ssh ubuntu@<MONITORING_IP> 'docker logs prometheus'

# View Grafana logs
ssh ubuntu@<MONITORING_IP> 'docker logs grafana'

# Restart monitoring stack
ssh ubuntu@<MONITORING_IP> 'cd /opt/monitoring && docker compose restart'
```

## 🔍 Troubleshooting Quick Fixes

### Pod Won't Start
```bash
# Check events
kubectl get events -n ai-captioning --sort-by='.lastTimestamp'

# Check pod details
kubectl describe pod <pod-name> -n ai-captioning

# Check logs
kubectl logs <pod-name> -n ai-captioning

# Delete and recreate
kubectl delete pod <pod-name> -n ai-captioning
```

### Image Pull Error
```bash
# Check ECR login
aws ecr get-login-password --region ap-south-1

# Verify image exists
aws ecr describe-images --repository-name ai-captioning-backend

# Update deployment
kubectl set image deployment/backend backend=<new-image> -n ai-captioning
```

### Service Not Accessible
```bash
# Check service
kubectl get svc -n ai-captioning
kubectl describe svc frontend -n ai-captioning

# Check endpoints
kubectl get endpoints -n ai-captioning

# Check security groups
aws ec2 describe-security-groups --filters "Name=tag:Name,Values=*ai-captioning*"
```

### High CPU/Memory
```bash
# Check resource usage
kubectl top pods -n ai-captioning
kubectl top nodes

# Check HPA
kubectl get hpa -n ai-captioning

# Scale manually
kubectl scale deployment backend --replicas=10 -n ai-captioning
```

## 📊 Monitoring Queries

### Prometheus Queries
```promql
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# CPU usage
container_cpu_usage_seconds_total

# Memory usage
container_memory_usage_bytes

# Pod count
kube_deployment_status_replicas{namespace="ai-captioning"}
```

## 🔐 Important Files

### Configuration Files
- `infra/terraform/main.tf` - Infrastructure definition
- `infra/k8s/*.yaml` - Kubernetes manifests
- `Jenkinsfile` - CI/CD pipeline
- `ansible/playbooks/site.yml` - Ansible automation
- `docker-compose.yml` - Local development

### Secrets/Credentials Locations
- Jenkins initial password: `/var/lib/jenkins/secrets/initialAdminPassword`
- AWS credentials: `~/.aws/credentials`
- Kubernetes config: `~/.kube/config`
- SSH keys: `~/.ssh/`

## 📝 Important URLs

Replace `<IP>` with actual IP addresses from Terraform outputs:

- Jenkins: `http://<JENKINS_IP>:8080`
- Grafana: `http://<MONITORING_IP>:3000`
- Prometheus: `http://<MONITORING_IP>:9090`
- Frontend: `http://<FRONTEND_LB>`

## 🎯 Common Tasks

### Update Application
```bash
# Build new image
docker build -t <ecr-url>:v2 .

# Push to ECR
docker push <ecr-url>:v2

# Update deployment
kubectl set image deployment/backend backend=<ecr-url>:v2 -n ai-captioning
```

### Add New Environment Variable
```bash
# Edit ConfigMap
kubectl edit configmap backend-config -n ai-captioning

# Or update the YAML and apply
kubectl apply -f infra/k8s/backend.yaml

# Restart pods to pick up changes
kubectl rollout restart deployment/backend -n ai-captioning
```

### Check Application Health
```bash
# Backend
kubectl exec -n ai-captioning deployment/backend -- curl http://localhost:8000/health

# ML Service
kubectl exec -n ai-captioning deployment/ml-service -- curl http://localhost:8000/health

# Frontend
FRONTEND_URL=$(kubectl get svc frontend -n ai-captioning -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
curl $FRONTEND_URL
```

### View Real-time Logs
```bash
# All backend pods
kubectl logs -f -l app=backend -n ai-captioning

# Specific pod
kubectl logs -f <pod-name> -n ai-captioning

# Previous container logs
kubectl logs -p <pod-name> -n ai-captioning
```

## 🚨 Emergency Commands

### Rollback Deployment
```bash
kubectl rollout undo deployment/backend -n ai-captioning
kubectl rollout undo deployment/backend --to-revision=2 -n ai-captioning
```

### Force Delete Pod
```bash
kubectl delete pod <pod-name> --grace-period=0 --force -n ai-captioning
```

### Drain Node for Maintenance
```bash
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data
kubectl uncordon <node-name>
```

### Emergency Scale Down
```bash
kubectl scale deployment --all --replicas=0 -n ai-captioning
```

## 💡 Tips

1. **Always check logs first**: `kubectl logs -f deployment/<name> -n ai-captioning`
2. **Use describe for events**: `kubectl describe pod <name> -n ai-captioning`
3. **Monitor resources**: `kubectl top pods -n ai-captioning`
4. **Check Grafana dashboards** for visual insights
5. **Use port-forward** for local debugging
6. **Keep terraform.tfstate** backed up
7. **Document any manual changes** made outside of IaC

## 📞 Getting Help

```bash
# Kubernetes help
kubectl explain pod
kubectl explain deployment.spec

# Terraform help
terraform -help
terraform -help plan

# Ansible help
ansible-playbook --help
ansible-doc <module-name>
```
