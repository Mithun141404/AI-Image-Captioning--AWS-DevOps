# Git Quick Reference - Team Cheat Sheet

## 🚀 Daily Workflow Commands

### Starting Work
```bash
# 1. Get latest code
git checkout develop
git pull origin develop

# 2. Create feature branch
git checkout -b feature/your-feature-name

# 3. Start coding!
```

### During Work
```bash
# Check what changed
git status

# See detailed changes
git diff

# Add files
git add filename.js
# Or add all
git add .

# Commit
git commit -m "feat: add new feature"

# Push to remote
git push -u origin feature/your-feature-name
```

### Keeping Updated
```bash
# Update your branch with latest develop
git checkout develop
git pull origin develop
git checkout feature/your-feature-name
git merge develop

# Or use rebase (cleaner history)
git rebase develop
```

---

## 🔧 Common Git Commands

### Branch Management
| Command | Description |
|---------|-------------|
| `git branch` | List local branches |
| `git branch -a` | List all branches (local + remote) |
| `git checkout -b <branch>` | Create and switch to new branch |
| `git checkout <branch>` | Switch to existing branch |
| `git branch -d <branch>` | Delete local branch |
| `git push origin --delete <branch>` | Delete remote branch |

### Staging & Committing
| Command | Description |
|---------|-------------|
| `git status` | Show changed files |
| `git diff` | Show unstaged changes |
| `git diff --staged` | Show staged changes |
| `git add <file>` | Stage specific file |
| `git add .` | Stage all changes |
| `git commit -m "message"` | Commit staged changes |
| `git commit -am "message"` | Stage and commit all tracked files |
| `git commit --amend` | Modify last commit |

### Syncing
| Command | Description |
|---------|-------------|
| `git fetch origin` | Download remote changes (no merge) |
| `git pull origin <branch>` | Download and merge remote changes |
| `git push origin <branch>` | Upload local commits |
| `git push -u origin <branch>` | Push and set upstream |
| `git push --force` | Force push (⚠️ use carefully!) |

### Viewing History
| Command | Description |
|---------|-------------|
| `git log` | Show commit history |
| `git log --oneline` | Compact commit history |
| `git log --graph --all` | Visual branch history |
| `git show <commit>` | Show commit details |
| `git blame <file>` | Show who changed each line |

### Undoing Changes
| Command | Description |
|---------|-------------|
| `git checkout -- <file>` | Discard unstaged changes |
| `git reset HEAD <file>` | Unstage file |
| `git reset --soft HEAD~1` | Undo last commit (keep changes) |
| `git reset --hard HEAD~1` | Undo last commit (discard changes) |
| `git revert <commit>` | Create new commit that undoes changes |

### Stashing
| Command | Description |
|---------|-------------|
| `git stash` | Save changes temporarily |
| `git stash list` | List all stashes |
| `git stash pop` | Apply and remove latest stash |
| `git stash apply` | Apply latest stash (keep in list) |
| `git stash drop` | Delete latest stash |

---

## 📝 Commit Message Format

### Structure
```
<type>: <short description>

<optional body>

<optional footer>
```

### Types
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code formatting (no logic change)
- `refactor:` - Code restructuring
- `test:` - Adding/updating tests
- `chore:` - Build/tooling changes

### Examples
```bash
git commit -m "feat: add camera debug panel"
git commit -m "fix: resolve CORS issue for port 3001"
git commit -m "docs: update README with Docker setup"
git commit -m "refactor: extract caption logic into service"
git commit -m "test: add unit tests for quiz generator"
git commit -m "chore: update dependencies"
```

---

## 🌿 Branch Naming Convention

### Format
```
<type>/<area>-<description>
```

### Examples
```bash
# Features
feature/frontend-camera-scanner
feature/backend-quiz-api
feature/ml-model-optimization

# Bug fixes
fix/frontend-upload-button
fix/backend-cors-error
fix/ml-memory-leak

# Hotfixes
hotfix/critical-security-patch
```

---

## 🔥 Emergency Commands

### "I committed to the wrong branch!"
```bash
# 1. Create branch from current state
git branch feature/correct-branch

# 2. Reset wrong branch
git checkout develop
git reset --hard origin/develop

# 3. Switch to correct branch
git checkout feature/correct-branch
```

### "I need to undo my last commit!"
```bash
# Keep changes, undo commit
git reset --soft HEAD~1

# Discard changes, undo commit
git reset --hard HEAD~1
```

