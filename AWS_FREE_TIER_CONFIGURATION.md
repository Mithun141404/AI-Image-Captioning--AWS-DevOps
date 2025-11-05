# AWS Free Tier Configuration for AI Captioning Application

## 🎯 Overview
This document ensures ALL AWS services are configured within **AWS Free Tier** limits to avoid charges.

---

## ✅ Current Configuration (Free Tier Compliant)

### 1. **EC2 Instances** ✅
**Free Tier Limit**: 750 hours/month of t2.micro (or t3.micro)

| Instance | Type | Monthly Hours | Status |
|----------|------|---------------|--------|
| Jenkins | t2.micro | ~750 | ✅ FREE |
| Monitoring (Grafana + Prometheus) | t2.micro | ~750 | ✅ FREE |
| **Total** | - | **1,500** | ⚠️ **Exceeds if both run 24/7** |

**Recommendation**: 
- Run only ONE EC2 at a time, OR
- Run each for 12 hours/day to stay under 750 hours/month combined
- **Current setup**: You'll be charged ~$8-10/month for the second t2.micro

**Cost Optimization**:
```bash
# Stop instances when not in use
aws ec2 stop-instances --instance-ids i-xxxxx
aws ec2 start-instances --instance-ids i-xxxxx
```

---

### 2. **EKS Cluster** ⚠️ **NOT FREE**
**Free Tier Limit**: NONE - EKS control plane costs $0.10/hour ($72/month)

**Current Configuration**:
- EKS Cluster: `ai-captioning-eks` → **$72/month**
- Node Group: 2x t2.micro instances → **$8-10/month** (beyond free tier)

**Total EKS Cost**: ~**$80-85/month**

**FREE ALTERNATIVE**: Use ECS Fargate (2000 GB-hours/month free)

---

### 3. **EBS Volumes (Storage)** ⚠️
**Free Tier Limit**: 30 GB of General Purpose (SSD) storage

**Current Configuration**:
- Jenkins EC2: 30 GB gp3 ✅ FREE
- Monitoring EC2: 50 GB gp3 ⚠️ **20 GB charged** (~$2/month)
- EKS Nodes: 2x 20 GB = 40 GB ⚠️ **10 GB charged** (~$1/month)

**Total Storage**: 120 GB (90 GB beyond free tier) → **~$9/month**

**Recommendation**: Reduce monitoring volume to 20 GB

---

### 4. **S3 Storage** ✅
**Free Tier Limit**: 
- 5 GB storage
- 20,000 GET requests
- 2,000 PUT requests

**Current Configuration**:
- Bucket: `krisghhhh`
- Expected usage: ~1-2 GB ✅ FREE

---

### 5. **DynamoDB** ✅
**Free Tier Limit**: 25 GB storage + 25 WCU + 25 RCU

**Current Configuration**:
- Table: `krissssghhhh`
- Expected usage: <1 GB ✅ FREE

---

### 6. **ECR (Container Registry)** ✅
**Free Tier Limit**: 500 MB storage for 12 months

**Current Configuration**:
- 3 repositories (backend, frontend, ml-service)
- Expected size: ~1-2 GB ⚠️ **$0.10/GB/month** → ~$0.15/month

---

### 7. **NAT Gateway** ⚠️ **NOT FREE**
**Free Tier Limit**: NONE

**Current Configuration**:
- 1 NAT Gateway → **$0.045/hour** = **~$32/month**
- Data processing: $0.045/GB

**Cost**: **~$35-40/month**

**FREE ALTERNATIVE**: Use NAT Instance (t2.micro) with Elastic IP

---

### 8. **Elastic IP** ✅/⚠️
**Free Tier Limit**: 1 EIP attached to running instance (FREE), unattached ($0.005/hour)

**Current Configuration**:
- 1 EIP for NAT Gateway → Part of NAT Gateway cost
- Jenkins & Monitoring use auto-assigned public IPs ✅ FREE

---

### 9. **Data Transfer** ⚠️
**Free Tier Limit**: 
- 100 GB/month outbound (first 12 months)
- Inbound: FREE

**Expected Usage**: 10-20 GB/month ✅ FREE

---

## 💰 Total Monthly Cost Breakdown

### Current Configuration
| Service | Monthly Cost |
|---------|--------------|
| EKS Control Plane | $72.00 |
| EKS Nodes (2x t2.micro beyond free tier) | $10.00 |
| NAT Gateway | $35.00 |
| Second EC2 (if both running 24/7) | $8.50 |
| EBS (90 GB beyond free tier) | $9.00 |
| ECR Storage | $0.15 |
| **TOTAL** | **~$134.65/month** |

