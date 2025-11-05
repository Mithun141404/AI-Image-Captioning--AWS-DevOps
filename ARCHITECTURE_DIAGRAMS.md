# 🏗️ Architecture Diagrams

## Complete DevOps Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                              AWS CLOUD                                     │
│                         Region: ap-south-1                                 │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│                         VPC (10.0.0.0/16)                                  │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │  PUBLIC SUBNETS (10.0.1.0/24, 10.0.2.0/24)                          │ │
│  │                                                                       │ │
│  │  ┌──────────────────┐         ┌──────────────────┐                 │ │
│  │  │  Jenkins Server  │         │ Monitoring Server│                 │ │
│  │  │  (EC2 t3.medium) │         │  (EC2 t3.medium) │                 │ │
│  │  │                  │         │                  │                 │ │
│  │  │  • Jenkins       │         │  • Prometheus    │                 │ │
│  │  │  • Docker        │         │  • Grafana       │                 │ │
│  │  │  • kubectl       │         │  • Node Exporter │                 │ │
│  │  │  • Ansible       │         │  • Docker Compose│                 │ │
│  │  │  • AWS CLI       │         │                  │                 │ │
│  │  │  • Terraform     │         │                  │                 │ │
│  │  │                  │         │                  │                 │ │
│  │  │  Port: 8080      │         │  Ports:          │                 │ │
│  │  │  IP: Public      │         │  3000, 9090      │                 │ │
│  │  └──────────────────┘         └──────────────────┘                 │ │
│  │           │                              │                           │ │
│  │           │                              │                           │ │
│  └───────────┼──────────────────────────────┼───────────────────────────┘ │
│              │                              │                             │
│              │      Internet Gateway        │                             │
│              │              ↕               │                             │
│              │         🌐 Internet          │                             │
│              │                              │                             │
│  ┌───────────┼──────────────────────────────┼───────────────────────────┐ │
│  │  PRIVATE SUBNETS (10.0.10.0/24, 10.0.11.0/24)                        │ │
│  │           │                              │                           │ │
│  │           └──────────────────────────────┘                           │ │
│  │                          │                                           │ │
│  │                    NAT Gateway                                       │ │
│  │                          │                                           │ │
│  │  ┌───────────────────────┴──────────────────────────────────────┐  │ │
│  │  │         EKS CLUSTER (ai-captioning-eks)                       │  │ │
│  │  │                                                                │  │ │
│  │  │  ┌─────────────┐  ┌─────────────┐                            │  │ │
│  │  │  │  Node 1     │  │  Node 2     │                            │  │ │
│  │  │  │ (t3.medium) │  │ (t3.medium) │  ... (auto-scales to 4)    │  │ │
│  │  │  └─────────────┘  └─────────────┘                            │  │ │
│  │  │                                                                │  │ │
│  │  │  ┌────────────────────────────────────────────────────────┐  │  │ │
│  │  │  │  Namespace: ai-captioning                              │  │  │ │
│  │  │  │                                                          │  │  │ │
│  │  │  │  ┌──────────────────┐                                  │  │  │ │
│  │  │  │  │  Backend Pods    │                                  │  │  │ │
│  │  │  │  │  • Replica: 2-10 │                                  │  │  │ │
│  │  │  │  │  • FastAPI       │                                  │  │  │ │
│  │  │  │  │  • Port: 8000    │                                  │  │  │ │
│  │  │  │  │  • /health       │                                  │  │  │ │
│  │  │  │  │  • /metrics      │                                  │  │  │ │
│  │  │  │  └──────────────────┘                                  │  │  │ │
│  │  │  │           ↕                                             │  │  │ │
│  │  │  │  ┌──────────────────┐                                  │  │  │ │
│  │  │  │  │  Frontend Pods   │                                  │  │  │ │
│  │  │  │  │  • Replica: 2-5  │                                  │  │  │ │
│  │  │  │  │  • React + Nginx │                                  │  │  │ │
│  │  │  │  │  • Port: 80      │                                  │  │  │ │
│  │  │  │  │  • LoadBalancer  │ ←────────── 🌐 Users            │  │  │ │
│  │  │  │  └──────────────────┘                                  │  │  │ │
│  │  │  │           ↕                                             │  │  │ │
│  │  │  │  ┌──────────────────┐                                  │  │  │ │
│  │  │  │  │ ML Service Pods  │                                  │  │  │ │
│  │  │  │  │  • Replica: 1-5  │                                  │  │  │ │
│  │  │  │  │  • BLIP Model    │                                  │  │  │ │
│  │  │  │  │  • Port: 8000    │                                  │  │  │ │
│  │  │  │  │  • /health       │                                  │  │  │ │
│  │  │  │  │  • /metrics      │                                  │  │  │ │
│  │  │  │  └──────────────────┘                                  │  │  │ │
│  │  │  │                                                          │  │  │ │
│  │  │  │  Monitoring:                                            │  │  │ │
│  │  │  │  • kube-state-metrics                                  │  │  │ │
│  │  │  │  • ServiceMonitors                                     │  │  │ │
│  │  │  │  • Ingress Controller (NGINX)                          │  │  │ │
│  │  │  └────────────────────────────────────────────────────────┘  │  │ │
│  │  └────────────────────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│                         AWS MANAGED SERVICES                               │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐                     │
│  │  S3 Bucket  │   │  DynamoDB   │   │     ECR     │                     │
│  │             │   │             │   │             │                     │
│  │  • Images   │   │  • Captions │   │  • Backend  │                     │
│  │  • Uploads  │   │  • Metadata │   │  • Frontend │                     │
│  │  • Version  │   │  • History  │   │  • ML Svc   │                     │
│  │             │   │             │   │             │                     │
│  └─────────────┘   └─────────────┘   └─────────────┘                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## CI/CD Pipeline Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                        DEVELOPER                                      │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              │ git push
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│                         GITHUB/GIT                                    │
│                                                                       │
│  • Repository: ai-captioning-app                                     │
│  • Branch: main/develop                                              │
│  • Jenkinsfile: Pipeline definition                                  │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              │ webhook/poll
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│                      JENKINS CI/CD SERVER                             │
│                                                                       │
│  Stage 1: Checkout                                                   │
│  ├─ Clone repository                                                 │
│  └─ Get commit info                                                  │
│                                                                       │
│  Stage 2: Build (Parallel)                                           │
│  ├─ Build Backend Docker Image                                       │
│  ├─ Build Frontend Docker Image                                      │
│  └─ Build ML Service Docker Image                                    │
│                                                                       │
│  Stage 3: Security Scan (Parallel)                                   │
│  ├─ Scan Backend image                                               │
│  ├─ Scan Frontend image                                              │
│  └─ Scan ML Service image                                            │
│                                                                       │
│  Stage 4: Push to Registry                                           │
│  ├─ Login to AWS ECR                                                 │
│  ├─ Tag images (build-number & latest)                               │
│  └─ Push all images                                                  │
│                                                                       │
│  Stage 5: Update K8s Manifests                                       │
│  └─ Replace image tags in YAML files                                 │
│                                                                       │
│  Stage 6: Deploy to Kubernetes                                       │
│  ├─ Configure kubectl                                                │
│  ├─ Apply all manifests                                              │
│  └─ Wait for rollout                                                 │
│                                                                       │
│  Stage 7: Run Ansible                                                │
│  └─ Post-deployment configuration                                    │
│                                                                       │
│  Stage 8: Verify Deployment                                          │
│  ├─ Check pod status                                                 │
│  ├─ Check services                                                   │
│  └─ Wait for pods ready                                              │
│                                                                       │
│  Stage 9: Smoke Tests                                                │
│  ├─ Test frontend URL                                                │
│  ├─ Test backend health                                              │
│  └─ Test ML service health                                           │
│                                                                       │
│  Stage 10: Cleanup                                                   │
│  └─ Remove old Docker images                                         │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              │ kubectl apply
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│                      EKS KUBERNETES CLUSTER                           │
│                                                                       │
│  • Rolling update deployments                                        │
│  • Zero-downtime deployment                                          │
│  • Auto-scaling based on load                                        │
│  • Health checks before routing traffic                              │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              │ running
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│                        APPLICATION LIVE                               │
│                                                                       │
│  • Users access via LoadBalancer                                     │
│  • Metrics sent to Prometheus                                        │
│                                                                      │
│  • Logs to stdout/stderr (collected by Grafana Loki)                │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
└──────────────────────────────────────────────────────────────────────┘
```

---

## Monitoring Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                    APPLICATION PODS                                   │
│                                                                       │
│  • Backend:      /metrics → Prometheus metrics                       │
│  • ML Service:   /metrics → Prometheus metrics                       │
│  • All Pods:     stdout/stderr → Container logs                      │
└──────────────────────────────────────────────────────────────────────┘
              │                    │                    │
              │ /metrics           │ /metrics           │ logs
              ↓                    ↓                    ↓
┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────┐
│  ServiceMonitor     │  │  kube-state-metrics │  │ Node Exporter│
│  (Prometheus CRD)   │  │  (K8s metrics)      │  │  (AWS logs)  │
└─────────────────────┘  └─────────────────────┘  └──────────────┘
              │                    │
              │                    │
              └────────┬───────────┘
                       │
                       ↓
┌──────────────────────────────────────────────────────────────────────┐
│                      PROMETHEUS SERVER                                │
│                    (Monitoring EC2 Instance)                          │
│                                                                       │
│  • Scrapes metrics every 15s                                         │
│  • Stores time-series data                                           │
│  • Evaluates alert rules                                             │
│  • Provides PromQL query API                                         │
│                                                                       │
│  Metrics Collected:                                                  │
│  ├─ http_requests_total                                              │
│  ├─ http_request_duration_seconds                                    │
│  ├─ container_cpu_usage_seconds_total                                │
│  ├─ container_memory_usage_bytes                                     │
│  ├─ kube_pod_status_ready                                            │
│  └─ node_cpu_seconds_total                                           │
└──────────────────────────────────────────────────────────────────────┘
                       │
                       │ Prometheus API
                       ↓
┌──────────────────────────────────────────────────────────────────────┐
│                       GRAFANA DASHBOARD                               │
│                    (Monitoring EC2 Instance)                          │
│                                                                       │
│  Dashboard 1: Kubernetes Cluster                                     │
│  ├─ Node status and resources                                        │
│  ├─ Pod count by namespace                                           │
│  ├─ Deployment status                                                │
│  └─ Resource usage trends                                            │
│                                                                       │
│  Dashboard 2: Application Performance                                │
│  ├─ Request rate (req/sec)                                           │
│  ├─ Response time (p50, p95, p99)                                    │
│  ├─ Error rate (4xx, 5xx)                                            │
│  └─ Active connections                                               │
│                                                                       │
│  Dashboard 3: ML Service Metrics                                     │
│  ├─ Inference time                                                   │
│  ├─ Model load status                                                │
│  ├─ Queue length                                                     │
│  └─ Throughput                                                       │
│                                                                       │
│  Dashboard 4: Infrastructure                                         │
│  ├─ CPU usage per node                                               │
│  ├─ Memory usage per node                                            │
│  ├─ Disk I/O                                                         │
│  └─ Network traffic                                                  │
│                                                                       │
│  Access: http://<MONITORING_IP>:3000                                 │
└──────────────────────────────────────────────────────────────────────┘
                       │
                       │ alerts
                       ↓
┌──────────────────────────────────────────────────────────────────────┐
│                      ALERTING (Optional)                              │
│                                                                       │
│  • Email notifications                                               │
│  • Slack integration                                                 │
│  • PagerDuty                                                         │
│  • Custom webhooks                                                   │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

```
┌──────────┐
│  USER    │
│  🧑‍💻     │
└──────────┘
     │
     │ 1. Upload Image
     ↓
