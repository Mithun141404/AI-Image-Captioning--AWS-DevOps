# Team Git Workflow - Visual Guide

## 🎨 Visual Branch Flow

```
                    ┌─────────────┐
                    │    main     │  ← Production (protected, 2 approvals)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │   develop   │  ← Integration (protected, 1 approval)
                    └──────┬──────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌─────▼──────┐ ┌─────▼──────┐
    │   feature/  │ │  feature/  │ │  feature/  │
    │  frontend-  │ │  backend-  │ │    ml-     │
    │   camera    │ │    quiz    │ │   optim    │
    │             │ │            │ │            │
    │   Dev 1     │ │   Dev 2    │ │   Dev 3    │
    └─────────────┘ └────────────┘ └────────────┘
```

---

## 👥 Team Responsibility Map

```
┌─────────────────────────────────────────────────────────────┐
│                    AI CAPTIONING APP                        │
└─────────────────────────────────────────────────────────────┘
                           │
       ┌───────────────────┼───────────────────┐
       │                   │                   │
┌──────▼──────┐     ┌──────▼──────┐     ┌─────▼───────┐
│  Developer 1 │     │ Developer 2 │     │ Developer 3 │
│   Frontend   │     │   Backend   │     │  ML/DevOps  │
└──────┬───────┘     └──────┬──────┘     └─────┬───────┘
       │                    │                   │
       │                    │                   │
┌──────▼─────────────────────────────────────────────────────┐
│                                                             │
│  Developer 1               Developer 2         Developer 3 │
│  ─────────────             ─────────────       ─────────── │
│                                                             │
│  FRONTEND                  BACKEND             ML/DEVOPS   │
│  • React components        • API endpoints     • BLIP model│
│  • UI/UX design            • Business logic    • Model opt │
│  • Styling (CSS)           • Validation        • Docker    │
│  • Camera/Upload UI        • Error handling    • CI/CD     │
│  • State management        • Logging           • Monitoring│
│                                                             │
│  FILES                     FILES               FILES       │
│  • CameraScanner.js        • caption.py        • app.py    │
│  • ImageUpload.js          • quiz.py           • blip_*.py │
│  • App.js                  • audio.py          • docker-*  │
│  • api.js                  • main.py           • .github/  │
│  • Dockerfile              • services/         • infra/    │
│  • nginx.conf              • Dockerfile        • compose   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Pull Request Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                   PULL REQUEST FLOW                         │
└─────────────────────────────────────────────────────────────┘

1️⃣ CREATE FEATURE BRANCH
   Developer creates: feature/area-description
   │
   ▼
2️⃣ DEVELOP & COMMIT
   Multiple commits with clear messages
   │
   ▼
3️⃣ PUSH TO REMOTE
   git push -u origin feature/area-description
   │
   ▼
4️⃣ CREATE PULL REQUEST
   GitHub: develop ← feature/area-description
   │
   ▼
5️⃣ AUTOMATED CHECKS (CI/CD)
   ├─ Frontend build ✅
   ├─ Backend tests ✅
   ├─ ML service tests ✅
   ├─ Docker build ✅
   └─ Integration tests ✅
   │
   ▼
6️⃣ CODE REVIEW
   ├─ Reviewer 1 (Dev 2): ✅ Approved
   └─ Reviewer 2 (Dev 3): 🔄 Changes requested
   │
   ▼
7️⃣ ADDRESS FEEDBACK
   Developer makes changes, pushes
   │
   ▼
8️⃣ RE-REVIEW
   ├─ Reviewer 1 (Dev 2): ✅ Still approved
   └─ Reviewer 2 (Dev 3): ✅ Approved
   │
   ▼
9️⃣ MERGE
   Squash and merge to develop
   │
   ▼
🔟 CLEANUP
   Delete feature branch
   git branch -d feature/area-description
```

---

## 📅 Weekly Sprint Timeline

