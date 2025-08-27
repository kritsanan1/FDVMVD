# Deployment Guide

## Overview

This guide covers deploying the Food Delivery Multi-Vendor System to production environments.

## Prerequisites

- Docker and Docker Compose
- Kubernetes cluster (optional)
- PostgreSQL database
- Redis instance
- SSL certificates
- Domain name

## Environment Variables

Create a `.env` file with the following variables:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=food_delivery
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets
JWT_SECRET=your_jwt_secret_key
REFRESH_SECRET=your_refresh_secret_key

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# File Storage
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name
AWS_REGION=us-east-1

# Frontend URL
FRONTEND_URL=https://your-domain.com

# API Configuration
PORT=5000
NODE_ENV=production
LOG_LEVEL=info
```

## Docker Deployment

### 1. Build Images

```bash
# Build backend image
docker build -t food-delivery-backend ./backend

# Build frontend image
docker build -t food-delivery-frontend ./frontend
```

### 2. Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: food_delivery
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

  backend:
    image: food-delivery-backend
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    ports:
      - "5000:5000"
    depends_on:
      - postgres
      - redis

  frontend:
    image: food-delivery-frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
```

### 3. Start Services

```bash
docker-compose up -d
```

## Kubernetes Deployment

### 1. Create Namespace

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: food-delivery
```

### 2. Database Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: food-delivery
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:14
        env:
        - name: POSTGRES_DB
          value: food_delivery
        - name: POSTGRES_USER
          value: postgres
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: postgres-secret
              key: password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
      volumes:
      - name: postgres-storage
        persistentVolumeClaim:
          claimName: postgres-pvc
```

### 3. Backend Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: food-delivery
spec:
  replicas: 3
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
        image: food-delivery-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: production
        envFrom:
        - configMapRef:
            name: backend-config
        - secretRef:
            name: backend-secrets
```

### 4. Frontend Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: food-delivery
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: food-delivery-frontend:latest
        ports:
        - containerPort: 3000
```

## Database Migration

Run database migrations:

```bash
# Using Docker
docker exec -it backend-container npm run migrate

# Using Kubernetes
kubectl exec -it deployment/backend -n food-delivery -- npm run migrate
```

## SSL Configuration

### Using Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d api.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Monitoring

### 1. Prometheus Configuration

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'food-delivery-backend'
    static_configs:
      - targets: ['backend:5000']
    metrics_path: '/metrics'
```

### 2. Grafana Dashboard

Import the provided dashboard configuration from `infrastructure/monitoring/grafana-dashboard.json`.

## Backup Strategy

### Database Backup

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h localhost -U postgres food_delivery > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://your-backup-bucket/
```

### File Backup

```bash
# Backup uploaded files
aws s3 sync s3://your-app-bucket s3://your-backup-bucket/files/
```

## Health Checks

### Backend Health Check

```bash
curl -f http://localhost:5000/health || exit 1
```

### Database Health Check

```bash
pg_isready -h localhost -p 5432 -U postgres
```

## Scaling

### Horizontal Scaling

```bash
# Scale backend pods
kubectl scale deployment backend --replicas=5 -n food-delivery

# Scale frontend pods
kubectl scale deployment frontend --replicas=3 -n food-delivery
```

### Auto-scaling

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: food-delivery
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Check database credentials
   - Verify network connectivity
   - Check firewall rules

2. **High Memory Usage**
   - Monitor Node.js heap usage
   - Check for memory leaks
   - Optimize database queries

3. **Slow API Responses**
   - Enable query logging
   - Add database indexes
   - Implement caching

### Logs

```bash
# View backend logs
kubectl logs -f deployment/backend -n food-delivery

# View database logs
kubectl logs -f deployment/postgres -n food-delivery
```

## Security Checklist

- [ ] SSL/TLS certificates installed
- [ ] Database credentials secured
- [ ] API rate limiting enabled
- [ ] CORS properly configured
- [ ] Security headers implemented
- [ ] Input validation in place
- [ ] SQL injection protection
- [ ] XSS protection enabled
- [ ] Regular security updates
- [ ] Backup encryption enabled

## Performance Optimization

1. **Database Optimization**
   - Add appropriate indexes
   - Optimize slow queries
   - Use connection pooling
   - Enable query caching

2. **API Optimization**
   - Implement response caching
   - Use compression
   - Optimize payload sizes
   - Enable HTTP/2

3. **Frontend Optimization**
   - Enable gzip compression
   - Implement CDN
   - Optimize images
   - Use lazy loading

## Support

For deployment support, contact: devops@fooddelivery.com