┌──────────────────────┐
│  Frontend            │
│  (React + Nginx)     │
│  Port: 80            │
│                      │
│  • Image preview     │
│  • Upload form       │
└──────────────────────┘
     │
     │ 2. HTTP POST /caption
     ↓
┌──────────────────────┐
│  Backend             │
│  (FastAPI)           │
│  Port: 8000          │
│                      │
│  • Receives image    │
│  • Validates format  │
└──────────────────────┘
     │                │
     │                │ 3. Store image
     │                ↓
     │           ┌─────────┐
     │           │   S3    │
     │           │ Bucket  │
     │           └─────────┘
     │
     │ 4. Call ML Service
     ↓
┌──────────────────────┐
│  ML Service          │
│  (BLIP Model)        │
│  Port: 8000          │
│                      │
│  • Load image        │
│  • Run inference     │
│  • Generate caption  │
└──────────────────────┘
     │
     │ 5. Return caption
     ↓
┌──────────────────────┐
│  Backend             │
│  (FastAPI)           │
│                      │
│  • Receive caption   │
│  • Store metadata    │────────→ ┌──────────┐
│  • Generate audio    │          │ DynamoDB │
│  • Create quiz       │          │  Table   │
└──────────────────────┘          └──────────┘
     │
     │ 6. Response
     ↓
