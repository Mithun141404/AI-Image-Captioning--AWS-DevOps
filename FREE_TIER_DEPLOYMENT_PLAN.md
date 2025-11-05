# 🎯 FREE TIER DEPLOYMENT PLAN

## Executive Summary

**Current Situation:**
- ✅ Local Docker deployment: **RUNNING** (all services working)
- 🔄 AWS EKS deployment: **IN PROGRESS** (Terraform creating resources)
- 💰 Current AWS configuration: **~$135/month** (NOT FREE)

**Recommendation:**
- ⚠️ **STOP current EKS deployment** after completion
- ✅ **Migrate to ECS Fargate** → **$0/month** (Always Free)
- 💡 Keep local Docker for development

---

## 📊 Cost Breakdown

### Option 1: Current EKS Setup (NOT RECOMMENDED)
```
Monthly Costs:
├─ EKS Control Plane ........... $72.00
├─ 2x t2.micro nodes ........... $10.00
├─ NAT Gateway ................. $35.00
├─ Jenkins EC2 (t2.micro) ...... $8.50
├─ Monitoring EC2 (t2.micro) ... $8.50
├─ EBS Storage (90GB extra) .... $9.00
└─ ECR Storage ................. $0.15
                          ──────────────
TOTAL:                         $143.15/month
ANNUAL COST:                   $1,717.80/year
```

### Option 2: ECS Fargate (RECOMMENDED ✅)
```
Monthly Costs:
├─ ECS Fargate (1440 GB-hrs) .. $0.00 ✅ (FREE: 2000 GB-hrs)
├─ Application Load Balancer ... $0.00 ✅ (FREE: 750 hours)
├─ Jenkins EC2 (12 hrs/day) .... $0.00 ✅ (FREE: <750 hours)
├─ CloudWatch Monitoring ....... $0.00 ✅ (FREE: 10 metrics)
├─ EBS Storage (20 GB) ......... $0.00 ✅ (FREE: 30 GB)
└─ ECR Storage ................. $0.15
                          ──────────────
TOTAL:                         $0.15/month
ANNUAL COST:                   $1.80/year
```

**SAVINGS: $1,716/year (99.9% reduction)** 🎉

### Option 3: Local Docker Only (SIMPLEST)
```
Monthly Costs:
├─ Docker Local ................ $0.00 ✅
├─ S3 Storage (5 GB) ........... $0.00 ✅
├─ DynamoDB .................... $0.00 ✅
└─ ECR (optional) .............. $0.15
                          ──────────────
TOTAL:                         $0.00-0.15/month
ANNUAL COST:                   $0-1.80/year
```

---

## 🚀 Recommended Action Plan

### IMMEDIATE ACTIONS (Next 30 minutes)

#### 1. Wait for Terraform to Complete
Current status: EKS node group creating (12+ minutes elapsed)

```powershell
# Monitor progress
cd c:\ai-captioning-app_final-1\infra\terraform
$env:AWS_ACCESS_KEY_ID="AKIAZQJEGXA553KWN5VB"
$env:AWS_SECRET_ACCESS_KEY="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"
$env:AWS_DEFAULT_REGION="ap-south-1"

# Check terminal output
# Terminal ID: cd2983ee-9a1f-4013-9293-402b8444591f
```

Expected completion: ~15-20 minutes total (3-8 minutes remaining)

#### 2. Get Output Variables
```powershell
C:\terraform\terraform.exe output
```

You'll get:
- Jenkins Public IP
- Monitoring Public IP
- EKS Cluster Name
- ECR Repository URLs

#### 3. Test EKS Deployment (Optional - for learning)
```powershell
# Configure kubectl
aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks

# Check nodes
kubectl get nodes

# You'll see 2 t2.micro nodes (but this costs money!)
```

#### 4. **DECISION POINT** ⚠️

**Option A: Test EKS (costs ~$5 for a few hours)**
- Deploy to EKS
- Test Kubernetes
- Then destroy everything
- Learn K8s concepts