### "Merge conflict! Help!"
```bash
# See conflicted files
git status

# Open file, look for:
# <<<<<<< HEAD
# your changes
# =======
# their changes
# >>>>>>> branch-name

# Fix conflicts, then:
git add <file>
git commit

# Or abort merge
git merge --abort
```

### "I accidentally deleted something!"
```bash
# Find lost commits
git reflog

# Restore from reflog
git checkout <commit-hash>
git checkout -b recovery-branch
```

---

## 🎯 Team-Specific Workflow

### Dev 1 (Frontend) - Camera Feature
```bash
git checkout develop
git pull origin develop
git checkout -b feature/frontend-camera-debug-panel

# Edit: frontend/src/components/CameraScanner.js
git add frontend/src/components/CameraScanner.js
git commit -m "feat: add debug panel to camera scanner"
git push -u origin feature/frontend-camera-debug-panel

# Create PR on GitHub
```

### Dev 2 (Backend) - Quiz API
```bash
git checkout develop
git pull origin develop
git checkout -b feature/backend-quiz-generation

# Edit: backend/routers/quiz.py
git add backend/routers/quiz.py
git commit -m "feat: implement quiz generation API"
git push -u origin feature/backend-quiz-generation

# Create PR on GitHub
```

### Dev 3 (ML/DevOps) - Model Optimization
```bash
git checkout develop
git pull origin develop
git checkout -b feature/ml-blip-optimization

# Edit: ml_service/blip_captioner.py
git add ml_service/blip_captioner.py
git commit -m "perf: optimize BLIP model loading time"
git push -u origin feature/ml-blip-optimization

# Create PR on GitHub
```

---

## 🔍 Useful Shortcuts

### Git Aliases (Add to ~/.gitconfig)
```bash
[alias]
    st = status
    co = checkout
    br = branch
    ci = commit
    unstage = reset HEAD --
    last = log -1 HEAD
    visual = log --oneline --graph --all --decorate
    undo = reset --soft HEAD~1
```

### Usage
```bash
git st          # Instead of: git status
git co develop  # Instead of: git checkout develop
git br          # Instead of: git branch
git visual      # See branch graph
```

---

## 📊 GitHub Commands

### Pull Request Workflow
```bash
# 1. Push your feature branch
git push -u origin feature/my-feature

# 2. Go to GitHub → Create Pull Request
# Base: develop ← Compare: feature/my-feature

# 3. Fill description, request reviewers

# 4. Address review comments
git checkout feature/my-feature
# Make changes...
git add .
git commit -m "fix: address review feedback"
git push

# 5. After approval → Merge via GitHub UI

# 6. Delete branch locally
git checkout develop
git pull origin develop
git branch -d feature/my-feature
```

---

## 🐛 Debugging Git Issues

### Check remote URL
```bash
git remote -v
```

### See what will be pushed
```bash
git log origin/develop..HEAD
```

### Compare branches
```bash
git diff develop...feature/my-feature
```

### Find when bug was introduced
```bash
git bisect start
git bisect bad HEAD
git bisect good <good-commit>
# Test, then mark: git bisect good/bad
```

---

## ⚡ Pro Tips

1. **Commit often** - Small, focused commits are easier to review
2. **Pull before push** - Always sync before pushing
3. **Use meaningful messages** - Future you will thank you
4. **Review before committing** - Use `git diff` to check changes
5. **Keep branches short-lived** - Merge within 1-3 days
6. **Never force push shared branches** - Only force push your own feature branches
7. **Test before pushing** - Run `docker-compose up -d --build` locally
8. **Ask for help** - Pair program on complex merges

---

## 📱 Quick Reference Card

**Print this and keep at your desk!**

```
┌─────────────────────────────────────────┐
│        Git Quick Commands               │
├─────────────────────────────────────────┤
│ git status          → See changes       │
│ git add .           → Stage all         │
│ git commit -m ""    → Commit changes    │
│ git push            → Upload commits    │
│ git pull            → Download changes  │
│ git checkout -b     → New branch        │
│ git merge develop   → Merge develop     │
│ git log --oneline   → View history      │
├─────────────────────────────────────────┤
│ Emergency:                              │
│ git reset --hard    → Undo all changes  │
│ git reflog          → Find lost commits │
│ git merge --abort   → Cancel merge      │
└─────────────────────────────────────────┘
```

---

**Need help? Ask your teammates! 🤝**