```
┌────────────────────────────────────────────────────────────┐
│                      SPRINT WEEK                           │
└────────────────────────────────────────────────────────────┘

MONDAY
├─ 9:00 AM  │ Sprint Planning Meeting
│           │ • Review backlog
│           │ • Assign issues
│           │ • Set sprint goals
│           │
├─ 10:00 AM │ Dev 1: Create feature/frontend-camera-improvements
│           │ Dev 2: Create feature/backend-quiz-validation
│           │ Dev 3: Create feature/ml-model-caching

TUESDAY - THURSDAY
├─ 9:00 AM  │ Daily Standup (15 min)
│           │ • What I did yesterday
│           │ • What I'm doing today
│           │ • Any blockers
│           │
├─ 9:15 AM  │ Development Time
│           │ • Code features
│           │ • Commit frequently
│           │ • Push to feature branches
│           │ • Create PRs
│           │
├─ 2:00 PM  │ Code Review Time
│           │ • Review teammates' PRs
│           │ • Provide feedback
│           │ • Approve or request changes

FRIDAY
├─ 9:00 AM  │ Daily Standup
│           │
├─ 10:00 AM │ Integration Testing
│           │ • Pull latest develop
│           │ • docker-compose up -d --build
│           │ • Test all features together
│           │ • Fix integration bugs
│           │
├─ 2:00 PM  │ Sprint Review/Demo
│           │ • Demo completed features
│           │ • Discuss what went well
│           │ • Plan next sprint
│           │
└─ 3:00 PM  │ Sprint Retrospective
            │ • What went well
            │ • What to improve
            │ • Action items
```

---

## 🔀 Merge Conflict Resolution Flow

```
┌─────────────────────────────────────────────────────────────┐
│                 CONFLICT RESOLUTION                         │
└─────────────────────────────────────────────────────────────┘

SCENARIO:
  Dev 1 edits: frontend/src/App.js (lines 10-20)
  Dev 2 edits: frontend/src/App.js (lines 15-25)
  Dev 1 merges first → Dev 2 gets conflict

RESOLUTION STEPS:

1️⃣ UPDATE YOUR BRANCH
   git checkout develop
   git pull origin develop
   git checkout feature/your-branch
   git merge develop
   │
   ▼
2️⃣ CONFLICT DETECTED
   CONFLICT (content): Merge conflict in frontend/src/App.js
   │
   ▼
3️⃣ OPEN FILE, SEE MARKERS
   <<<<<<< HEAD (your changes)
   const handleUpload = async (file) => {
   =======
   const handleImageUpload = async (selectedFile) => {
   >>>>>>> develop (their changes)
   │
   ▼
4️⃣ RESOLVE CONFLICT
   Option A: Keep yours
   Option B: Keep theirs
   Option C: Combine both
   Option D: Write new solution
   │
   ▼
5️⃣ REMOVE CONFLICT MARKERS
   Clean up <<<<<<, =======, >>>>>> markers
   │
   ▼
6️⃣ TEST YOUR CHANGES
   docker-compose up -d --build
   # Verify everything works
   │
   ▼
7️⃣ COMMIT RESOLUTION
   git add frontend/src/App.js
   git commit -m "merge: resolve conflict in App.js"
   │
   ▼
8️⃣ PUSH
   git push

WHEN TO ASK FOR HELP:
❌ Can't determine which change is correct
❌ Conflict affects critical functionality
❌ Multiple files with complex conflicts
✅ Solution: Pair program with teammate who made the other changes
```

---

## 🚀 Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     DEPLOYMENT PIPELINE                     │
└─────────────────────────────────────────────────────────────┘

                    LOCAL DEVELOPMENT
                           │
                           ▼
                    git push feature/...
                           │
                           ▼
                    ┌──────────────┐
                    │  GitHub PR   │
                    │  to develop  │
                    └──────┬───────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │   CI/CD Tests   │
                  │  • Frontend     │
                  │  • Backend      │
                  │  • ML Service   │
                  │  • Docker       │
                  │  • Integration  │
                  └────────┬────────┘
                           │
                    ┌──────▼──────┐
                    │   Reviews   │
                    │ (2 approvals)│
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │    Merge    │
                    │  to develop │
                    └──────┬──────┘
                           │
                           ▼
              ┌────────────────────────┐
              │  Development Deploy    │
              │  (Optional - staging)  │
              └────────────┬───────────┘
                           │
                    (After testing)
                           │
                           ▼
                    ┌──────────────┐
                    │  PR to main  │
                    └──────┬───────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │   CI/CD Tests   │
                  │  (Full suite)   │
                  └────────┬────────┘
                           │
                    ┌──────▼──────┐
                    │   Reviews   │
                    │ (2 approvals)│
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │    Merge    │
                    │   to main   │
                    └──────┬──────┘
                           │
                           ▼
                ┌──────────────────────┐
                │  Production Deploy   │
                │  • Tag release       │
                │  • Docker images     │
                │  • Live deployment   │
                └──────────────────────┘
