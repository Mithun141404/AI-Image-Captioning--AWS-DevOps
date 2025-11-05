# 🚀 TEAM GIT PUSH GUIDE - 3 Members

## 📋 Project Division

### **Member 1: Frontend Developer**
- **Responsibilities**: React Frontend, UI/UX, User Interface
- **Branch**: `frontend-dev`
- **Files**: 
  - `frontend/` (all React code)
  - `frontend/src/components/`
  - Frontend Docker & K8s configs

### **Member 2: Backend Developer**
- **Responsibilities**: FastAPI Backend, REST APIs, Business Logic
- **Branch**: `backend-dev`
- **Files**: 
  - `backend/` (all FastAPI code)
  - `backend/routers/`
  - `backend/services/` (S3, DynamoDB)
  - Backend Docker & K8s configs

### **Member 3: ML & DevOps Engineer**
- **Responsibilities**: ML Service, AWS Infrastructure, CI/CD, Monitoring
- **Branch**: `ml-devops-dev`
- **Files**: 
  - `ml_service/` (BLIP model)
  - `infra/terraform/` (all AWS infrastructure)
  - `infra/k8s/` (Kubernetes configs)
  - `infra/ansible/`
  - `Jenkinsfile`
  - `docker-compose.yml`
  - Monitoring configs

---

## 🔧 PUSH COMMANDS FOR EACH MEMBER

### **FIRST: All members add the remote repository**
```powershell
# Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual GitHub repo
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

---

## 👨‍💻 **MEMBER 1: Frontend Developer**

### Push Commands:
```powershell
# Step 1: Switch to frontend branch
git checkout frontend-dev

# Step 2: Push to GitHub
git push -u origin frontend-dev

# Step 3: Create Pull Request on GitHub
# Go to your repo and create PR: frontend-dev → master
```

### What you're pushing:
- ✅ Complete React application
- ✅ All UI components (ImageUpload, Quiz, CaptionDisplay, AudioPlayer, etc.)
- ✅ Frontend Dockerfile
- ✅ Nginx configuration
- ✅ Frontend Kubernetes deployment

---

## 👨‍💻 **MEMBER 2: Backend Developer**

### Push Commands:
```powershell
# Step 1: Switch to backend branch
git checkout backend-dev

# Step 2: Push to GitHub
git push -u origin backend-dev

# Step 3: Create Pull Request on GitHub
# Go to your repo and create PR: backend-dev → master
```

### What you're pushing:
- ✅ Complete FastAPI backend
- ✅ All API routers (auth, caption, quiz, audio, dashboard)
- ✅ AWS services integration (S3, DynamoDB)
- ✅ Backend models & business logic
- ✅ Backend Dockerfile
- ✅ Backend Kubernetes deployment

---

## 👨‍💻 **MEMBER 3: ML & DevOps Engineer**

### Push Commands:
```powershell
# Step 1: Switch to ml-devops branch
git checkout ml-devops-dev

# Step 2: Push to GitHub
git push -u origin ml-devops-dev

# Step 3: Create Pull Request on GitHub
# Go to your repo and create PR: ml-devops-dev → master
```

### What you're pushing:
- ✅ BLIP ML model service
- ✅ Complete Terraform infrastructure (VPC, EKS, EC2, S3, DynamoDB)
- ✅ Kubernetes deployments for all services
- ✅ Jenkins CI/CD pipeline
- ✅ Ansible playbooks
- ✅ Grafana + Prometheus monitoring
- ✅ Docker Compose orchestration
- ✅ All deployment scripts

---

## 🎯 **COMPLETE WORKFLOW**

### **Option A: Push All Together (Recommended)**
All members push to master at once:

```powershell
# All members run this (after adding remote):
git push -u origin master

# Then push individual branches:
git push origin frontend-dev
git push origin backend-dev
git push origin ml-devops-dev
```

---

### **Option B: Push Separately**
Each member pushes only their branch first, then merge via Pull Requests:

**Member 1:**
```powershell
git checkout frontend-dev
git push -u origin frontend-dev
```

**Member 2:**
```powershell
git checkout backend-dev
git push -u origin backend-dev
```

**Member 3:**
```powershell
git checkout ml-devops-dev
git push -u origin ml-devops-dev
```

Then someone pushes master:
```powershell
git checkout master
git push -u origin master
```

---

## 📊 **GitHub Repository Setup**

After pushing, your repo will have:

```
Branches:
├── master (main branch - complete project)
├── frontend-dev (Member 1's work)
├── backend-dev (Member 2's work)
└── ml-devops-dev (Member 3's work)
```

---

## 🔐 **Authentication**

You'll need GitHub credentials. Use one of these:

### **Option 1: Personal Access Token (Recommended)**
1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token with `repo` permissions
3. Use token as password when pushing

### **Option 2: SSH Key**
```powershell
# Generate SSH key
ssh-keygen -t ed25519 -C "mithunteen@gmail.com"

# Add to GitHub: Settings → SSH Keys
# Use SSH URL instead:
git remote set-url origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git
```

---

## 🎉 **Quick Start for All Members**

Replace `YOUR_REPO_URL` with your actual GitHub repo URL:

```powershell
# 1. Add remote (DO THIS FIRST - ALL MEMBERS)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 2. Push master branch first (ONE PERSON DOES THIS)
git push -u origin master

# 3. Each member pushes their branch
# Member 1:
git checkout frontend-dev
git push -u origin frontend-dev

# Member 2:
git checkout backend-dev
git push -u origin backend-dev

# Member 3:
git checkout ml-devops-dev
git push -u origin ml-devops-dev
```

---

## ✅ **Verification**

After pushing, verify on GitHub:
```
https://github.com/YOUR_USERNAME/YOUR_REPO_NAME/branches
```

You should see 4 branches:
- ✅ master
- ✅ frontend-dev
- ✅ backend-dev
- ✅ ml-devops-dev

---

## 🚀 **Your Live AWS Deployment**

After pushing to GitHub, share this with your team:

**Public URL**: http://ac498041b777d4e7cbf27a1e5e3a9880-951217809.ap-south-1.elb.amazonaws.com

**Infrastructure**:
- Jenkins: http://13.232.51.206:8080
- Grafana: http://3.111.168.50:3000
- Prometheus: http://3.111.168.50:9090

**AWS Resources**:
- EKS Cluster: ai-captioning-eks
- ECR Images: All 3 services pushed
- S3 Bucket: krisghhhh
- DynamoDB Table: krissssghhhh

---

## 📝 **Notes**

1. **First time pushing?** You'll be prompted for GitHub username/password (use PAT as password)
2. **Already have origin?** Remove it first: `git remote remove origin`
3. **Force push (if needed)**: `git push -f origin master` (⚠️ Use carefully!)
4. **Check remote**: `git remote -v`

---

**Created by**: mithun <mithunteen@gmail.com>  
**Date**: October 24, 2025  
**Commit**: 27c5f52
