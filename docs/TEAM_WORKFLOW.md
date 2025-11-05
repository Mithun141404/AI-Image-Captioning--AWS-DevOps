# Team Workflow Guide - Git Collaboration for 3 Developers

## 🎯 Team Structure & Responsibilities

### **Developer 1: Frontend Lead**
**Focus**: React UI, User Experience, Camera/Upload Components

**Responsibilities**:
- `frontend/src/components/` - All React components
- `frontend/src/App.js` - Main app logic
- `frontend/src/api.js` - API client
- CSS styling and animations
- Responsive design
- Browser compatibility
- User testing

**Main Files**:
```
frontend/
├── src/
│   ├── components/
│   │   ├── CameraScanner.js
│   │   ├── ImageUpload.js
│   │   ├── CaptionDisplay.js
│   │   ├── AudioPlayer.js
│   │   └── Quiz.js
│   ├── App.js
│   ├── App.css
│   └── api.js
├── public/
├── Dockerfile
└── nginx.conf
```

---

### **Developer 2: Backend Lead**
**Focus**: FastAPI, API Endpoints, Business Logic

**Responsibilities**:
- `backend/routers/` - All API endpoints
- `backend/services/` - Business logic
- `backend/main.py` - App configuration
- Database integration (future)
- Authentication (future)
- API documentation
- Request validation

**Main Files**:
```
backend/
├── routers/
│   ├── caption.py
│   ├── quiz.py
│   ├── audio.py
│   └── dashboard.py
├── services/
│   ├── quiz_generator.py
│   └── audio_generator.py
├── main.py
├── Dockerfile
└── requirements.txt
```

---

### **Developer 3: ML/DevOps Lead**
**Focus**: Machine Learning Service, Infrastructure, Deployment

**Responsibilities**:
- `ml_service/` - BLIP model and inference
- `docker-compose.yml` - Service orchestration
- `infra/` - Deployment configs
- Model optimization
- Performance tuning
- Docker configuration
- CI/CD pipelines
- Monitoring and logging

**Main Files**:
```
ml_service/
├── app.py
├── blip_captioner.py
├── Dockerfile
└── requirements.txt

Root:
├── docker-compose.yml
├── .github/workflows/
└── infra/
```

---

## 🌿 Git Branching Strategy

### **Branch Structure**

```
main (production)
  ↓
develop (integration)
  ↓
  ├── feature/frontend-camera-scanner     (Dev 1)
  ├── feature/backend-quiz-api            (Dev 2)
  └── feature/ml-model-optimization       (Dev 3)
```

### **Branch Naming Convention**

```bash
# Features
feature/frontend-<feature-name>
feature/backend-<feature-name>
feature/ml-<feature-name>
feature/devops-<feature-name>

# Bug fixes
fix/frontend-<bug-name>
fix/backend-<bug-name>
fix/ml-<bug-name>

# Hotfixes (urgent production fixes)
hotfix/<issue-description>

# Releases
release/v1.0.0
```

**Examples**:
- `feature/frontend-camera-debug-panel`
- `feature/backend-cors-configuration`
- `feature/ml-blip-optimization`
- `fix/frontend-upload-button-alignment`
- `fix/backend-caption-endpoint-error`

---

## 🚀 Git Workflow (Step-by-Step)

### **Initial Setup (One-Time)**

```bash
# 1. Clone the repository
git clone https://github.com/your-org/ai-captioning-app.git
cd ai-captioning-app

# 2. Set up your identity
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 3. Create develop branch (Team Lead does this once)
git checkout -b develop
git push -u origin develop

# 4. Protect branches on GitHub
# Settings → Branches → Add rule
# - Branch name pattern: main
# - Require pull request reviews (2 approvals)
# - Require status checks to pass
```

---

### **Daily Workflow (Each Developer)**

#### **1. Start New Feature**

```bash
# Always start from latest develop
git checkout develop
git pull origin develop

# Create feature branch
# Dev 1 (Frontend):
git checkout -b feature/frontend-camera-scanner

# Dev 2 (Backend):
git checkout -b feature/backend-quiz-api

# Dev 3 (ML/DevOps):
git checkout -b feature/ml-model-optimization
```

#### **2. Work on Your Changes**

```bash
# Make changes to your files
# Dev 1 edits: frontend/src/components/CameraScanner.js
# Dev 2 edits: backend/routers/quiz.py
# Dev 3 edits: ml_service/blip_captioner.py

# Check status
git status

# Stage specific files
git add frontend/src/components/CameraScanner.js
# Or stage all changes
git add .

# Commit with meaningful message
git commit -m "feat: add debug panel to camera scanner

- Add device enumeration
- Add permission checks
- Add multi-strategy getUserMedia fallback
- Add copy debug info button"
```

