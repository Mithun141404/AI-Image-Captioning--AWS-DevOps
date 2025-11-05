# New Team Member Onboarding Checklist

Welcome to the AI Captioning App team! 🎉 Follow this checklist to get your development environment set up.

## ✅ Prerequisites Installation

### 1. Install Required Software

- [ ] **Git** - Version control
  - Download: https://git-scm.com/downloads
  - Verify: `git --version`
  - Expected: `git version 2.40+`

- [ ] **Docker Desktop** - Container platform
  - Download: https://www.docker.com/products/docker-desktop
  - Verify: `docker --version` and `docker-compose --version`
  - Expected: `Docker version 24.0+`, `Docker Compose version 2.20+`
  - **Important**: Ensure Docker Desktop is running before proceeding

- [ ] **Node.js** - Frontend development (optional for local dev)
  - Download: https://nodejs.org/ (LTS version)
  - Verify: `node --version` and `npm --version`
  - Expected: `Node v18+`, `npm v9+`

- [ ] **Python** - Backend development (optional for local dev)
  - Download: https://www.python.org/downloads/
  - Verify: `python --version`
  - Expected: `Python 3.10+`

- [ ] **VS Code** (Recommended IDE)
  - Download: https://code.visualstudio.com/
  - Extensions to install:
    - [ ] Python (Microsoft)
    - [ ] ESLint
    - [ ] Prettier
    - [ ] Docker
    - [ ] GitLens
    - [ ] Live Share (for pair programming)

---

## 🔐 Git Configuration

### 2. Configure Git Identity

```bash
# Set your name and email
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Verify
git config --list
```

### 3. Generate SSH Key for GitHub (Recommended)

```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Copy public key (Windows PowerShell)
Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard

# Copy public key (macOS/Linux)
cat ~/.ssh/id_ed25519.pub | pbcopy  # macOS
cat ~/.ssh/id_ed25519.pub | xclip   # Linux

# Add to GitHub: Settings → SSH and GPG keys → New SSH key
```

### 4. Configure Git Aliases (Optional but Helpful)

```bash
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.unstage 'reset HEAD --'
git config --global alias.visual 'log --oneline --graph --all --decorate'
```

---

## 📦 Repository Setup

### 5. Clone the Repository

```bash
# Using HTTPS
git clone https://github.com/your-org/ai-captioning-app.git
cd ai-captioning-app

# Or using SSH (if configured)
git clone git@github.com:your-org/ai-captioning-app.git
cd ai-captioning-app
```

### 6. Checkout Develop Branch

```bash
git checkout develop
git pull origin develop
```

---

## 🐳 Docker Environment Setup

### 7. Build and Start All Services

```bash
# Start all containers (frontend, backend, ml_service)
docker-compose up -d --build

# This will:
# - Build frontend container (React + nginx)
# - Build backend container (FastAPI)
# - Build ML service container (BLIP model)
# - Takes 5-10 minutes on first run (downloads models)
```

### 8. Verify Services Are Running

```bash
# Check container status
docker-compose ps

# Expected output:
# NAME                               STATUS
# ai-captioning-app-frontend-1       Up
# ai-captioning-app-backend-1        Up
# ai-captioning-app-ml_service-1     Up
```

### 9. Test the Application

- [ ] **Frontend**: Open http://localhost:3000
  - Should see colorful landing page
  - Should see "Camera Scanner" and "Upload Image" options

- [ ] **Backend API**: Open http://localhost:8000
  - Should see: `{"message": "AI Captioning Backend is running"}`

- [ ] **Backend Docs**: Open http://localhost:8000/docs
  - Should see FastAPI Swagger UI

### 10. Test Core Features

- [ ] **Camera Scanner**
  - Click "Scan with Camera"
  - Allow camera permissions
  - Click "Start Scanning"
  - Verify caption appears after 3 seconds

- [ ] **Image Upload**
  - Click "Upload Image"
  - Choose a test image
  - Click "Upload"
  - Verify caption appears

### 11. View Logs (Troubleshooting)

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f ml_service

# Exit logs: Ctrl+C
```

---

## 💻 Local Development Setup (Optional)

If you want to run services locally without Docker:

### 12. Frontend Local Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server (runs on port 3001)
npm start

# Open http://localhost:3001
```

### 13. Backend Local Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start development server
uvicorn main:app --reload --port 8000

# Open http://localhost:8000
```

### 14. ML Service Local Setup

```bash
cd ml_service

# Create virtual environment
python -m venv venv

# Activate (same as backend)
.\venv\Scripts\Activate.ps1  # Windows
source venv/bin/activate      # macOS/Linux

# Install dependencies (will download ~1GB BLIP model)
pip install -r requirements.txt

# Start service
uvicorn app:app --reload --port 8001

# Open http://localhost:8001
```

---

## 🌿 Git Workflow Setup

### 15. Understand Team Structure

**You are assigned to**: ___________________
- [ ] Dev 1: Frontend Lead (React, UI/UX)
- [ ] Dev 2: Backend Lead (FastAPI, APIs)
- [ ] Dev 3: ML/DevOps Lead (BLIP, Docker)

**Your primary files**:
- Frontend: `frontend/src/components/`, `frontend/src/App.js`
- Backend: `backend/routers/`, `backend/services/`, `backend/main.py`
- ML/DevOps: `ml_service/`, `docker-compose.yml`, `.github/workflows/`

### 16. Create Your First Feature Branch

```bash
# Always start from develop
git checkout develop
git pull origin develop

# Create feature branch based on your role
# Frontend example:
git checkout -b feature/frontend-my-first-feature

# Backend example:
git checkout -b feature/backend-my-first-feature