---

## 🚀 FREE TIER OPTIMIZED ARCHITECTURE

### Option 1: Minimal Cost (~$0-5/month)
Replace EKS with **AWS ECS on Fargate** (Free Tier: 2000 GB-hours/month)

```yaml
Architecture:
  Compute: ECS Fargate (FREE for 2000 GB-hours)
  Load Balancer: Application Load Balancer (FREE for 750 hours)
  Storage: S3 + DynamoDB (FREE within limits)
  Registry: ECR (500 MB FREE, ~$0.15/month)
  CI/CD: GitHub Actions (FREE) or AWS CodePipeline (1 pipeline FREE)
  Monitoring: CloudWatch (FREE tier includes 10 metrics)
```

**Monthly Cost**: **~$0-5**

---

### Option 2: Keep EKS but Reduce Costs (~$75/month)
```yaml
Changes:
  - Remove NAT Gateway → Use NAT Instance (t2.micro) → Save $35/month
  - Reduce EKS nodes from 2 to 1 → Save $5/month
  - Reduce monitoring EBS from 50GB to 20GB → Save $3/month
  - Stop Jenkins when not in use → Save $8/month
```

**Monthly Cost**: **~$72/month** (EKS control plane only)

---

### Option 3: Fully Dockerized Local + AWS Storage Only (~$0/month)
```yaml
Architecture:
  Compute: Local Docker (FREE)
  Storage: S3 + DynamoDB (FREE within limits)
  CI/CD: GitHub Actions (FREE)
  Monitoring: Local Prometheus + Grafana (FREE)
```

**Monthly Cost**: **$0**

---

## 🎯 RECOMMENDED: Option 1 (ECS Fargate)

### Why ECS Fargate?
1. ✅ **2000 GB-hours FREE** (vs $72/month for EKS)
2. ✅ Serverless - no EC2 management
3. ✅ Auto-scaling included
4. ✅ Integrated with ALB, CloudWatch, ECR
5. ✅ Perfect for microservices

### Implementation Steps

1. **Create ECS Cluster (Fargate)**
```hcl
# infra/terraform/ecs.tf
resource "aws_ecs_cluster" "main" {
  name = "ai-captioning-cluster"
  
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "backend" {
  family                   = "ai-captioning-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "256"  # 0.25 vCPU (FREE TIER)
  memory                   = "512"  # 0.5 GB (FREE TIER)
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  
  container_definitions = jsonencode([{
    name  = "backend"
    image = "${aws_ecr_repository.backend.repository_url}:latest"
    portMappings = [{
      containerPort = 8000
      protocol      = "tcp"
    }]
    environment = [
      { name = "AWS_REGION", value = "ap-south-1" },
      { name = "S3_BUCKET", value = "krisghhhh" },
      { name = "DYNAMODB_TABLE", value = "krissssghhhh" }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        "awslogs-group"         = "/ecs/ai-captioning"
        "awslogs-region"        = "ap-south-1"
        "awslogs-stream-prefix" = "backend"
      }
    }
  }])
}

resource "aws_ecs_service" "backend" {
  name            = "backend-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = 1  # FREE TIER
  launch_type     = "FARGATE"
  
  network_configuration {
    subnets          = aws_subnet.private[*].id
    security_groups  = [aws_security_group.ecs.id]
    assign_public_ip = false
  }
  
  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 8000
  }
}
```

2. **Free Tier Calculation for ECS Fargate**
```
Fargate Free Tier: 2000 GB-hours/month

Backend:  0.5 GB RAM × 24 hours × 30 days = 360 GB-hours
Frontend: 0.5 GB RAM × 24 hours × 30 days = 360 GB-hours
ML Service: 1.0 GB RAM × 24 hours × 30 days = 720 GB-hours

Total: 1440 GB-hours/month → ✅ WITHIN FREE TIER
```

---

## 📋 Migration Checklist

### Immediate Actions (Keep Current Setup)
- [ ] Reduce monitoring EBS volume from 50GB to 20GB
- [ ] Configure auto-stop for Jenkins (evenings/weekends)
- [ ] Enable S3 lifecycle policies (delete old images after 30 days)
- [ ] Set up AWS Budget alerts at $10, $25, $50

### Long-term (Migrate to ECS Fargate)
- [ ] Create ECS cluster and task definitions
- [ ] Set up Application Load Balancer (FREE tier: 750 hours)
- [ ] Migrate Kubernetes deployments to ECS services
- [ ] Test ECS deployment
- [ ] Destroy EKS cluster (save $72/month)
- [ ] Replace NAT Gateway with NAT Instance (save $35/month)