#### **3. Commit Message Format**

```bash
# Format: <type>: <description>
#
# <optional body>
# <optional footer>

# Types:
# feat:     New feature
# fix:      Bug fix
# docs:     Documentation changes
# style:    Code style (formatting, no logic change)
# refactor: Code refactoring
# test:     Adding tests
# chore:    Build/config changes

# Examples:
git commit -m "feat: implement real-time camera scanning"
git commit -m "fix: resolve CORS issue for port 3001"
git commit -m "docs: update README with Docker setup"
git commit -m "refactor: extract caption logic into service"
git commit -m "chore: update backend dependencies"
```

#### **4. Push Your Branch**

```bash
# First push (set upstream)
git push -u origin feature/frontend-camera-scanner

# Subsequent pushes
git push
```

#### **5. Keep Your Branch Updated**

```bash
# Regularly sync with develop to avoid conflicts
git checkout develop
git pull origin develop

git checkout feature/frontend-camera-scanner
git merge develop

# Or use rebase (cleaner history)
git rebase develop

# If conflicts occur:
# 1. Fix conflicts in your editor
# 2. Stage resolved files: git add <file>
# 3. Continue: git rebase --continue
# Or abort: git rebase --abort
```

#### **6. Create Pull Request**

```bash
# Push final changes
git push origin feature/frontend-camera-scanner
```

**On GitHub**:
1. Go to repository → Pull Requests → New Pull Request
2. Base: `develop` ← Compare: `feature/frontend-camera-scanner`
3. Fill PR template:

```markdown
## Description
Implemented real-time camera scanning with debug panel

## Changes
- Added CameraScanner component with live preview
- Implemented device enumeration
- Added debug panel with permission checks
- Added auto-scan with configurable interval

## Testing
- [ ] Tested on Chrome (Windows)
- [ ] Tested on Firefox (Windows)
- [ ] Camera permissions working
- [ ] Debug panel displays correct info
- [ ] Auto-scan captures images every 3 seconds

## Screenshots
[Attach screenshots]

## Related Issues
Closes #123
```

4. Request reviewers: Assign Dev 2 and Dev 3
5. Add labels: `frontend`, `enhancement`

#### **7. Code Review Process**

**As Reviewer**:
```bash
# Checkout PR branch locally
git fetch origin
git checkout feature/frontend-camera-scanner

# Test the changes
docker-compose up -d --build
# Open http://localhost:3000 and test

# Leave review on GitHub:
# - Approve ✅
# - Request changes 🔄
# - Comment 💬
```

**As Author**:
```bash
# Address review comments
git checkout feature/frontend-camera-scanner

# Make changes
# ...

git add .
git commit -m "fix: address review comments - add error handling"
git push

# PR automatically updates
```

#### **8. Merge to Develop**

```bash
# After 2 approvals, merge via GitHub:
# - Squash and merge (cleaner history) ✅ Recommended
# - Merge commit (preserves all commits)
# - Rebase and merge (linear history)

# Delete feature branch after merge
git branch -d feature/frontend-camera-scanner
git push origin --delete feature/frontend-camera-scanner
```

---

## 🔄 Handling Merge Conflicts

### **Scenario: Two developers edit same file**

```bash
# Dev 1 edits: frontend/src/App.js (lines 10-20)
# Dev 2 edits: frontend/src/App.js (lines 15-25)
# Dev 1 merges first → Dev 2 gets conflict

# Dev 2's workflow:
git checkout develop
git pull origin develop

git checkout feature/frontend-upload-ui
git merge develop

# Conflict appears!
# CONFLICT (content): Merge conflict in frontend/src/App.js

# Open frontend/src/App.js
```

**Conflict markers**:
```javascript
<<<<<<< HEAD (your changes)
const handleUpload = async (file) => {
  setLoading(true);
  try {
    const result = await uploadImage(file);
=======
const handleImageUpload = async (selectedFile) => {
  setIsLoading(true);
  try {
    const data = await uploadImage(selectedFile);
>>>>>>> develop (incoming changes)
```

**Resolve conflict**:
```javascript
// Choose one or combine both
const handleUpload = async (file) => {
  setIsLoading(true);
  try {
    const result = await uploadImage(file);
```

**Complete merge**:
```bash
# After fixing all conflicts
git add frontend/src/App.js
git commit -m "merge: resolve conflict in App.js handleUpload"
git push
```

---

## 🛠️ Common Git Commands Reference

### **Branching**
```bash
# List all branches
git branch -a

# Create new branch
git checkout -b feature/new-feature

# Switch branch
git checkout develop

# Delete local branch
git branch -d feature/old-feature

# Delete remote branch
git push origin --delete feature/old-feature
```

