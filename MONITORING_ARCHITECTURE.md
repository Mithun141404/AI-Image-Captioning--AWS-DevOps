# 📊 Monitoring Architecture - Grafana-Only Stack

## Overview

This project uses **Grafana as the single pane of glass** for all monitoring, metrics, and observability. No CloudWatch dependency!

---

## 🎯 Monitoring Stack Components

```
┌─────────────────────────────────────────────────────────────┐
│                    GRAFANA DASHBOARD                         │
│                  (Single Source of Truth)                    │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ K8s View │  │App Metrics│  │  Logs   │  │  Alerts  │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Queries
                            ↓
        ┌───────────────────────────────────┐
        │         PROMETHEUS                 │
        │   (Metrics Storage & Queries)      │
        └───────────────────────────────────┘
                            │
        ┌───────────────────┼──────────────────┐
        ↓                   ↓                  ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ServiceMonitor│  │kube-state-   │  │ Node Exporter│
│ (App Metrics)│  │   metrics    │  │(System Stats)│
└──────────────┘  └──────────────┘  └──────────────┘
        │                   │                  │
        ↓                   ↓                  ↓
┌──────────────────────────────────────────────────┐
│              KUBERNETES CLUSTER                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Backend  │  │Frontend  │  │ML Service│      │
│  │  Pods    │  │  Pods    │  │  Pods    │      │
│  └──────────┘  └──────────┘  └──────────┘      │
└──────────────────────────────────────────────────┘
```

---

## 📈 What Grafana Monitors

### 1. **Application Metrics** (from Prometheus)
- HTTP request rate
- Response times (p50, p95, p99)
- Error rates (4xx, 5xx)
- Request duration
- Active connections

### 2. **Kubernetes Metrics** (from kube-state-metrics)
- Pod status and health
- Deployments status
- Node health
- Resource utilization
- Container restarts
- HPA activity

### 3. **System Metrics** (from Node Exporter)
- CPU usage per node
- Memory usage
- Disk I/O
- Network traffic
- System load

### 4. **Application Logs**
- Container stdout/stderr
- Application errors
- Request logs
- System events

---

## 🔧 Configuration

### Prometheus Scraping

**Prometheus is configured to scrape:**

1. **Backend Service** - `http://backend:8000/metrics`
2. **ML Service** - `http://ml-service:8000/metrics`
3. **Kubernetes Metrics** - kube-state-metrics
4. **Node Metrics** - Node Exporter on each node

**Scrape Interval:** 15 seconds  
**Retention:** 15 days (configurable)

### Grafana Data Sources

1. **Prometheus** (Primary)
   - Metrics queries
   - Alerting rules
   - Dashboard visualizations

2. **Kubernetes API** (Optional)
   - Direct cluster info
   - Pod/Service discovery

---

## 📊 Pre-configured Dashboards

### Dashboard 1: Kubernetes Cluster Overview
**Grafana Dashboard ID: 3119**

Shows:
- Cluster-wide CPU/Memory usage
- Pod status across all namespaces
- Node health and capacity
- Network traffic
- Storage utilization

### Dashboard 2: Application Performance
**Grafana Dashboard ID: 16110** (FastAPI)

Shows:
- Request rate (req/s)
- Response time percentiles
- Error rate percentage
- Endpoint-specific metrics
- Top slowest endpoints

### Dashboard 3: Node Resources
**Grafana Dashboard ID: 1860** (Node Exporter)

Shows:
- CPU usage per core
- Memory usage and swap
- Disk I/O operations
- Network bandwidth
- System load average

### Dashboard 4: Custom AI Captioning App

Custom dashboard showing:
- Image processing rate
- ML inference latency
- Caption generation time
- S3 upload success rate
- DynamoDB query times
- User activity patterns

---

## 🚨 Alerting (Grafana Alerts)

Grafana handles all alerting without CloudWatch:

### Critical Alerts
- **Pod Down** - Any pod not running for > 5 minutes
- **High Error Rate** - 5xx errors > 5% for 5 minutes
- **Memory Pressure** - Node memory > 90% for 10 minutes
- **CPU Throttling** - Container CPU throttling detected

### Warning Alerts
- **Slow Response Time** - P95 latency > 2s for 10 minutes
- **Low Disk Space** - Node disk > 80% used
- **High Restart Rate** - Pod restarts > 3 in 15 minutes

**Notification Channels:**
- Slack
- Email
- PagerDuty (optional)
- Webhook

---

## 🔍 Log Viewing in Grafana

### Option 1: Explore Tab (Built-in)

```bash
# View in Grafana Explore:
1. Click "Explore" in left menu
2. Select "Loki" or use kubectl logs
3. Filter by:
   - Namespace: ai-captioning
   - Pod: backend-*
   - Time range: Last 1 hour
```

### Option 2: Install Loki (Recommended)

Loki is Grafana's log aggregation system:

```bash
# Install Loki in Kubernetes
helm repo add grafana https://grafana.github.io/helm-charts
helm install loki grafana/loki-stack \
  --namespace monitoring \
  --set promtail.enabled=true

# Add Loki data source in Grafana
# URL: http://loki:3100
```

**Benefits:**
- Centralized log storage
- Fast log queries
- Log correlation with metrics
- No CloudWatch costs!

---

## 💰 Cost Comparison

### With CloudWatch (Old)
| Service | Monthly Cost |
|---------|-------------|
| CloudWatch Logs | $15-30 |
| CloudWatch Metrics | $10-20 |
| CloudWatch Insights | $5-10 |
| **Total** | **$30-60** |

### With Grafana Stack (New)
| Service | Monthly Cost |
|---------|-------------|
| Grafana (self-hosted) | $0 |
| Prometheus (self-hosted) | $0 |
| Loki (optional, self-hosted) | $0 |
| EC2 for monitoring | $30 (already included) |
| **Total** | **$0 extra** |

**Savings: $30-60/month** 💰

---

## 🚀 Access Points

### Grafana
- **URL:** `http://<monitoring-ec2-ip>:3000`
- **Default Login:** admin/admin (change on first login)

### Prometheus
- **URL:** `http://<monitoring-ec2-ip>:9090`
- **Use:** Direct metric queries, PromQL testing

---

## 📝 Example Queries

### PromQL Queries for Grafana

**Request Rate:**
```promql
rate(http_requests_total[5m])
```

**Error Rate:**
```promql
rate(http_requests_total{status=~"5.."}[5m])
```

**Response Time P95:**
```promql
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
```

**Pod CPU Usage:**
```promql
sum(rate(container_cpu_usage_seconds_total{namespace="ai-captioning"}[5m])) by (pod)
```

**Memory Usage:**
```promql
sum(container_memory_usage_bytes{namespace="ai-captioning"}) by (pod) / 1024 / 1024 / 1024
```

---

## 🔧 Maintenance

### Prometheus Data Retention

Edit `monitoring/prometheus.yml`:
```yaml
global:
  scrape_interval: 15s
  retention: 15d  # Keep 15 days of data
```

### Grafana Backup

```bash
# Backup Grafana dashboards
curl -X GET http://admin:admin@localhost:3000/api/dashboards/home > grafana-backup.json

# Backup Prometheus data
docker exec prometheus tar -czf /backup/prometheus-data.tar.gz /prometheus
```

### Scaling

**If Prometheus uses too much memory:**
1. Reduce retention period
2. Increase scrape interval
3. Use remote storage (Thanos, Cortex)

---

## ✅ Verification Checklist

After deployment, verify monitoring is working:

- [ ] Grafana accessible at port 3000
- [ ] Prometheus accessible at port 9090
- [ ] Prometheus shows all targets as "UP"
- [ ] Grafana dashboards display data
- [ ] Metrics updating in real-time
- [ ] Logs visible in Grafana
- [ ] Alerts configured and firing (test)

---

## 🎓 Why Grafana-Only is Better

### Advantages
✅ **Single tool** - One interface for everything  
✅ **Cost-effective** - No CloudWatch charges  
✅ **Self-hosted** - Full control over data  
✅ **Open source** - Community support, plugins  
✅ **Better visualization** - More flexible dashboards  
✅ **Faster queries** - Local data access  
✅ **Vendor independence** - Not locked to AWS  

### What You DON'T Lose
- Still have all metrics (via Prometheus)
- Still have all logs (via kubectl + optional Loki)
- Still have alerting (via Grafana Alerts)
- Still have dashboards (better ones!)
- Still have API access (Prometheus API)

---

## 🆘 Troubleshooting

### Prometheus not scraping pods

```bash
# Check ServiceMonitor
kubectl get servicemonitors -n ai-captioning

# Check pod annotations
kubectl get pod -n ai-captioning -o yaml | grep prometheus

# Test metrics endpoint
kubectl exec -it <pod-name> -n ai-captioning -- curl localhost:8000/metrics
```

### Grafana not showing data

```bash
# Check data source connection
# In Grafana: Configuration > Data Sources > Prometheus > Test

# Check Prometheus has data
curl http://localhost:9090/api/v1/query?query=up
```

### Missing dashboards

```bash
# Import dashboards manually:
# Grafana > + > Import > Enter Dashboard ID

# Kubernetes: 3119
# FastAPI: 16110
# Node Exporter: 1860
```

---

## 📚 Resources

- [Grafana Documentation](https://grafana.com/docs/)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Loki Documentation](https://grafana.com/docs/loki/)
- [PromQL Cheat Sheet](https://promlabs.com/promql-cheat-sheet/)
- [Grafana Dashboard Gallery](https://grafana.com/grafana/dashboards/)

---

**✨ You now have enterprise-grade monitoring without vendor lock-in! 🎉**