**Option B: Skip EKS, go straight to FREE ECS Fargate**
- Destroy EKS immediately
- Deploy to ECS Fargate
- Save $143/month from day 1

---

## 🎓 Learning Path Recommendations

### For Students/Learning
**Best Choice: Option A (Test EKS briefly)**

1. ✅ Deploy to EKS (test for 2-4 hours, costs ~$1-2)
2. ✅ Learn Kubernetes concepts
3. ✅ Test kubectl commands
4. ✅ Deploy your app
5. ✅ Take screenshots for documentation
6. ✅ Destroy EKS cluster
7. ✅ Migrate to ECS Fargate (FREE)

**Learning Value**: Worth $1-2 to understand enterprise K8s

### For Production/Long-term
**Best Choice: Option B (Skip to ECS Fargate)**

1. ✅ Destroy EKS immediately (avoid charges)
2. ✅ Deploy to ECS Fargate (FREE)
3. ✅ Run 24/7 at $0 cost
4. ✅ Add features
5. ✅ Learn AWS best practices

---

## 📋 Step-by-Step Migration to FREE TIER

### Phase 1: Test Current EKS (Optional, ~$1-2 cost)

```powershell
# 1. Configure kubectl (after Terraform completes)
aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks

# 2. Wait for nodes to be ready
kubectl get nodes
# Should show: 2 nodes in Ready state

# 3. Build and push images
cd c:\ai-captioning-app_final-1

# Authenticate to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 653447837755.dkr.ecr.ap-south-1.amazonaws.com

# Build and push backend
docker build -t 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest ./backend
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest

# Build and push frontend
docker build -t 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest ./frontend
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest

# Build and push ml-service
docker build -t 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest ./ml_service
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest

# 4. Deploy to Kubernetes
kubectl apply -f c:\ai-captioning-app_final-1\infra\k8s\

# 5. Check deployment
kubectl get pods
kubectl get svc

# 6. Get Load Balancer URL (takes 2-3 minutes)
kubectl get svc frontend-service
# Copy the EXTERNAL-IP

# 7. Test application
# Open browser: http://<EXTERNAL-IP>:3000

# 8. Test for 1-2 hours, take screenshots

# 9. DESTROY to avoid charges!
cd c:\ai-captioning-app_final-1\infra\terraform
C:\terraform\terraform.exe destroy -auto-approve
```

**Cost: ~$1-2 for 2 hours of testing**

---

### Phase 2: Deploy FREE ECS Fargate

```powershell
# 1. Navigate to Terraform directory
cd c:\ai-captioning-app_final-1\infra\terraform

# 2. Backup current main.tf
Copy-Item main.tf main.tf.eks.backup

# 3. Edit main.tf - Comment out EKS resources
# Open main.tf in VS Code
# Comment out (lines 245-329):
#   - aws_iam_role.eks_cluster
#   - aws_iam_role_policy_attachment.eks_cluster_policy
#   - aws_iam_role_policy_attachment.eks_vpc_resource_controller
#   - aws_iam_role.eks_nodes
#   - aws_iam_role_policy_attachment.eks_worker_node_policy
#   - aws_iam_role_policy_attachment.eks_cni_policy
#   - aws_iam_role_policy_attachment.eks_container_registry_policy
#   - aws_eks_cluster.main
#   - aws_eks_node_group.main

# 4. Uncomment ecs-fargate.tf
# Open ecs-fargate.tf in VS Code
# Remove /* at line 8 and */ at line 430

# 5. Plan the migration
C:\terraform\terraform.exe plan

# Expected changes:
# - Delete: 9 EKS resources
# - Create: 15 ECS resources (cluster, task definitions, services, ALB, etc.)

# 6. Apply changes
C:\terraform\terraform.exe apply -auto-approve

# 7. Wait for deployment (~5-10 minutes)

# 8. Get Application URL
C:\terraform\terraform.exe output alb_dns_name

# 9. Test application
$ALB_DNS = (C:\terraform\terraform.exe output -raw alb_dns_name)
Start-Process "http://$ALB_DNS"

# 10. Verify all services
curl "http://$ALB_DNS/api/health"
curl "http://$ALB_DNS/ml/health"

# 11. Check ECS services
aws ecs list-services --cluster ai-captioning-cluster
aws ecs describe-services --cluster ai-captioning-cluster --services ai-captioning-backend-service ai-captioning-frontend-service ai-captioning-ml-service-service
```

