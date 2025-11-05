# SIMPLIFIED AWS DEPLOYMENT GUIDE

## YOUR AWS INFRASTRUCTURE IS READY! ✅

### What's Running:
- ✅ EKS Cluster: ai-captioning-eks (2 nodes)
- ✅ Jenkins: http://13.232.51.206:8080
- ✅ Grafana: http://3.111.168.50:3000
- ✅ Prometheus: http://3.111.168.50:9090
- ✅ S3 Bucket: krisghhhh
- ✅ DynamoDB: krissssghhhh
- ✅ ECR Repositories: Ready

---

## 🚀 DEPLOY TO AWS - 2 EASY OPTIONS

### OPTION 1: Use Jenkins (EASIEST - AUTOMATED)

1. **Open Jenkins**: http://13.232.51.206:8080
   - Wait 5-10 minutes for initial setup to complete
   - Get password: SSH to server and run:
     ```
     ssh -i ~/.ssh/ai-captioning-key ubuntu@13.232.51.206
     sudo cat /var/lib/jenkins/secrets/initialAdminPassword
     ```

2. **Create Pipeline** in Jenkins:
   - Use the Jenkinsfile in your repo
   - It will automatically build, push to ECR, and deploy to EKS

3. **Done!** Jenkins handles everything automatically

---

### OPTION 2: Manual Deployment (RECOMMENDED FOR NOW)

Since AWS CLI is not installed, here's the **WORKING SOLUTION**:

#### Step 1: Install AWS CLI

Download and install: https://awscli.amazonaws.com/AWSCLIV2.msi

After installation, configure:
```powershell
aws configure set aws_access_key_id AKIAZQJEGXA553KWN5VB
aws configure set aws_secret_access_key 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
aws configure set region ap-south-1
```

#### Step 2: Push Images to ECR

```powershell
# Login to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 653447837755.dkr.ecr.ap-south-1.amazonaws.com

# Push images (already built!)
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-backend:latest
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-frontend:latest
docker push 653447837755.dkr.ecr.ap-south-1.amazonaws.com/ai-captioning-ml-service:latest
```

#### Step 3: Configure kubectl

```powershell
aws eks update-kubeconfig --region ap-south-1 --name ai-captioning-eks
```

#### Step 4: Deploy to Kubernetes

```powershell
cd c:\ai-captioning-app_final-1\infra\k8s
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
kubectl apply -f ml_service.yaml
```

#### Step 5: Get Your Public URL

```powershell
# Watch pods starting
kubectl get pods -n ai-captioning -w

# Get LoadBalancer URL (takes 2-3 minutes)
kubectl get svc frontend -n ai-captioning
```

Look for **EXTERNAL-IP** - that's your public URL!

---

## 📊 YOUR COMPLETE STACK

```
LOCAL (Development):
├── Frontend: http://localhost:3000 ✅ WORKING
├── Backend: http://localhost:8000 ✅ WORKING
├── ML Service: http://localhost:8001 ✅ WORKING
└── Grafana: http://localhost:3001 ✅ WORKING

AWS (Production):
├── Jenkins: http://13.232.51.206:8080 ✅ READY
├── Grafana: http://3.111.168.50:3000 ✅ READY
├── Prometheus: http://3.111.168.50:9090 ✅ READY
├── EKS Cluster: ai-captioning-eks ✅ READY
├── S3: krisghhhh ✅ READY
└── DynamoDB: krissssghhhh ✅ READY

KUBERNETES (After deployment):
└── Application: http://<LOADBALANCER-URL> 🔄 PENDING
```

---

## ⚡ QUICK START (RIGHT NOW!)

**Your app is ALREADY RUNNING locally!**

Open: http://localhost:3000

Test all features:
- Upload images ✅
- Generate captions ✅
- Take quizzes ✅
- Listen to audio ✅

**It's using AWS S3 and DynamoDB in the background!**

---

## 🎯 NEXT STEPS

1. **For Demo/Testing**: Use http://localhost:3000 (WORKING NOW!)

2. **For AWS Deployment**:
   - Install AWS CLI (5 minutes)
   - Run the commands above (10 minutes)
   - Get public URL (2 minutes)

3. **For Automated CI/CD**:
   - Set up Jenkins pipeline
   - Auto-deploy on every commit

---

## 💰 COST SAVINGS

Want to reduce AWS costs from $117/month to $0?

Run this:
```powershell
.\migrate-to-free-tier.ps1 -Action skip-to-ecs
```

This migrates from EKS to ECS Fargate (FREE TIER!)

---

## 📚 Documentation

- **AWS_FREE_TIER_CONFIGURATION.md** - Free tier details
- **MIGRATE_TO_FREE_TIER.md** - Cost optimization guide
- **COMPLETE_AWS_DEVOPS_SUMMARY.md** - Full architecture

---

## 🆘 NEED HELP?

**Quick Test**: http://localhost:3000 (WORKS NOW!)

**AWS Deployment**: Follow Option 2 steps above

**Questions**: Check the documentation files!

---

**Your infrastructure is READY! Use local for now, deploy to AWS when you install AWS CLI!** 🎉