```

---

## 📊 Code Review Checklist

### For Reviewers
- [ ] Code follows project style guidelines
- [ ] No hardcoded secrets or credentials
- [ ] Error handling is comprehensive
- [ ] Variable names are clear and descriptive
- [ ] Comments explain complex logic
- [ ] No console.log or debug prints in production code
- [ ] Tests cover new functionality
- [ ] Documentation updated if needed
- [ ] No unnecessary dependencies added
- [ ] Docker builds successfully

### Questions to Ask
1. Does this solve the problem completely?
2. Is there a simpler approach?
3. Will this scale with more users?
4. Are edge cases handled?
5. Is error handling robust?

### Review Comments Examples

**Good Comments** ✅:
- "Great work! Could we add error handling for the case when the image is too large?"
- "This looks good. Have you considered using async/await for better readability?"
- "Nice implementation! Can we add a unit test for this function?"

**Poor Comments** ❌:
- "This is wrong."
- "Why did you do it this way?"
- "I would have done this differently."

---

## 🎯 Issue Assignment Strategy

### GitHub Project Board (Kanban)

```
┌─────────────┬──────────┬─────────────┬────────────┬─────────┐
│   BACKLOG   │  TO DO   │ IN PROGRESS │  IN REVIEW │  DONE   │
├─────────────┼──────────┼─────────────┼────────────┼─────────┤
│             │          │             │            │         │
│ #45 Add     │ #12 Fix  │ #08 Camera  │ #05 CORS   │ #01 UI  │
│ database    │ upload   │ debug panel │ fix        │ setup   │
│             │ button   │             │            │         │
│ #46 Auth    │ (Dev 2)  │ (Dev 1)     │ (Dev 2)    │ #02 API │
│ system      │          │             │            │ routes  │
│             │ #13 Quiz │ #09 Model   │ #06 Upload │         │
│ #47 Mobile  │ API      │ caching     │ alignment  │ #03 BLIP│
│ app         │ (Dev 2)  │             │            │ fix     │
│             │          │ (Dev 3)     │ (Dev 1)    │         │
│             │ #14 CI/CD│             │            │ #04 Doc │
│             │ pipeline │ #10 Docker  │            │ update  │
│             │ (Dev 3)  │ optimize    │            │         │
│             │          │             │            │         │
│             │          │ (Dev 3)     │            │         │
└─────────────┴──────────┴─────────────┴────────────┴─────────┘

LEGEND:
• #XX = Issue number
• (Dev X) = Assigned developer
• Issues move left-to-right as work progresses
```

### Issue Assignment

**Priority Labels**:
- 🔴 `P0: Critical` - Blocking issue, immediate attention
- 🟠 `P1: High` - Important, resolve this sprint
- 🟡 `P2: Medium` - Normal priority
- 🟢 `P3: Low` - Nice to have

**Area Labels**:
- `frontend` - React/UI work
- `backend` - FastAPI/API work
- `ml` - Machine learning/models
- `devops` - Docker/CI/CD
- `documentation` - Docs updates

**Type Labels**:
- `bug` - Something broken
- `enhancement` - New feature
- `refactor` - Code improvement
- `test` - Testing work
- `chore` - Maintenance

---

## 🔄 Weekly Cycle Visualization

```
┌────────────────────────────────────────────────────────────────┐
│                       WEEK IN SPRINT                           │
└────────────────────────────────────────────────────────────────┘

