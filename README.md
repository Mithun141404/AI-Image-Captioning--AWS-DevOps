# AI-Powered Educational Image Captioning App for Kids

An interactive educational platform that uses AI to generate simple, kid-friendly captions for images. Features include real-time camera scanning, image uploads, pronunciation audio, and gamified quizzes designed for children ages 3-10.

## 🎯 Main Features
- **📸 Real-Time Camera Scanner** - Live camera preview with instant AI captioning
- **📁 Image Upload** - Upload images for AI-generated captions
- **🤖 AI-Powered Captions** - BLIP model generates kid-friendly descriptions
- **🔊 Pronunciation Audio** - Text-to-speech for learning
- **🎮 Interactive Quiz** - Gamified learning based on captions
- **📊 Dashboard** - Track progress and view history
- **🐳 Fully Containerized** - Docker-based deployment

## 🏗️ Architecture

### Services
- **Frontend** (React.js) - Port 3000
  - Modern, colorful UI optimized for kids
  - Real-time camera integration with debug tools
  - Responsive design with animations
- **Backend** (FastAPI) - Port 8000
  - RESTful API with comprehensive logging
  - CORS-enabled for development
  - In-memory storage for demo (extensible to database)
- **ML Service** (BLIP) - Internal port 8000 (exposed as 8001)
  - Salesforce BLIP image captioning model
  - Optimized for kid-friendly outputs
  - Handles various image formats (JPEG, PNG, GIF)

### Technology Stack
- **Frontend**: React 18, Create React App, Modern CSS
- **Backend**: Python 3.10, FastAPI, Uvicorn
- **ML**: Hugging Face Transformers, PyTorch, BLIP
- **Infrastructure**: Docker, Docker Compose, Nginx
- **DevOps**: Multi-stage builds, containerization

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Git (for cloning the repository)
- 4GB+ RAM available for ML model

### One-Command Setup

```bash
# Clone the repository
git clone <repository-url>
cd ai-captioning-app

# Start all services (frontend, backend, ML service)
docker-compose up -d

# Open the app in your browser
# Windows:
start http://localhost:3000

# macOS/Linux:
open http://localhost:3000  # macOS
xdg-open http://localhost:3000  # Linux
```

That's it! The app should now be running at http://localhost:3000

### Verify Services

```bash
# Check all containers are running
docker-compose ps

# Expected output:
# NAME                               STATUS
# ai-captioning-app-frontend-1       Up
# ai-captioning-app-backend-1        Up
# ai-captioning-app-ml_service-1     Up

# View logs
docker-compose logs -f

# Test backend API
curl http://localhost:8000/

# Test ML service (internal)
docker-compose logs ml_service
```

## 🛠️ Development Setup

### Running Locally (without Docker)

#### Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3001
```

#### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### ML Service
```bash
cd ml_service
pip install -r requirements.txt
uvicorn app:app --reload --port 8001
```

### Building Frontend for Production

```bash
cd frontend
npm run build
# Build artifacts in frontend/build/

# Serve locally
npx serve -s build -l 3001
```

## 📁 Project Structure

```
ai-captioning-app/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── CameraScanner.js    # Live camera with debug tools
│   │   │   ├── ImageUpload.js      # File upload UI
│   │   │   ├── CaptionDisplay.js   # Caption presentation
│   │   │   ├── AudioPlayer.js      # Text-to-speech
│   │   │   └── Quiz.js             # Interactive quiz
│   │   ├── api.js            # API client
│   │   └── App.js            # Main app component
│   ├── Dockerfile            # Multi-stage build
│   ├── nginx.conf            # Nginx configuration
│   └── package.json
├── backend/                  # FastAPI backend
│   ├── routers/
│   │   ├── caption.py        # Caption generation endpoint
│   │   ├── quiz.py           # Quiz generation
│   │   ├── audio.py          # Audio generation
│   │   └── dashboard.py      # Analytics dashboard
│   ├── main.py               # FastAPI app with CORS
│   ├── Dockerfile
│   └── requirements.txt
├── ml_service/               # BLIP ML inference
│   ├── app.py                # ML service API
│   ├── blip_captioner.py     # BLIP model wrapper
│   ├── Dockerfile
│   └── requirements.txt
├── docker-compose.yml        # Service orchestration
└── README.md