---

## 🛡️ Cost Monitoring Setup

### 1. Enable AWS Cost Explorer
```bash
aws ce get-cost-and-usage \
  --time-period Start=2025-10-01,End=2025-10-31 \
  --granularity MONTHLY \
  --metrics "BlendedCost" \
  --group-by Type=DIMENSION,Key=SERVICE
```

### 2. Set Up Billing Alerts
```bash
# Create SNS topic for alerts
aws sns create-topic --name billing-alerts

# Subscribe your email
aws sns subscribe \
  --topic-arn arn:aws:sns:ap-south-1:653447837755:billing-alerts \
  --protocol email \
  --notification-endpoint your-email@example.com

# Create CloudWatch alarm
aws cloudwatch put-metric-alarm \
  --alarm-name billing-alert-50-usd \
  --alarm-description "Alert when charges exceed $50" \
  --metric-name EstimatedCharges \
  --namespace AWS/Billing \
  --statistic Maximum \
  --period 21600 \
  --evaluation-periods 1 \
  --threshold 50.0 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:ap-south-1:653447837755:billing-alerts
```

---

## 🔧 Quick Commands

### Stop All Resources (Save Money)
```powershell
# Stop EC2 instances
aws ec2 stop-instances --region ap-south-1 --instance-ids $(aws ec2 describe-instances --filters "Name=tag:Name,Values=ai-captioning-*" --query "Reservations[].Instances[].InstanceId" --output text)

# Scale down EKS node group
aws eks update-nodegroup-config --cluster-name ai-captioning-eks --nodegroup-name ai-captioning-node-group --scaling-config minSize=0,maxSize=0,desiredSize=0
```

### Start Resources
```powershell
# Start EC2 instances
aws ec2 start-instances --region ap-south-1 --instance-ids $(aws ec2 describe-instances --filters "Name=tag:Name,Values=ai-captioning-*" --query "Reservations[].Instances[].InstanceId" --output text)

# Scale up EKS node group
aws eks update-nodegroup-config --cluster-name ai-captioning-eks --nodegroup-name ai-captioning-node-group --scaling-config minSize=1,maxSize=4,desiredSize=2
```

---

## 📊 Service Comparison

| Feature | EKS (Current) | ECS Fargate (Recommended) | Docker Local |
|---------|---------------|---------------------------|--------------|
| **Cost** | ~$135/month | ~$0-5/month | $0 |
| **Free Tier** | ❌ No | ✅ Yes (2000 GB-hours) | ✅ Yes |
| **Auto-scaling** | ✅ Yes | ✅ Yes | ❌ No |
| **Management** | Complex | Simple | Very Simple |
| **Production Ready** | ✅ Yes | ✅ Yes | ❌ No |
| **CI/CD** | Jenkins ($8/mo) | GitHub Actions (Free) | GitHub Actions (Free) |

---

## 🎓 AWS Free Tier Limits Summary

| Service | Free Tier Limit | Duration |
|---------|----------------|----------|
| EC2 | 750 hours/month t2.micro | 12 months |
| EBS | 30 GB SSD | 12 months |
| S3 | 5 GB + 20K GET + 2K PUT | 12 months |
| DynamoDB | 25 GB + 25 RCU/WCU | Always Free |
| Lambda | 1M requests + 400K GB-seconds | Always Free |
| ECS Fargate | 2000 GB-hours | Always Free |
| CloudWatch | 10 metrics, 10 alarms | Always Free |
| ALB | 750 hours | 12 months |
| Data Transfer | 100 GB outbound | 12 months |

---

## ⚡ Next Steps

1. **Check Current Terraform Status** (it's still running)
2. **Decide on Architecture**:
   - Keep EKS → ~$135/month
   - Migrate to ECS Fargate → ~$0-5/month
   - Local Docker + AWS Storage → $0/month

3. **Implement Cost Controls**:
   - Set up billing alerts
   - Enable auto-stop for non-production hours
   - Reduce storage volumes

4. **Monitor Usage**:
   - Check AWS Cost Explorer daily
   - Review free tier usage limits
   - Set up budget notifications

---

## 📞 Support

For questions or issues:
- AWS Free Tier: https://aws.amazon.com/free/
- AWS Calculator: https://calculator.aws/
- AWS Support: https://console.aws.amazon.com/support/

---

**Last Updated**: October 24, 2025
**Configuration**: ap-south-1 (Mumbai)
**Account**: 653447837755