MONDAY          TUESDAY-THURSDAY           FRIDAY
────────        ──────────────────         ──────

Planning        Development                Review
├─ Sprint       ├─ Daily standups          ├─ Integration
│  goals        ├─ Feature work            │  testing
├─ Issue        ├─ Code commits            ├─ Sprint demo
│  assign       ├─ Pull requests           ├─ Retrospective
└─ Branch       ├─ Code reviews            └─ Planning for
   creation     └─ Continuous merging         next sprint

Developer 1     Developer 1                Developer 1
creates         works on                   tests full
feature/        frontend-                  integration
frontend-*      camera                     with team
                                          
Developer 2     Developer 2                Developer 2
creates         works on                   reviews all
feature/        backend-                   merged
backend-*       quiz                       features
                                          
Developer 3     Developer 3                Developer 3
creates         works on                   deploys to
feature/        ml-optim                   staging env
ml-*            + CI/CD                    

────────        ──────────────────         ──────
 🚀 START        💻 BUILD                   ✅ SHIP
```

---

## 🎭 Parallel Development Example

### Scenario: All 3 Devs Working Simultaneously

```
TIME: Monday 10:00 AM - All start from develop
──────────────────────────────────────────────

Dev 1 Branch                Dev 2 Branch              Dev 3 Branch
────────────                ────────────              ────────────
feature/frontend-           feature/backend-          feature/ml-
camera-debug-panel          quiz-validation           model-caching

│                           │                         │
├─ Edit                     ├─ Edit                   ├─ Edit
│  CameraScanner.js         │  quiz.py                │  blip_captioner.py
│                           │                         │
├─ Commit                   ├─ Commit                 ├─ Commit
│  "feat: add debug"        │  "feat: validate quiz"  │  "perf: cache model"
│                           │                         │
├─ Push                     ├─ Push                   ├─ Push
│                           │                         │
└─ Create PR #12            └─ Create PR #13          └─ Create PR #14

────────────────────────────────────────────────────────────────

TIME: Tuesday - Reviews
──────────────────────────

Dev 1 reviews: PR #13, #14  Dev 2 reviews: PR #12, #14  Dev 3 reviews: PR #12, #13
Dev 1 approves both ✅      Dev 2 approves both ✅      Dev 3 approves both ✅

────────────────────────────────────────────────────────────────

TIME: Wednesday - All PRs merged to develop
───────────────────────────────────────────

develop branch now has:
├─ Camera debug panel (from Dev 1)
├─ Quiz validation (from Dev 2)
└─ Model caching (from Dev 3)

All devs pull latest develop:
git checkout develop
git pull origin develop

────────────────────────────────────────────────────────────────

TIME: Thursday - Integration Testing
────────────────────────────────────

All devs test together:
docker-compose down -v
docker-compose up -d --build

Test scenarios:
✅ Camera debug panel shows device info
✅ Quiz validates inputs correctly
✅ Model loads faster with caching

────────────────────────────────────────────────────────────────

TIME: Friday - Sprint Demo
──────────────────────────

Show stakeholders:
• New camera debug features
• Improved quiz validation
• Faster caption generation

Plan next sprint! 🚀
```

---

## 🏆 Best Practices Summary

### Do's ✅
- ✅ Create feature branches from develop
- ✅ Commit small, logical changes frequently
- ✅ Write descriptive commit messages
- ✅ Push to your branch daily
- ✅ Create PRs when feature is ready
- ✅ Request 2 reviewers
- ✅ Respond to review feedback within 24h
- ✅ Test locally before pushing
- ✅ Keep your branch updated with develop
- ✅ Delete branches after merge

### Don'ts ❌
- ❌ Commit directly to main or develop
- ❌ Force push to shared branches
- ❌ Commit secrets or API keys
- ❌ Create PRs with 50+ files changed
- ❌ Ignore review feedback
- ❌ Leave PRs open for weeks
- ❌ Merge without approvals
- ❌ Skip testing before pushing
- ❌ Use vague commit messages ("fix", "update")
- ❌ Work on the same files simultaneously (coordinate!)

---

## 📞 Communication Matrix

```
┌─────────────────────────────────────────────────────────────┐
│              WHO TO CONTACT FOR WHAT                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  FRONTEND ISSUES           → @Dev1-Frontend                │
│  • UI bugs                                                  │
│  • Component questions                                      │
│  • Styling problems                                         │
│  • React errors                                             │
│                                                             │
│  BACKEND ISSUES            → @Dev2-Backend                 │
│  • API endpoints                                            │
│  • Business logic                                           │
│  • Database queries                                         │
│  • CORS/auth issues                                         │
│                                                             │
│  ML/DEVOPS ISSUES          → @Dev3-MLDevOps                │
│  • Model performance                                        │
│  • Docker problems                                          │
│  • CI/CD pipeline                                           │
│  • Deployment issues                                        │
│                                                             │
│  ARCHITECTURE DECISIONS    → All 3 (team discussion)       │
│  • Major refactoring                                        │
│  • New dependencies                                         │
│  • Database schema changes                                  │
│  • Breaking API changes                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎓 Learning Path for Each Role

