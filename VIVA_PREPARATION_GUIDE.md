# 🎓 VIVA PREPARATION GUIDE - AI Captioning App

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Design](#architecture--design)
3. [Terraform Deep Dive](#terraform-deep-dive)
4. [Docker & Containerization](#docker--containerization)
5. [Kubernetes Orchestration](#kubernetes-orchestration)
6. [AWS Services](#aws-services)
7. [Backend Development](#backend-development)
8. [Frontend Development](#frontend-development)
9. [Machine Learning Integration](#machine-learning-integration)
10. [DevOps & CI/CD](#devops--cicd)
11. [Common Viva Questions & Answers](#common-viva-questions--answers)

---

## 1. PROJECT OVERVIEW

### What is this project?
**Answer:** An AI-powered educational image captioning application for kids ages 3-10. It uses the BLIP (Bootstrapping Language-Image Pre-training) model to generate kid-friendly captions from uploaded images, provides text-to-speech pronunciation, and creates interactive quizzes based on the captions.

### Key Features:
1. **Real-time camera scanner** - Live camera preview with instant captioning
2. **Image upload** - Upload images for AI-generated captions
3. **AI captions** - BLIP model generates descriptions
4. **Text-to-speech** - Pronunciation audio for learning
5. **Interactive quiz** - Gamified learning based on captions
6. **Dashboard** - Track progress and view history

### Technology Stack:
- **Frontend**: React.js 18, Create React App
- **Backend**: Python 3.10, FastAPI, Uvicorn
- **ML Service**: Hugging Face Transformers, PyTorch, BLIP
- **Storage**: AWS S3 (images), DynamoDB (metadata)
- **Infrastructure**: Docker, Docker Compose, Kubernetes, Terraform
- **Cloud**: AWS (S3, DynamoDB)

---

## 2. ARCHITECTURE & DESIGN

### Microservices Architecture

**Q: Why did you use microservices?**

**Answer:** 
```
Our application uses a 3-tier microservices architecture:

1. Frontend Service (React)
   - User interface
   - Runs on Nginx
   - Port 3000

2. Backend Service (FastAPI)
   - Business logic
   - API endpoints
   - Port 8000

3. ML Service (BLIP)
   - Image captioning
   - Isolated ML workload
   - Port 8001

Benefits:
✅ Independent scaling (ML service needs more resources)
✅ Technology flexibility (Python backend, React frontend)
✅ Fault isolation (ML crash doesn't affect frontend)
✅ Independent deployment
```

### Data Flow

```
User → Frontend (React)
  ↓
  Uploads Image
  ↓
Backend (FastAPI) → Receives image
  ↓
  Forwards to ML Service
  ↓
ML Service (BLIP) → Generates caption
  ↓
  Returns caption
  ↓
Backend → Stores in AWS
  ├─ Image → S3
  └─ Metadata → DynamoDB
  ↓
  Returns caption to Frontend
  ↓
Frontend → Displays caption + generates quiz
```

### Why This Architecture?

**Separation of Concerns:**
- Frontend handles UI/UX
- Backend handles business logic, auth, storage
- ML service handles heavy ML inference

**Scalability:**
- ML service can scale independently (uses HPA in Kubernetes)
- Backend can scale based on API traffic
- Frontend can be cached/served via CDN

---

## 3. TERRAFORM DEEP DIVE ⭐⭐⭐

### What is Terraform?

**Answer:** Terraform is an Infrastructure as Code (IaC) tool that allows you to define and provision cloud infrastructure using declarative configuration files.

### How Terraform Works in Your Project

#### 3.1 Configuration Files

**File: `infra/terraform/main.tf`**

```hcl
provider "aws" {
  region = var.aws_region
}

resource "aws_s3_bucket" "images" {
  bucket = var.s3_bucket_name
}

resource "aws_dynamodb_table" "captions" {
  name         = var.dynamodb_table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "user_id"
  range_key    = "image_id"

  attribute {
    name = "user_id"
    type = "S"
  }
  attribute {
    name = "image_id"
    type = "S"
  }
}

variable "aws_region" {
  default = "ap-south-1"
}

variable "s3_bucket_name" {
  default = "krisghhhh"
}

variable "dynamodb_table_name" {
  default = "krissssghhhh"
}
```

#### 3.2 Terraform Workflow

**Q: Explain how Terraform works step by step?**

**Answer:**

```
1. WRITE CONFIGURATION (main.tf)
   - Define resources (S3, DynamoDB)
   - Define variables (region, names)
   - Define provider (AWS)

2. TERRAFORM INIT
   Command: terraform init
   What it does:
   - Downloads AWS provider plugin
   - Initializes backend
   - Creates .terraform directory
   - Downloads dependencies

3. TERRAFORM PLAN
   Command: terraform plan
   What it does:
   - Reads current AWS state
   - Compares with desired state (main.tf)
   - Shows what will be created/modified/destroyed
   - No actual changes made
   
   Output example:
   + aws_s3_bucket.images (will be created)
   + aws_dynamodb_table.captions (will be created)

4. TERRAFORM APPLY
   Command: terraform apply
   What it does:
   - Executes the plan
   - Creates actual AWS resources
   - Updates state file (terraform.tfstate)
   - Shows outputs
   
   Creates:
   ✅ S3 bucket: krisghhhh
   ✅ DynamoDB table: krissssghhhh

5. TERRAFORM STATE
   File: terraform.tfstate
   - Tracks current infrastructure state
   - Maps configuration to real resources
   - Stores resource IDs, attributes
```

#### 3.3 Why Terraform vs Manual Creation?

**Q: Why not create resources manually in AWS Console?**

**Answer:**

| Aspect | Manual Console | Terraform (IaC) |
|--------|----------------|-----------------|
| **Repeatability** | ❌ Manual each time | ✅ Run once, replicate anywhere |
| **Version Control** | ❌ No history | ✅ Git tracks all changes |
| **Documentation** | ❌ Separate docs | ✅ Code IS documentation |
| **Collaboration** | ❌ Hard to share | ✅ Team can review/approve |
| **Disaster Recovery** | ❌ Rebuild manually | ✅ terraform apply restores |
| **Multi-environment** | ❌ Repeat for dev/staging/prod | ✅ One config, multiple envs |

#### 3.4 Terraform Key Concepts

**Resources:**
```hcl
resource "aws_s3_bucket" "images" {
  # This is a resource block
  # Type: aws_s3_bucket
  # Name: images (local reference)
}
```

**Variables:**
```hcl
variable "aws_region" {
  default = "ap-south-1"
  # Parameterizes configuration
  # Can be overridden at runtime
}
```

**Outputs:**
```hcl
output "s3_bucket_name" {
  value = aws_s3_bucket.images.bucket
  # Exposes values after creation
  # Used to pass to other systems
}
```

**Provider:**
```hcl
provider "aws" {
  region = var.aws_region
  # Configures AWS SDK
  # Handles authentication
}
```

#### 3.5 Terraform State Management

**Q: What is terraform.tfstate and why is it important?**

**Answer:**

```
terraform.tfstate is a JSON file that:

1. Tracks Real Infrastructure
   - Maps configuration to actual AWS resources
   - Stores resource IDs (bucket ARN, table name)
   - Stores attributes (region, creation time)

2. Enables Planning
   - Terraform compares state with config
   - Determines what changes are needed
   - Avoids recreating existing resources

3. Dependency Tracking
   - Understands resource relationships
   - Creates resources in correct order
   - Handles dependencies automatically

Example state:
{
  "resources": [{
    "type": "aws_s3_bucket",
    "name": "images",
    "instances": [{
      "attributes": {
        "bucket": "krisghhhh",
        "region": "ap-south-1",
        "arn": "arn:aws:s3:::krisghhhh"
      }
    }]
  }]
}
```

#### 3.6 Terraform in Your Project Flow

```
Developer writes main.tf
  ↓
Commits to Git
  ↓
terraform init (downloads providers)
  ↓
terraform plan (previews changes)
  ↓
Review plan
  ↓
terraform apply (creates AWS resources)
  ↓
Outputs: bucket_name, table_name
  ↓
Use outputs in docker-compose.yml
  ↓
Application uses AWS resources
```

#### 3.7 Terraform Best Practices You Used

1. **Variables for Flexibility**
   ```hcl
   variable "s3_bucket_name" {
     default = "krisghhhh"
   }
   ```
   - Easy to change bucket name
   - Can override via CLI: `terraform apply -var="s3_bucket_name=new-name"`

2. **Outputs for Integration**
   ```hcl
   output "s3_bucket_name" {
     value = aws_s3_bucket.images.bucket
   }
   ```
   - Pass values to other tools
   - Document created resources

3. **Remote Backend** (production best practice)
   ```hcl
   terraform {
     backend "s3" {
       bucket = "terraform-state-bucket"
       key    = "ai-caption-app/terraform.tfstate"
       region = "ap-south-1"
     }
   }
   ```
   - Stores state in S3 (not locally)
   - Enables team collaboration
   - Provides state locking

---

## 4. DOCKER & CONTAINERIZATION

### What is Docker?

**Answer:** Docker is a containerization platform that packages applications with their dependencies into lightweight, portable containers.

### Why Docker in Your Project?

**Q: Why did you containerize your application?**

**Answer:**

```
1. Consistency Across Environments
   ✅ "Works on my machine" problem solved
   ✅ Same container runs on dev, staging, prod
   ✅ Same container runs on Windows, Mac, Linux

2. Dependency Isolation
   ✅ Frontend has Node.js dependencies
   ✅ Backend has Python dependencies
   ✅ ML service has PyTorch, CUDA dependencies
   ✅ No conflicts between services

3. Easy Deployment
   ✅ docker-compose up (entire stack running)
   ✅ No manual installation of dependencies
   ✅ Reproducible builds

4. Scalability
   ✅ Easy to run multiple instances
   ✅ Kubernetes can orchestrate containers
   ✅ Load balancing multiple containers
```

### Docker Components in Your Project

#### 4.1 Dockerfiles

**Backend Dockerfile:**
```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Explanation:**
- `FROM python:3.10-slim` - Base image (Python 3.10)
- `WORKDIR /app` - Set working directory
- `COPY requirements.txt` - Copy dependencies
- `RUN pip install` - Install Python packages
- `COPY . .` - Copy application code
- `CMD` - Command to run when container starts

**Frontend Dockerfile:**
```dockerfile
# Build stage
FROM node:18-slim as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

**Multi-stage build explanation:**
- Stage 1: Build React app (node:18-slim)
- Stage 2: Serve with Nginx (nginx:alpine)
- **Benefit**: Final image is smaller (only production files)

#### 4.2 Docker Compose

**File: `docker-compose.yml`**

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - S3_BUCKET=krisghhhh
      - AWS_REGION=ap-south-1
    depends_on:
      - ml_service

  ml_service:
    build: ./ml_service
    ports:
      - "8001:8000"

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

**Q: Explain docker-compose and why you used it?**

**Answer:**

```
Docker Compose orchestrates multi-container applications.

Without Compose (manual):
docker build -t ml_service ./ml_service
docker run -d -p 8001:8000 ml_service
docker build -t backend ./backend
docker run -d -p 8000:8000 --link ml_service backend
docker build -t frontend ./frontend
docker run -d -p 3000:80 --link backend frontend

With Compose (simple):
docker-compose up

Benefits:
✅ Single command to start all services
✅ Automatic networking between containers
✅ Dependency management (depends_on)
✅ Environment variable management
✅ Easy to restart/rebuild services
```

#### 4.3 Docker Networking

**Q: How do services communicate in Docker?**

**Answer:**

```
Docker Compose creates a default bridge network:

Network: ai-captioning-app_final-1_default

Services can communicate by service name:
- Frontend calls: http://backend:8000
- Backend calls: http://ml_service:8000

DNS Resolution:
Docker's embedded DNS server resolves:
- "backend" → container IP (172.19.0.3)
- "ml_service" → container IP (172.19.0.2)

Port Mapping:
- External (host) → Internal (container)
- 3000:80 means:
  - Host port 3000 → Container port 80
  - Users access: localhost:3000
  - Nginx inside container listens on 80
```

---

## 5. KUBERNETES ORCHESTRATION

### What is Kubernetes?

**Answer:** Kubernetes is a container orchestration platform that automates deployment, scaling, and management of containerized applications.

### Kubernetes Components in Your Project

#### 5.1 Backend Deployment

**File: `infra/k8s/backend.yaml`**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
spec:
  replicas: 2  # Run 2 instances
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: <your-backend-image>
        ports:
        - containerPort: 8000
        env:
        - name: S3_BUCKET
          value: krisghhhh
        resources:
          requests:
            cpu: "200m"
            memory: "256Mi"
          limits:
            cpu: "1"
            memory: "1Gi"
---
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  selector:
    app: backend
  ports:
    - protocol: TCP
      port: 8000
      targetPort: 8000
```

**Q: Explain Kubernetes Deployment vs Service?**

**Answer:**

```
DEPLOYMENT:
- Manages Pods (running containers)
- Ensures desired state (replicas: 2)
- Rolling updates
- Auto-restart failed containers
- Declarative: "I want 2 backend pods"

SERVICE:
- Load balancer for Pods
- Provides stable IP/DNS name
- Routes traffic to healthy Pods
- Internal: ClusterIP (backend, ml_service)
- External: LoadBalancer (frontend)

Example:
Deployment creates:
- backend-pod-1 (IP: 10.0.1.5)
- backend-pod-2 (IP: 10.0.1.8)

Service provides:
- Stable DNS: backend.default.svc.cluster.local
- Load balances between pod-1 and pod-2
```

#### 5.2 HorizontalPodAutoscaler (HPA)

**File: `infra/k8s/ml_service.yaml`**

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ml-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ml-service
  minReplicas: 1
  maxReplicas: 5
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 60
```

**Q: Explain HPA and why it's important for ML service?**

**Answer:**

```
HPA (HorizontalPodAutoscaler) automatically scales pods:

How it works:
1. Monitors CPU usage of ml-service pods
2. If CPU > 60% average:
   - Scales UP (adds more pods)
   - Max: 5 pods
3. If CPU < 60% for a while:
   - Scales DOWN (removes pods)
   - Min: 1 pod

Why for ML Service?
✅ ML inference is CPU-intensive
✅ Traffic varies (peak hours vs off-hours)
✅ Cost optimization (scale down when idle)
✅ Performance (scale up during high load)

Example:
Normal load: 1 pod (sufficient)
10 users uploading: CPU hits 90% → HPA scales to 3 pods
100 users: CPU still high → HPA scales to 5 pods (max)
Night time: Low traffic → HPA scales down to 1 pod
```

#### 5.3 Resource Management

**Q: Why set resource requests and limits?**

**Answer:**

```yaml
resources:
  requests:
    cpu: "200m"      # Guaranteed minimum
    memory: "256Mi"
  limits:
    cpu: "1"         # Maximum allowed
    memory: "1Gi"
```

```
REQUESTS (Guaranteed):
- Scheduler ensures node has this capacity
- Pod won't be scheduled if not available
- Used for capacity planning

LIMITS (Maximum):
- Container can't exceed this
- Prevents one pod from hogging resources
- CPU: Throttled if exceeded
- Memory: Killed (OOMKilled) if exceeded

Example:
Backend requests: 200m CPU (0.2 cores)
ML service requests: 500m CPU (0.5 cores)

Node with 2 CPUs can run:
- 10 backend pods OR
- 4 ML service pods OR
- Mix of both
```

---

## 6. AWS SERVICES

### 6.1 Amazon S3

**Q: Why S3 for image storage?**

**Answer:**

```
S3 (Simple Storage Service) benefits:

✅ Scalability
   - Unlimited storage
   - No capacity planning needed

✅ Durability
   - 99.999999999% (11 nines)
   - Data replicated across multiple AZs

✅ Cost-effective
   - Pay per GB stored
   - Free tier: 5GB/month

✅ HTTP access
   - Direct image URLs
   - Can serve images to frontend

✅ Integration
   - boto3 SDK (Python)
   - Easy upload/download

Our usage:
Bucket: krisghhhh
Structure: images/demo-user/{uuid}_{filename}.jpg
```

**Code: `backend/services/s3_uploader.py`**

```python
import boto3

class S3Uploader:
    def __init__(self, bucket, region):
        self.s3 = boto3.client("s3", region_name=region)
        self.bucket = bucket
    
    def upload_image(self, image_bytes, key):
        self.s3.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=image_bytes,
            ContentType="image/jpeg"
        )
        url = f"https://{self.bucket}.s3.{self.s3.meta.region_name}.amazonaws.com/{key}"
        return url
```

### 6.2 Amazon DynamoDB

**Q: Why DynamoDB for metadata storage?**

**Answer:**

```
DynamoDB benefits:

✅ NoSQL (Flexible schema)
   - Store varied caption metadata
   - Easy to add new fields

✅ Serverless
   - No server management
   - Auto-scaling
   - Pay per request

✅ Performance
   - Single-digit millisecond latency
   - High throughput

✅ Integrated
   - boto3 SDK
   - AWS ecosystem

Our schema:
Table: krissssghhhh
Primary key:
  - Partition key: user_id (HASH)
  - Sort key: image_id (RANGE)

Item structure:
{
  "user_id": "demo-user",
  "image_id": "uuid-123",
  "filename": "sunset.jpg",
  "caption": "a beautiful sunset",
  "image_url": "https://s3.../image.jpg",
  "timestamp": "2025-10-23T..."
}
```

**Code: `backend/services/dynamodb_client.py`**

```python
import boto3
from boto3.dynamodb.conditions import Key

class DynamoDBClient:
    def __init__(self, table_name, region):
        self.dynamodb = boto3.resource("dynamodb", region_name=region)
        self.table = self.dynamodb.Table(table_name)
    
    def put_item(self, item):
        self.table.put_item(Item=item)
    
    def query_by_user(self, user_id):
        response = self.table.query(
            KeyConditionExpression=Key('user_id').eq(user_id)
        )
        return response['Items']
```

**Q: Hash key vs Range key in DynamoDB?**

**Answer:**

```
HASH KEY (Partition Key):
- user_id
- Determines which partition stores the item
- Used for: "Get all items for user X"

RANGE KEY (Sort Key):
- image_id
- Sorts items within partition
- Enables: "Get image Y for user X"

Query patterns:
1. Get all captions for a user:
   user_id = "demo-user"
   
2. Get specific caption:
   user_id = "demo-user" AND image_id = "123"

3. Get latest N captions:
   user_id = "demo-user"
   Sorted by image_id (timestamp-based)
```

---

## 7. BACKEND DEVELOPMENT

### 7.1 FastAPI Framework

**Q: Why FastAPI instead of Flask or Django?**

**Answer:**

```
FastAPI advantages:

✅ Performance
   - Built on Starlette (ASGI)
   - Async/await support
   - One of fastest Python frameworks

✅ Automatic API Docs
   - Swagger UI at /docs
   - ReDoc at /redoc
   - No extra code needed

✅ Type Safety
   - Pydantic models
   - Validation automatic
   - Better IDE support

✅ Modern Python
   - Python 3.10+ features
   - Type hints
   - Async operations

Our backend:
- FastAPI app
- CORS middleware
- Routers for organization
- Async upload handling
```

### 7.2 Backend Architecture

**File: `backend/main.py`**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import caption, quiz, audio, dashboard

app = FastAPI(title="AI Captioning Backend API")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(caption.router)
app.include_router(quiz.router)
app.include_router(audio.router)
app.include_router(dashboard.router)
```

**Q: Explain CORS and why you need it?**

**Answer:**

```
CORS (Cross-Origin Resource Sharing)

Problem:
Frontend (http://localhost:3000)
Backend (http://localhost:8000)
← Different origins!

Browser blocks requests by default (security)

Solution: CORS middleware
- Allows specific origins
- Allows credentials (cookies)
- Allows all methods (GET, POST, etc.)

Our config:
allow_origins = ["http://localhost:3000"]
- Frontend can call backend
- Other origins blocked
```

### 7.3 Dual-Mode Backend (AWS + Demo)

**Q: Explain your AWS integration strategy?**

**Answer:**

```python
# Backend detects if AWS is configured
s3_uploader = None
dynamodb_client = None

try:
    s3_bucket = os.getenv("S3_BUCKET")
    if s3_bucket and s3_bucket != "your-s3-bucket":
        s3_uploader = S3Uploader(bucket=s3_bucket)
        logger.info("✅ S3 uploader initialized")
    else:
        logger.warning("⚠️ AWS not configured - demo mode")
except Exception as e:
    logger.warning(f"Could not initialize AWS: {e}")

# In upload handler:
if s3_uploader:
    # Upload to S3
    image_url = s3_uploader.upload_image(image_bytes, key)
else:
    # Store in memory (demo mode)
    captions_storage.append(caption_data)
```

**Benefits:**
```
✅ Works immediately (no AWS setup needed)
✅ Production-ready (supports AWS)
✅ Graceful degradation
✅ Easy local development
✅ Same code for all environments
```

---

## 8. FRONTEND DEVELOPMENT

### 8.1 React Architecture

**Q: Why React for frontend?**

**Answer:**

```
React benefits:

✅ Component-based
   - Reusable UI components
   - Easier maintenance
   - Modular code

✅ Virtual DOM
   - Fast rendering
   - Efficient updates

✅ Rich Ecosystem
   - npm packages
   - Large community
   - Good documentation

✅ Responsive
   - Single Page App (SPA)
   - Fast user experience
   - No page reloads

Our components:
- ImageUpload.js (file picker)
- CameraScanner.js (live camera)
- CaptionDisplay.js (show captions)
- AudioPlayer.js (text-to-speech)
- Quiz.js (interactive quiz)
- Dashboard.js (history tracking)
```

### 8.2 API Integration

**File: `frontend/src/api.js`**

```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const uploadImage = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  const response = await fetch(`${API_URL}/caption/`, {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) throw new Error('Upload failed');
  return response.json();
};
```

**Q: How does frontend communicate with backend?**

**Answer:**

```
Process:
1. User selects image
2. JavaScript creates FormData
3. fetch() sends POST to backend
4. Backend processes image
5. Returns JSON: {caption: "..."}
6. Frontend displays caption

Environment-based URL:
- Development: localhost:8000
- Production: Set REACT_APP_API_URL
- Docker: backend service name

Error handling:
- Try-catch for network errors
- Display user-friendly messages
- Retry logic for failures
```

### 8.3 Production Build

**Q: What happens when you run `npm run build`?**

**Answer:**

```
Build process:
1. Webpack bundles JavaScript
2. Babel transpiles JSX → JS
3. Minifies code (removes whitespace)
4. Optimizes assets
5. Creates /build directory

Output:
build/
  static/
    js/
      main.4dafdd1c.js (minified React app)
    css/
      main.abc123.css
  index.html (entry point)

Production optimizations:
✅ Code splitting
✅ Tree shaking (remove unused code)
✅ Minification
✅ Gzip compression

Nginx serves:
- Static files from /build
- All routes → index.html (SPA routing)
```

---

## 9. MACHINE LEARNING INTEGRATION

### 9.1 BLIP Model

**Q: What is BLIP and how does it work?**

**Answer:**

```
BLIP (Bootstrapping Language-Image Pre-training)

What it does:
Generates natural language descriptions of images

Architecture:
1. Vision Encoder (ViT)
   - Processes image
   - Extracts visual features
   
2. Text Decoder (Transformer)
   - Generates caption
   - Uses visual features + language model

Training:
- Pre-trained on millions of image-text pairs
- Fine-tuned for caption generation

Our implementation:
Model: Salesforce/blip-image-captioning-base
Framework: Hugging Face Transformers
Hardware: CPU (can use GPU if available)
```

**File: `ml_service/blip_captioner.py`**

```python
from transformers import BlipProcessor, BlipForConditionalGeneration
from PIL import Image
import io

class BLIPCaptioner:
    def __init__(self):
        self.processor = BlipProcessor.from_pretrained(
            "Salesforce/blip-image-captioning-base"
        )
        self.model = BlipForConditionalGeneration.from_pretrained(
            "Salesforce/blip-image-captioning-base"
        )
    
    def generate_caption(self, image_bytes):
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            
            # Process image
            inputs = self.processor(
                image,
                return_tensors="pt",
                input_data_format="channels_last"
            )
            
            # Generate caption
            output = self.model.generate(**inputs)
            caption = self.processor.decode(output[0], skip_special_tokens=True)
            
            return caption
        except Exception as e:
            raise RuntimeError(f"Caption generation failed: {e}")
```

**Q: Why separate ML service instead of backend?**

**Answer:**

```
Separation benefits:

✅ Resource Isolation
   - ML needs GPU/more RAM
   - Backend needs less
   - Scale independently

✅ Technology Flexibility
   - ML service: PyTorch, CUDA
   - Backend: FastAPI
   - No dependency conflicts

✅ Fault Isolation
   - ML service crash doesn't affect backend
   - Can restart ML service independently

✅ Scalability
   - HPA for ML service (CPU-based)
   - Backend scales differently
   - Different scaling policies

✅ Development
   - ML team works on ML service
   - Backend team works on APIs
   - Clear boundaries
```

### 9.2 Model Loading

**Q: When does the BLIP model load?**

**Answer:**

```
Model loading:
1. Container starts
2. __init__ runs
3. Downloads model (~1GB first time)
4. Loads into memory (~2GB RAM)
5. Ready for inference

First request:
- Slow (model download)
- ~30-60 seconds

Subsequent requests:
- Fast (~1-2 seconds per caption)
- Model cached

Production optimization:
- Pre-download model in Docker image
- Keep container running (don't restart)
- Use GPU for faster inference
```

---

## 10. DEVOPS & CI/CD

### 10.1 Development Workflow

```
1. Local Development
   - docker-compose up
   - Hot reload (code changes)
   - Test locally

2. Git Workflow
   - Feature branch
   - Commit changes
   - Push to GitHub

3. CI/CD Pipeline (if implemented)
   - GitHub Actions
   - Run tests
   - Build Docker images
   - Push to registry

4. Deployment
   - Kubernetes deployment
   - Rolling update
   - Zero downtime

5. Monitoring
   - Container logs
   - CloudWatch (AWS)
   - Metrics dashboard
```

### 10.2 Environment Management

**Q: How do you manage different environments?**

**Answer:**

```
Development:
- docker-compose.yml
- Local storage (in-memory)
- Dev credentials
- Debug logging

Staging:
- Kubernetes (staging namespace)
- AWS staging resources
- Staging credentials
- Info logging

Production:
- Kubernetes (prod namespace)
- AWS production resources
- Prod credentials (secrets)
- Error logging only

Configuration:
- Environment variables
- ConfigMaps (Kubernetes)
- Secrets (encrypted credentials)
```

---

## 11. COMMON VIVA QUESTIONS & ANSWERS

### General Questions

**Q: What challenges did you face?**

**Answer:**
```
1. BLIP Model Integration
   - Challenge: Model memory usage (~2GB)
   - Solution: Separate ML service with resource limits
   
2. AWS Permissions
   - Challenge: IAM user permissions
   - Solution: Manual resource creation, documented process
   
3. Docker Image Size
   - Challenge: Frontend image was large
   - Solution: Multi-stage build (350MB → 50MB)
   
4. CORS Issues
   - Challenge: Browser blocking frontend→backend
   - Solution: CORS middleware with proper origins
```

**Q: How would you improve this project?**

**Answer:**
```
1. Add Authentication
   - JWT tokens
   - User registration/login
   - OAuth (Google, Facebook)

2. Add Caching
   - Redis for captions
   - Reduce ML service load
   - Faster response times

3. Implement CI/CD
   - GitHub Actions
   - Automated testing
   - Auto-deploy to Kubernetes

4. Add Monitoring
   - Prometheus metrics
   - Grafana dashboards
   - Alert system

5. GPU Support
   - Use GPU instances for ML
   - 10x faster inference
   - Handle more users

6. CDN for Images
   - CloudFront (AWS)
   - Faster image loading
   - Reduced latency
```

**Q: Explain your database choice?**

**Answer:**
```
DynamoDB (NoSQL):
✅ Flexible schema (easy to add fields)
✅ Serverless (no management)
✅ Scalable (auto-scaling)
✅ Fast (single-digit ms)

Alternative: PostgreSQL (SQL)
✅ ACID transactions
✅ Complex queries
✅ Relationships
❌ Need to manage server

Why DynamoDB for this project:
- Simple key-value lookups
- User-based partitioning
- Serverless fits architecture
- AWS ecosystem integration
```

**Q: Security considerations?**

**Answer:**
```
1. AWS Credentials
   - Never commit to Git (.gitignore)
   - Use environment variables
   - Rotate regularly
   - Least privilege IAM policies

2. API Security
   - CORS (restrict origins)
   - Rate limiting (prevent abuse)
   - Input validation (prevent injection)
   - HTTPS in production

3. Container Security
   - Non-root user in containers
   - Scan images for vulnerabilities
   - Minimal base images
   - Update dependencies

4. Kubernetes Security
   - Network policies (restrict traffic)
   - Pod security policies
   - RBAC (role-based access)
   - Secrets encryption
```

---

## 🎯 KEY TAKEAWAYS FOR VIVA

### Most Important Topics:

1. **Terraform** ⭐⭐⭐
   - How it works (init, plan, apply)
   - State management
   - IaC benefits

2. **Microservices Architecture** ⭐⭐⭐
   - Why 3 services
   - Communication between services
   - Scaling strategy

3. **Docker & Kubernetes** ⭐⭐⭐
   - Containerization benefits
   - HPA for ML service
   - Resource management

4. **AWS Integration** ⭐⭐
   - S3 for images
   - DynamoDB for metadata
   - boto3 SDK usage

5. **ML Model (BLIP)** ⭐⭐
   - How it generates captions
   - Why separate service
   - Model loading

### Practice These Explanations:

1. "Explain your project in 2 minutes"
2. "How does Terraform work in your project?"
3. "Why microservices instead of monolith?"
4. "Walk me through the data flow from upload to caption"
5. "How would you scale this to 1000 users?"

### Be Ready to Show:

1. Code (backend/routers/caption.py)
2. Terraform files (infra/terraform/main.tf)
3. Kubernetes manifests (infra/k8s/*.yaml)
4. Running application (localhost:3000)
5. Docker containers (docker-compose ps)

---

## 📝 Quick Reference Commands

```bash
# Start project
docker-compose up -d

# Check services
docker-compose ps

# View logs
docker-compose logs backend

# Terraform workflow
cd infra/terraform
terraform init
terraform plan
terraform apply

# Kubernetes (if deployed)
kubectl get pods
kubectl get services
kubectl describe hpa ml-service-hpa

# AWS verification
python check_aws.py

# Stop project
docker-compose down
```

---

**Good luck with your viva! 🎓**

Remember: 
- Speak confidently about what you implemented
- It's okay to say "I would improve this by..." for things you didn't do
- Focus on understanding concepts, not memorizing
- Use diagrams if allowed (architecture, data flow)