**Cost: $0/month (Always Free!)** ✅

---

### Phase 3: Optimize for Free Tier

```powershell
# 1. Remove NAT Gateway (saves $35/month)
# Edit main.tf, comment out aws_nat_gateway.main

# 2. Reduce Jenkins to 12 hours/day
# Create auto-stop Lambda function

# 3. Remove monitoring EC2
# Comment out aws_instance.monitoring in main.tf
# Use CloudWatch instead

# 4. Apply changes
C:\terraform\terraform.exe apply -auto-approve

# 5. Set up billing alerts
aws sns create-topic --name billing-alerts
aws sns subscribe --topic-arn arn:aws:sns:ap-south-1:653447837755:billing-alerts --protocol email --notification-endpoint your-email@example.com

aws cloudwatch put-metric-alarm `
  --alarm-name billing-alert-5-usd `
  --metric-name EstimatedCharges `
  --namespace AWS/Billing `
  --statistic Maximum `
  --period 21600 `
  --evaluation-periods 1 `
  --threshold 5.0 `
  --comparison-operator GreaterThanThreshold `
  --alarm-actions arn:aws:sns:ap-south-1:653447837755:billing-alerts
```

---

## 🎯 Final FREE TIER Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AWS FREE TIER                            │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Application Load Balancer (750 hrs FREE)              │ │
│  │  http://ai-captioning-alb-xxx.amazonaws.com            │ │
│  └────────────────┬───────────────┬──────────────────────┘ │
│                   │               │                         │
│       ┌───────────┴──────┐   ┌───┴──────────┐             │
│       │                  │   │               │             │
│  ┌────▼─────┐   ┌───────▼──┐ │  ┌──────────▼──────┐      │
│  │ Frontend │   │ Backend  │ │  │   ML Service    │      │
│  │ (Fargate)│   │ (Fargate)│ │  │   (Fargate)     │      │
│  │ 0.5 GB   │   │ 0.5 GB   │ │  │   1.0 GB        │      │
│  │ 360 hrs  │   │ 360 hrs  │ │  │   720 hrs       │      │
│  └──────────┘   └────┬─────┘ │  └────┬────────────┘      │
│                      │        │       │                    │
│                      ▼        │       ▼                    │
│                 ┌────────────┐│  ┌──────────┐             │
│                 │ DynamoDB   ││  │    S3    │             │
│                 │ (25 GB)    ││  │  (5 GB)  │             │
│                 │ FREE       ││  │  FREE    │             │
│                 └────────────┘│  └──────────┘             │
│                                │                           │
│  Total: 1440 GB-hours/month   │                           │
│  Free Tier: 2000 GB-hours     │                           │
│  Cost: $0/month ✅            │                           │
│                                │                           │
└────────────────────────────────┴──────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  Optional Services                           │
│                                                              │
│  Jenkins EC2 (12 hrs/day) ........ $0 (< 750 hrs)          │
│  CloudWatch Logs (7 days) ........ $0 (< 5 GB)             │
│  ECR Repositories ................ $0.15/month              │
│                                                              │
│  TOTAL MONTHLY COST: $0.15 ✅                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Comparison Table

| Feature | Local Docker | EKS | ECS Fargate |
|---------|-------------|-----|-------------|
| **Cost** | $0 | $135/mo | $0 |
| **Internet Required** | ❌ No | ✅ Yes | ✅ Yes |
| **24/7 Availability** | ❌ No | ✅ Yes | ✅ Yes |
| **Auto-scaling** | ❌ No | ✅ Yes | ✅ Yes |
| **Production Ready** | ❌ No | ✅ Yes | ✅ Yes |
| **Learning K8s** | ❌ No | ✅ Yes | ⚠️ Partial |
| **Free Tier** | ✅ Yes | ❌ No | ✅ Yes |
| **Setup Time** | 5 min | 30 min | 15 min |
| **Management** | Simple | Complex | Medium |
| **Best For** | Dev/Test | Enterprise | Startups |

---

## 💡 My Recommendation

### For Learning (University Project)
1. ✅ **Keep Local Docker** for development
2. ✅ **Test EKS for 2-4 hours** to learn Kubernetes (~$1-2)
3. ✅ **Deploy to ECS Fargate** for final demo ($0)
4. ✅ Document both architectures in your report

**Why?**
- Learn both EKS and ECS
- Minimal cost (<$5 total)
- Impressive resume/portfolio
- Real cloud experience

### For Production
1. ✅ **Skip EKS** entirely
2. ✅ **Deploy to ECS Fargate** immediately
3. ✅ Run 24/7 at $0 cost
4. ✅ Add features and scale as needed

---

## 🔧 Quick Commands Reference

### Check Current Costs
```powershell
aws ce get-cost-and-usage `
  --time-period Start=2025-10-01,End=2025-10-31 `
  --granularity MONTHLY `
  --metrics "BlendedCost" `
  --group-by Type=DIMENSION,Key=SERVICE