┌──────────────────────┐
│  Frontend            │
│  (React)             │
│                      │
│  • Display caption   │
│  • Play audio        │
│  • Show quiz         │
└──────────────────────┘
     │
     ↓
┌──────────┐
│  USER    │
│  🧑‍💻     │
│  ✅ Happy │
└──────────┘
```

---

## Scalability Architecture

```
                          ┌──────────────────┐
                          │  Load Balancer   │
                          │  (AWS ALB/NLB)   │
                          └──────────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ↓                    ↓                    ↓
     ┌───────────────┐    ┌───────────────┐    ┌───────────────┐
     │  Frontend-1   │    │  Frontend-2   │    │  Frontend-N   │
     │  (Pod)        │    │  (Pod)        │    │  (Pod)        │
     └───────────────┘    └───────────────┘    └───────────────┘
              │                    │                    │
              └────────────────────┼────────────────────┘
                                   │
                          ┌────────────────┐
                          │  Backend Svc   │
                          │  (ClusterIP)   │
                          └────────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ↓                    ↓                    ↓
     ┌───────────────┐    ┌───────────────┐    ┌───────────────┐
     │  Backend-1    │    │  Backend-2    │    │  Backend-N    │
     │  (Pod)        │    │  (Pod)        │    │  (Pod)        │
     └───────────────┘    └───────────────┘    └───────────────┘
              │                    │                    │
              └────────────────────┼────────────────────┘
                                   │
                          ┌────────────────┐
                          │ ML Service Svc │
                          │  (ClusterIP)   │
                          └────────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ↓                    ↓                    ↓
     ┌───────────────┐    ┌───────────────┐    ┌───────────────┐
     │  ML-Service-1 │    │  ML-Service-2 │    │  ML-Service-N │
     │  (Pod)        │    │  (Pod)        │    │  (Pod)        │
     └───────────────┘    └───────────────┘    └───────────────┘

     Horizontal Pod Autoscaler (HPA):
     • Frontend:   2-5 pods   (CPU > 70%)
     • Backend:    2-10 pods  (CPU > 70%, Memory > 80%)
     • ML Service: 1-5 pods   (CPU > 60%, Memory > 75%)
```

---

These diagrams provide a visual reference for understanding the complete architecture, deployment flow, and system interactions!
