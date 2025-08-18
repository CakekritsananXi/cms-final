# Kubernetes Deployment Guide

This guide covers deploying the Social Media Management Dashboard to a Kubernetes cluster.

## Prerequisites

- Kubernetes cluster (v1.25+)
- kubectl configured
- Docker registry access
- Helm (optional, for package management)

## Quick Deployment

### 1. Create Namespace

```bash
kubectl apply -f k8s/namespace.yaml
```

### 2. Configure Secrets

Update the secrets file with your actual values:

```bash
# Encode your secrets
echo -n "your-jwt-secret" | base64
echo -n "your-openai-key" | base64

# Apply secrets
kubectl apply -f k8s/secrets.yaml
```

### 3. Deploy Infrastructure

```bash
# Deploy PostgreSQL
kubectl apply -f k8s/postgres-deployment.yaml

# Deploy Redis
kubectl apply -f k8s/redis-deployment.yaml

# Wait for databases to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n social-media-dashboard --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis -n social-media-dashboard --timeout=300s
```

### 4. Deploy Application

```bash
# Deploy the main application
kubectl apply -f k8s/app-deployment.yaml

# Deploy ingress
kubectl apply -f k8s/ingress.yaml

# Wait for deployment
kubectl wait --for=condition=available deployment/social-media-app -n social-media-dashboard --timeout=300s
```

## Configuration

### Environment Variables

Configure your application through ConfigMaps and Secrets:

```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  NODE_ENV: "production"
  FRONTEND_URL: "https://your-domain.com"
```

### Scaling

#### Horizontal Pod Autoscaler

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: social-media-app-hpa
  namespace: social-media-dashboard
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: social-media-app
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

#### Vertical Pod Autoscaler

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: social-media-app-vpa
  namespace: social-media-dashboard
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: social-media-app
  updatePolicy:
    updateMode: "Auto"
  resourcePolicy:
    containerPolicies:
    - containerName: app
      maxAllowed:
        cpu: 2
        memory: 4Gi
      minAllowed:
        cpu: 100m
        memory: 128Mi
```

## Monitoring

### Prometheus Integration

```yaml
apiVersion: v1
kind: ServiceMonitor
metadata:
  name: social-media-app
  namespace: social-media-dashboard
spec:
  selector:
    matchLabels:
      app: social-media-app
  endpoints:
  - port: backend
    path: /metrics
    interval: 30s
```

### Grafana Dashboard

Import our pre-built Grafana dashboard:

```bash
# Import dashboard JSON
kubectl create configmap grafana-dashboard \
  --from-file=monitoring/grafana-dashboard.json \
  -n monitoring
```

## Security

### Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: social-media-app-netpol
  namespace: social-media-dashboard
spec:
  podSelector:
    matchLabels:
      app: social-media-app
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: ingress-nginx
    ports:
    - protocol: TCP
      port: 3000
    - protocol: TCP
      port: 5000
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: postgres
    ports:
    - protocol: TCP
      port: 5432
  - to:
    - podSelector:
        matchLabels:
          app: redis
    ports:
    - protocol: TCP
      port: 6379
```

### Pod Security Standards

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: social-media-app
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1001
    fsGroup: 1001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop:
        - ALL
```

## Backup Strategy

### Database Backups

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
  namespace: social-media-dashboard
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: postgres-backup
            image: postgres:15-alpine
            command:
            - /bin/bash
            - -c
            - |
              pg_dump $DATABASE_URL | gzip > /backup/backup-$(date +%Y%m%d-%H%M%S).sql.gz
              # Upload to cloud storage
              aws s3 cp /backup/backup-$(date +%Y%m%d-%H%M%S).sql.gz s3://your-backup-bucket/
            env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: DATABASE_URL
            volumeMounts:
            - name: backup-storage
              mountPath: /backup
          volumes:
          - name: backup-storage
            emptyDir: {}
          restartPolicy: OnFailure
```

## Troubleshooting

### Common Issues

**Pods not starting**
```bash
# Check pod status
kubectl get pods -n social-media-dashboard

# Check pod logs
kubectl logs -f deployment/social-media-app -n social-media-dashboard

# Describe pod for events
kubectl describe pod <pod-name> -n social-media-dashboard
```

**Database connection issues**
```bash
# Test database connectivity
kubectl exec -it deployment/postgres -n social-media-dashboard -- psql -U postgres -d social_media_dashboard -c "SELECT 1;"

# Check service endpoints
kubectl get endpoints -n social-media-dashboard
```

**Ingress not working**
```bash
# Check ingress status
kubectl get ingress -n social-media-dashboard

# Check ingress controller logs
kubectl logs -f deployment/ingress-nginx-controller -n ingress-nginx
```

### Performance Tuning

**Resource Optimization**
```yaml
resources:
  requests:
    memory: "256Mi"
    cpu: "250m"
  limits:
    memory: "512Mi"
    cpu: "500m"
```

**Database Tuning**
```yaml
env:
- name: POSTGRES_SHARED_BUFFERS
  value: "256MB"
- name: POSTGRES_EFFECTIVE_CACHE_SIZE
  value: "1GB"
- name: POSTGRES_WORK_MEM
  value: "4MB"
```

## Maintenance

### Rolling Updates

```bash
# Update application image
kubectl set image deployment/social-media-app app=new-image:tag -n social-media-dashboard

# Monitor rollout
kubectl rollout status deployment/social-media-app -n social-media-dashboard

# Rollback if needed
kubectl rollout undo deployment/social-media-app -n social-media-dashboard
```

### Database Maintenance

```bash
# Run database maintenance
kubectl exec -it deployment/postgres -n social-media-dashboard -- psql -U postgres -d social_media_dashboard -c "VACUUM ANALYZE;"

# Check database size
kubectl exec -it deployment/postgres -n social-media-dashboard -- psql -U postgres -c "SELECT pg_size_pretty(pg_database_size('social_media_dashboard'));"
```

For more advanced deployment scenarios, see our [Helm Charts](helm/) directory.