```

### Stop All EC2 Instances (Save Money)
```powershell
$instances = aws ec2 describe-instances --filters "Name=tag:Name,Values=ai-captioning-*" --query "Reservations[].Instances[].InstanceId" --output text
aws ec2 stop-instances --instance-ids $instances
```

### Destroy Everything (Clean Slate)
```powershell
cd c:\ai-captioning-app_final-1\infra\terraform
C:\terraform\terraform.exe destroy -auto-approve
```

---

## 📞 Next Steps

### Immediate (Right Now)
1. ⏳ Wait for Terraform to complete (3-8 min)
2. 📝 Review this FREE_TIER_DEPLOYMENT_PLAN.md
3. 🤔 Decide: Test EKS or skip to ECS?

### Short-term (Today)
1. 🏗️ Complete chosen deployment path
2. 🧪 Test application thoroughly
3. 📸 Take screenshots for documentation
4. 💰 Set up billing alerts

### Long-term (This Week)
1. 📚 Learn ECS/EKS concepts
2. 🔧 Optimize for free tier
3. 📊 Monitor costs daily
4. 🎓 Document for viva/presentation

---

## 📁 Important Files Created

1. **AWS_FREE_TIER_CONFIGURATION.md** - Detailed free tier limits
2. **MIGRATE_TO_FREE_TIER.md** - Step-by-step migration guide
3. **ecs-fargate.tf** - ECS Fargate Terraform config (commented)
4. **FREE_TIER_DEPLOYMENT_PLAN.md** - This file (overview)

---

## ⚠️ Important Reminders

1. **EKS costs money** even when idle ($72/month minimum)
2. **NAT Gateway costs money** ($35/month)
3. **ECS Fargate is FREE** (2000 GB-hours/month, always free)
4. **Set up billing alerts** before deploying anything
5. **Stop/destroy resources** when not in use

---

## 🎉 Success Criteria

Your deployment is successful when:
- [ ] Application accessible via URL
- [ ] All services running (frontend, backend, ml-service)
- [ ] Image upload working (S3)
- [ ] Captions saving (DynamoDB)
- [ ] AWS bill shows $0-5/month
- [ ] No unexpected charges
- [ ] Monitoring setup (CloudWatch or Grafana)
- [ ] CI/CD pipeline working (optional)

---

**Current Status**: ⏳ Waiting for Terraform to complete...
**Next Action**: Review this plan and decide your deployment strategy
**Estimated Time to FREE Deployment**: 30-60 minutes

Good luck! 🚀