### **Staging & Committing**
```bash
# Stage specific file
git add frontend/src/App.js

# Stage all changes
git add .

# Unstage file
git reset HEAD frontend/src/App.js

# Commit
git commit -m "feat: add new feature"

# Amend last commit (before push)
git commit --amend -m "feat: corrected commit message"
```

### **Syncing**
```bash
# Fetch remote changes
git fetch origin

# Pull latest changes
git pull origin develop

# Push to remote
git push origin feature/my-feature

# Force push (use carefully!)
git push --force origin feature/my-feature
```

### **Viewing History**
```bash
# View commit history
git log --oneline --graph --all

# View changes in commit
git show <commit-hash>

# View file changes
git diff frontend/src/App.js

# View diff between branches
git diff develop...feature/my-feature
```

### **Undoing Changes**
```bash
# Discard local changes (not staged)
git checkout -- frontend/src/App.js

# Unstage changes
git reset HEAD frontend/src/App.js

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Revert commit (creates new commit)
git revert <commit-hash>
```

### **Stashing**
```bash
# Save work temporarily
git stash

# List stashes
git stash list

# Apply latest stash
git stash pop

# Apply specific stash
git stash apply stash@{0}

# Delete stash
git stash drop stash@{0}
```

---

## 📋 Team Workflow Example

### **Sprint: Week 1**

**Monday Morning - Planning**:
```bash
# All devs sync with latest develop
git checkout develop
git pull origin develop
```

**Dev 1 (Frontend)** - Task: "Add camera scanner debug panel"
```bash
git checkout -b feature/frontend-camera-debug-panel

# Work on frontend/src/components/CameraScanner.js
# Add debug panel, device enumeration, permission checks

git add frontend/src/components/CameraScanner.js
git commit -m "feat: add comprehensive debug panel to camera scanner

- Add device enumeration
- Add permission checks
- Add getUserMedia fallback strategies
- Add copy debug info button"

git push -u origin feature/frontend-camera-debug-panel

# Create PR: develop ← feature/frontend-camera-debug-panel
```

**Dev 2 (Backend)** - Task: "Fix CORS for multiple ports"
```bash
git checkout -b feature/backend-cors-multi-port

# Work on backend/main.py
# Update CORS allow_origins to include port 3001

git add backend/main.py
git commit -m "fix: add port 3001 to CORS allowed origins

Previously only port 3000 was allowed, causing frontend on 3001
to fail with CORS errors. Now supports both development ports."

git push -u origin feature/backend-cors-multi-port

# Create PR: develop ← feature/backend-cors-multi-port
```

**Dev 3 (ML/DevOps)** - Task: "Optimize BLIP model loading"
```bash
git checkout -b feature/ml-blip-optimization

# Work on ml_service/blip_captioner.py
# Fix input_data_format for channels_last

git add ml_service/blip_captioner.py
git commit -m "fix: add input_data_format to BLIP processor

Added input_data_format='channels_last' to resolve
normalization issue with image channels."

git push -u origin feature/ml-blip-optimization

# Create PR: develop ← feature/ml-blip-optimization
```

**Tuesday - Code Review**:
- Dev 1 reviews Dev 2 and Dev 3's PRs
- Dev 2 reviews Dev 1 and Dev 3's PRs
- Dev 3 reviews Dev 1 and Dev 2's PRs

**Wednesday - Address Feedback & Merge**:
```bash
# Each dev addresses review comments
git checkout feature/frontend-camera-debug-panel
# Make changes...
git add .
git commit -m "fix: add error handling per review feedback"
git push

# After 2 approvals → Merge to develop
```

**Thursday - Integration Testing**:
```bash
# All devs pull latest develop
git checkout develop
git pull origin develop

# Test all features together
docker-compose up -d --build

# Found bug? Create hotfix
git checkout -b fix/frontend-camera-permission-error
# Fix bug...
git add .
git commit -m "fix: handle camera permission denied gracefully"
git push -u origin fix/frontend-camera-permission-error
# Create PR → Quick review → Merge
```

**Friday - Release Preparation**:
```bash
# Team lead creates release branch
git checkout develop
git pull origin develop
git checkout -b release/v1.0.0

# Update version numbers, changelog
git add .
git commit -m "chore: prepare v1.0.0 release"
git push -u origin release/v1.0.0

# After testing:
# Merge to main
git checkout main
git merge release/v1.0.0
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin main --tags

# Merge back to develop
git checkout develop
git merge release/v1.0.0
git push origin develop
```

---

## 🔒 Best Practices