### Frontend Developer
**Week 1-2**: Setup & Basic Components
- React component lifecycle
- State management (useState, useEffect)
- API integration with fetch
- CSS styling for kids' UI

**Week 3-4**: Advanced Features
- Camera API integration
- File upload handling
- Error boundaries
- Responsive design

**Week 5-6**: Optimization
- Performance optimization
- Code splitting
- Accessibility (a11y)
- Testing (Jest, React Testing Library)

---

### Backend Developer
**Week 1-2**: Setup & Basic APIs
- FastAPI routing
- Request/response models (Pydantic)
- CORS configuration
- Logging

**Week 3-4**: Advanced Features
- File upload handling
- API validation
- Error handling
- Database integration (future)

**Week 5-6**: Optimization
- Async operations
- Caching strategies
- API rate limiting
- Security (authentication, authorization)

---

### ML/DevOps Developer
**Week 1-2**: Setup & Basic Model
- Hugging Face Transformers
- BLIP model usage
- FastAPI for ML serving
- Docker basics

**Week 3-4**: Advanced ML & Infrastructure
- Model optimization
- Caching strategies
- Docker multi-stage builds
- Docker Compose orchestration

**Week 5-6**: CI/CD & Production
- GitHub Actions workflows
- Automated testing
- Container registry
- Monitoring and logging

---

## 🔍 Decision Making Framework

```
┌─────────────────────────────────────────────────────────────┐
│                  WHEN TO MAKE DECISIONS                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  INDIVIDUAL DECISIONS (Just do it)                         │
│  • Variable naming                                          │
│  • Code formatting                                          │
│  • Component file structure                                 │
│  • Comment additions                                        │
│  • Minor refactoring within your area                      │
│                                                             │
│  TEAM DISCUSSION NEEDED (Slack/Standup)                    │
│  • New component architecture                               │
│  • API endpoint design                                      │
│  • Cross-service integration                                │
│  • Shared utility functions                                 │
│  • Breaking changes to existing APIs                        │
│                                                             │
│  FULL TEAM MEETING REQUIRED (Schedule meeting)             │
│  • Major architectural changes                              │
│  • New external dependencies                                │
│  • Database schema design                                   │
│  • Authentication/security changes                          │
│  • Technology stack changes                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📈 Success Metrics

### Team Performance
- **Sprint Velocity**: Issues completed per sprint
- **PR Merge Time**: Average time from PR to merge (target: < 24h)
- **Code Review Quality**: Bugs caught in review vs. production
- **Build Success Rate**: CI/CD pipeline success rate (target: > 95%)

### Code Quality
- **Test Coverage**: Target > 70%
- **Linting Errors**: Target 0 on merge
- **Code Duplication**: Minimize duplicated logic
- **Documentation**: All public APIs documented

### Collaboration
- **Review Participation**: All devs review >= 2 PRs/week
- **Standup Attendance**: 100% attendance or async update
- **Knowledge Sharing**: 1 tech talk per sprint
- **Pair Programming**: >= 1 session per sprint

---

**Ready to start? Check out the [Onboarding Guide](./ONBOARDING.md)!** 🚀