```

## 🔧 Configuration

### Environment Variables

#### Backend (`docker-compose.yml`)
```yaml
environment:
  - ML_SERVICE_URL=http://ml_service:8000/caption
  - SECRET_KEY=supersecretkey
```

#### Frontend
```bash
# .env file (optional)
REACT_APP_API_URL=http://localhost:8000
```

### CORS Settings

The backend is configured to allow requests from:
- `http://localhost:3000` (Docker frontend)
- `http://localhost:3001` (Local development)

To add more origins, edit `backend/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **"This site can't be reached"** | Ensure Docker containers are running: `docker-compose ps` |
| **"Failed to get caption"** | Check CORS settings and verify backend logs: `docker-compose logs backend` |
| **Port 3000 already in use** | Stop conflicting service or change port in `docker-compose.yml` |
| **Camera not working** | Grant camera permissions in browser settings; use debug panel in CameraScanner |
| **ML service slow on first run** | BLIP model downloads on first start (~1GB); subsequent runs are fast |
| **Out of memory** | Increase Docker memory limit to 4GB+ in Docker Desktop settings |

### Debug Commands

```bash
# View real-time logs
docker-compose logs -f backend
docker-compose logs -f ml_service

# Restart specific service
docker-compose restart backend

# Rebuild after code changes
docker-compose up -d --build

# Stop all services
docker-compose down

# Remove all containers and volumes
docker-compose down -v

# Check resource usage
docker stats
```

### Camera Scanner Debug

The CameraScanner component includes a built-in debug panel:
1. Click **"Show Debug Info"**
2. Click **"Run Full Debug"**
3. View camera enumeration, permissions, and connection status
4. Use **"Copy Debug"** to share diagnostic info

## 🎨 Features in Detail

### Real-Time Camera Scanner
- **Live Preview**: 400×400 square camera display
- **Debug Tools**: Device enumeration, permission checks, multi-strategy getUserMedia
- **Auto-Scan**: Configurable interval scanning (default 3 seconds)
- **Scan Counter**: Track number of scans performed
- **Error Handling**: User-friendly error messages with retry logic

### Image Upload
- **Styled UI**: Gradient buttons matching app theme
- **File Preview**: Shows selected filename
- **Loading States**: Visual feedback during upload
- **Error Messages**: Clear error reporting

### Caption Generation
- **BLIP Model**: Salesforce/blip-image-captioning-base
- **Kid-Friendly**: Captions optimized for ages 3-10
- **Fast Inference**: Typically <2 seconds per image
- **Multiple Formats**: JPEG, PNG, GIF support

## 📊 API Endpoints

### Backend API (Port 8000)

```bash
# Health check
GET /
Response: {"message": "AI Captioning Backend is running"}

# Generate caption
POST /caption/
Body: multipart/form-data with 'image' file
Response: {"caption": "a description of the image"}

# Generate quiz
POST /quiz/
Body: {"caption": "image caption text"}
Response: {"quiz": {...}}

# Generate audio
POST /audio/
Body: {"caption": "text to speak"}
Response: {"audio_url": "..."}

# Dashboard
GET /dashboard/
Response: {"history": [...]}
```

## 🚢 Deployment

### Docker Compose (Production)

```bash
# Build and start all services
docker-compose up -d --build

# Scale services (if needed)
docker-compose up -d --scale backend=2

# Update specific service
docker-compose up -d --no-deps --build backend
```

### Using Pre-built Images

```bash
# Tag images
docker tag ai-captioning-app-frontend:latest your-registry/frontend:latest
docker tag ai-captioning-app-backend:latest your-registry/backend:latest
docker tag ai-captioning-app-ml_service:latest your-registry/ml_service:latest