### **1. Commit Frequently**
```bash
# ❌ Bad: One commit with 50 files
git add .
git commit -m "fixed stuff"

# ✅ Good: Logical, focused commits
git add frontend/src/components/CameraScanner.js
git commit -m "feat: add camera device enumeration"

git add frontend/src/components/CameraScanner.js
git commit -m "feat: add permission check UI"
```

### **2. Write Clear Commit Messages**
```bash
# ❌ Bad
git commit -m "update"
git commit -m "fix bug"
git commit -m "changes"

# ✅ Good
git commit -m "feat: implement real-time camera scanning with auto-capture"
git commit -m "fix: resolve CORS error for frontend on port 3001"
git commit -m "refactor: extract caption logic into separate service"
```

### **3. Pull Before Push**
```bash
# ❌ Bad: Push without syncing
git push  # Might create conflicts!

# ✅ Good: Always sync first
git pull origin develop
# Resolve any conflicts
git push
```

### **4. Review Your Changes Before Committing**
```bash
# Check what you're committing
git status
git diff

# Stage interactively
git add -p  # Review each change
```

### **5. Never Commit Sensitive Data**
```bash
# Create .gitignore file
cat > .gitignore << EOF
# Environment variables
.env
.env.local

# Dependencies
node_modules/
__pycache__/
*.pyc

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Docker
*.log

# Secrets
secrets/
*.pem
*.key
EOF

git add .gitignore
git commit -m "chore: add .gitignore"
```

### **6. Use .gitignore Properly**
```bash
# Already committed sensitive file? Remove it:
git rm --cached .env
git commit -m "chore: remove .env from tracking"

# Update .gitignore
echo ".env" >> .gitignore
git add .gitignore
git commit -m "chore: add .env to .gitignore"
```

---

## 🚨 Troubleshooting

### **Problem: "I committed to the wrong branch!"**
```bash
# You're on develop but should be on feature branch

# 1. Create new branch from current state
git branch feature/my-feature

# 2. Reset develop to remote state
git checkout develop
git reset --hard origin/develop

# 3. Switch to feature branch
git checkout feature/my-feature
```

### **Problem: "I need to undo my last commit"**
```bash
# Keep changes, undo commit
git reset --soft HEAD~1

# Discard changes, undo commit
git reset --hard HEAD~1

# Already pushed? Use revert instead
git revert HEAD
git push
```

### **Problem: "Merge conflict is too complex"**
```bash
# Abort merge
git merge --abort

# Or abort rebase
git rebase --abort

# Ask team for help, pair program the merge
```

### **Problem: "I accidentally deleted my changes"**
```bash
# Git keeps history! Find your commit
git reflog

# Restore from reflog
git checkout <commit-hash>
git checkout -b recovery-branch
```

---

## 📊 GitHub Project Management

### **Set Up GitHub Issues**

```markdown
# Issue Template

**Title**: Add camera debug panel

**Description**:
Implement comprehensive debug panel for camera scanner component

**Acceptance Criteria**:
- [ ] Show available camera devices
- [ ] Display permission status
- [ ] Show current camera resolution
- [ ] Add copy debug info button
- [ ] Display error messages clearly

**Assignee**: Dev 1 (Frontend)
**Labels**: frontend, enhancement, camera
**Milestone**: Sprint 1
**Estimate**: 3 story points
```

### **Use GitHub Projects (Kanban Board)**

Columns:
- 📝 **Backlog** - Future tasks
- 🎯 **Todo** - Sprint tasks
- 🏗️ **In Progress** - Currently working
- 👀 **In Review** - PR created, awaiting review
- ✅ **Done** - Merged and deployed

Move issues across columns as work progresses.

---

## 🎓 Learning Resources

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Flow**: https://guides.github.com/introduction/flow/
- **Interactive Git Tutorial**: https://learngitbranching.js.org/
- **Git Best Practices**: https://sethrobertson.github.io/GitBestPractices/

---

## 📞 Team Communication

### **Daily Standup Questions**:
1. What did I work on yesterday?
2. What am I working on today?
3. Any blockers or dependencies?

### **Example Standup**:

**Dev 1 (Frontend)**:
- Yesterday: Implemented camera scanner debug panel
- Today: Working on upload button alignment
- Blockers: Need backend CORS fix to test uploads

**Dev 2 (Backend)**:
- Yesterday: Fixed CORS for port 3001
- Today: Implementing quiz generation API
- Blockers: None

**Dev 3 (ML/DevOps)**:
- Yesterday: Fixed BLIP model normalization issue
- Today: Setting up CI/CD pipeline
- Blockers: Need AWS credentials for deployment

---

**Summary**: Each developer owns a clear domain (Frontend/Backend/ML), works in feature branches, collaborates via Pull Requests, and maintains clean Git history. Communication and code review are essential!