# ML/DevOps example:
git checkout -b feature/ml-my-first-feature
```

### 17. Make a Test Commit

```bash
# Create a test file
echo "# Test" > test.md

# Stage and commit
git add test.md
git commit -m "test: verify git setup"

# Push to remote
git push -u origin feature/[your-branch-name]

# Delete test file
git rm test.md
git commit -m "chore: remove test file"
git push
```

---

## 📚 Read Documentation

### 18. Review Team Documentation

- [ ] **README.md** - Project overview and quick start
- [ ] **docs/TEAM_WORKFLOW.md** - Detailed Git workflow
- [ ] **docs/GIT_QUICK_REFERENCE.md** - Git command cheat sheet
- [ ] **Architecture** - Understand the 3-service architecture:
  - Frontend (React + nginx) → Port 3000
  - Backend (FastAPI) → Port 8000
  - ML Service (BLIP) → Port 8001 (internal 8000)

### 19. Understand Code Structure

**Frontend (`frontend/src/`)**:
```
components/
├── CameraScanner.js     → Live camera with debug panel
├── ImageUpload.js       → File upload UI
├── CaptionDisplay.js    → Shows AI-generated caption
├── AudioPlayer.js       → Text-to-speech
└── Quiz.js              → Educational quiz
App.js                   → Main component
api.js                   → API client (talks to backend)
```

**Backend (`backend/`)**:
```
routers/
├── caption.py           → POST /caption/ (image → caption)
├── quiz.py              → POST /quiz/ (caption → quiz)
├── audio.py             → POST /audio/ (text → audio)
└── dashboard.py         → GET /dashboard/ (analytics)
main.py                  → FastAPI app + CORS config
```

**ML Service (`ml_service/`)**:
```
app.py                   → FastAPI wrapper
blip_captioner.py        → BLIP model (Hugging Face)
```

---

## 🔐 GitHub Access

### 20. Join GitHub Organization

- [ ] Accept GitHub organization invitation (check email)
- [ ] Verify you can access the repository
- [ ] Request write permissions if needed

### 21. Set Up GitHub Notifications

- [ ] Go to repository → Watch → Custom
- [ ] Enable notifications for:
  - [ ] Issues
  - [ ] Pull requests
  - [ ] Discussions

---

## 👥 Team Communication

### 22. Join Communication Channels

- [ ] Slack/Discord/Teams workspace
- [ ] Add yourself to #development channel
- [ ] Introduce yourself! 👋

### 23. Schedule Initial 1:1

- [ ] Schedule 30-min onboarding call with team lead
- [ ] Questions to ask:
  - Current sprint goals?
  - Any blockers or dependencies?
  - Code review expectations?
  - Standup schedule?

---

## 🎯 First Tasks

### 24. Pick Your First Issue

- [ ] Go to GitHub Issues
- [ ] Filter by label: `good-first-issue`
- [ ] Assign yourself to an issue
- [ ] Create feature branch
- [ ] Start coding!

### 25. Complete Your First PR

- [ ] Make your changes
- [ ] Test locally with Docker
- [ ] Commit with good message format
- [ ] Push to your feature branch
- [ ] Create Pull Request
- [ ] Request 2 reviewers
- [ ] Address feedback
- [ ] Celebrate merge! 🎉

---

## 🐛 Common Setup Issues

### Issue: Docker containers won't start
**Solution**:
```bash
# Check Docker Desktop is running
docker ps

# Rebuild containers
docker-compose down -v
docker-compose up -d --build

# Check logs
docker-compose logs -f
```

### Issue: "Port already in use"
**Solution**:
```bash
# Windows PowerShell - Find process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess

# Kill process
Stop-Process -Id <PID>

# Or change port in docker-compose.yml
```

### Issue: CORS errors when testing
**Solution**:
- Ensure backend allows your frontend port in `backend/main.py`
- Current allowed: `http://localhost:3000`, `http://localhost:3001`
- Rebuild backend: `docker-compose up -d --no-deps --build backend`

### Issue: ML service crashes / out of memory
**Solution**:
- Increase Docker Desktop memory limit:
  - Docker Desktop → Settings → Resources → Memory → 4GB+
- Restart Docker Desktop
- Rebuild: `docker-compose up -d --build ml_service`

### Issue: Frontend shows blank page
**Solution**:
```bash
# Check browser console (F12) for errors
# Rebuild frontend
docker-compose up -d --no-deps --build frontend

# Check nginx logs
docker-compose logs frontend
```

---

## ✅ Checklist Complete!

Congratulations! You're all set up. 🎉

**Next Steps**:
1. Attend daily standup
2. Pick your first issue
3. Start contributing
4. Ask questions in team chat
5. Pair program with teammates

**Helpful Links**:
- 📖 [Team Workflow Guide](./TEAM_WORKFLOW.md)
- ⚡ [Git Quick Reference](./GIT_QUICK_REFERENCE.md)
- 🐛 [GitHub Issues](https://github.com/your-org/ai-captioning-app/issues)
- 🔀 [Pull Requests](https://github.com/your-org/ai-captioning-app/pulls)
- 📊 [Project Board](https://github.com/your-org/ai-captioning-app/projects)

---

## 📞 Need Help?

**Team Contacts**:
- Frontend Lead: @frontend-lead
- Backend Lead: @backend-lead
- ML/DevOps Lead: @ml-devops-lead

**Resources**:
- Team Slack: #development channel
- Daily Standup: [Time/Zoom Link]
- Weekly Review: [Time/Zoom Link]

**Emergency Contacts**:
- Can't access repo? → Contact team lead
- Docker issues? → Check Docker Desktop or restart
- Git problems? → Check [Git Quick Reference](./GIT_QUICK_REFERENCE.md)

---

**Welcome to the team! Happy coding! 🚀**