# Push to registry
docker push your-registry/frontend:latest
docker push your-registry/backend:latest
docker push your-registry/ml_service:latest
```

## 🔐 Security Notes

- **CORS**: Configure allowed origins in production
- **Secrets**: Use environment variables for sensitive data
- **API Keys**: Never commit credentials to version control
- **HTTPS**: Use reverse proxy (nginx/traefik) with SSL in production
- **Rate Limiting**: Implement rate limiting for production APIs

## 📈 Performance

- **First Load**: ~1-2s (model download on initial ML service start)
- **Subsequent Loads**: <100ms (static assets cached)
- **Caption Generation**: ~1-2s per image
- **Camera Capture**: Real-time, 30fps preview
- **Memory Usage**:
  - Frontend: ~50MB
  - Backend: ~100MB
  - ML Service: ~2GB (model in memory)

## 🧪 Testing

```bash
# Test backend endpoint
curl -X POST http://localhost:8000/caption/ \
  -F "image=@test.png"

# Test with debug logging
docker-compose logs -f backend ml_service

# Browser console
# Open DevTools (F12) to view network requests and errors
```

## � Team Collaboration

### For Teams of 3+ Developers

This project is set up for collaborative development with comprehensive Git workflows and CI/CD pipelines.

**📚 Team Documentation**:
- **[Team Workflow Guide](docs/TEAM_WORKFLOW.md)** - Complete Git collaboration guide
- **[Git Quick Reference](docs/GIT_QUICK_REFERENCE.md)** - Git commands cheat sheet
- **[Onboarding Checklist](docs/ONBOARDING.md)** - New developer setup guide
- **[Team Setup Summary](docs/TEAM_SETUP_SUMMARY.md)** - Complete team organization overview

**Recommended Team Structure**:
- **Developer 1**: Frontend Lead (React, UI/UX)
- **Developer 2**: Backend Lead (FastAPI, APIs)
- **Developer 3**: ML/DevOps Lead (BLIP, Docker, CI/CD)

**Git Workflow**:
```bash
# Quick start for team members
git checkout develop
git pull origin develop
git checkout -b feature/your-feature
# ... make changes ...
git commit -m "feat: description"
git push -u origin feature/your-feature
# Create Pull Request → Get 2 reviews → Merge
```

**Branch Structure**:
- `main` - Production (protected, requires 2 approvals)
- `develop` - Integration (protected, requires 1 approval)
- `feature/*` - Individual work branches

---

## �📝 Development Notes

### Recent Changes
- ✅ Fixed BLIP processor image channel normalization (added `input_data_format="channels_last"`)
- ✅ Added comprehensive logging to backend caption router
- ✅ Rewrote CameraScanner with debug panel and device enumeration
- ✅ Updated ImageUpload UI with styled buttons and filename display
- ✅ Fixed CORS to support multiple frontend ports (3000, 3001)
- ✅ Containerized frontend with nginx reverse proxy
- ✅ Updated all components with colorful, kid-friendly UI
- ✅ Added team collaboration documentation and Git workflows
- ✅ Set up CI/CD pipeline with GitHub Actions
- ✅ Created PR and issue templates

### Known Limitations
- In-memory storage (captions lost on restart)
- No user authentication (demo mode)
- Single ML model (no model switching)
- Browser camera permissions required for CameraScanner

### Future Enhancements
- Database integration (PostgreSQL/MongoDB)
- User accounts and authentication
- Cloud storage for images (S3/GCS)
- Multiple ML model support
- Progressive Web App (PWA) support
- Mobile app (React Native)

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Support

For issues and questions:
- Open an issue on GitHub
- Check troubleshooting section above
- Review Docker logs for detailed errors

---

**Built with ❤️ for kids' education**
