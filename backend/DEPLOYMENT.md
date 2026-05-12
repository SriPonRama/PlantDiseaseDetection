# Deployment Guide

Complete guide for deploying the Plant Disease Detection Backend to various environments.

## Local Development

### Quick Start

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env file
cp .env.example .env

# 5. Run development server
python run.py
```

Access API at `http://localhost:8000`

## Production Deployment

### Option 1: Traditional Server (Ubuntu/Debian)

#### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python and pip
sudo apt install python3.10 python3.10-venv python3-pip -y

# Install PostgreSQL (optional, recommended)
sudo apt install postgresql postgresql-contrib -y

# Install Nginx (reverse proxy)
sudo apt install nginx -y

# Create application user
sudo useradd -m -s /bin/bash plantapi
sudo su - plantapi
```

#### 2. Application Setup

```bash
# Clone/download project
git clone <project-url> /home/plantapi/app
cd /home/plantapi/app/backend

# Create virtual environment
python3.10 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with production settings
cat > .env << EOF
SECRET_KEY=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
DATABASE_URL=postgresql://plantapi:strong_password@localhost/plant_disease
DEBUG=False
ENVIRONMENT=production
EOF
```

#### 3. Configure Gunicorn

Install Gunicorn:
```bash
pip install gunicorn
```

Create systemd service file:
```bash
sudo cat > /etc/systemd/system/plantapi.service << EOF
[Unit]
Description=Plant Disease Detection API
After=network.target postgresql.service

[Service]
User=plantapi
WorkingDirectory=/home/plantapi/app/backend
Environment="PATH=/home/plantapi/app/backend/venv/bin"
ExecStart=/home/plantapi/app/backend/venv/bin/gunicorn \
    -w 4 \
    -b 127.0.0.1:8000 \
    -m 007 \
    "app.main:app"
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
```

Start service:
```bash
sudo systemctl daemon-reload
sudo systemctl start plantapi
sudo systemctl enable plantapi
sudo systemctl status plantapi
```

#### 4. Configure Nginx

```bash
sudo cat > /etc/nginx/sites-available/plantapi << EOF
upstream plantapi {
    server 127.0.0.1:8000;
}

server {
    listen 80;
    server_name yourdomain.com;
    
    client_max_body_size 50M;
    
    location / {
        proxy_pass http://plantapi;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    
    location /static/ {
        alias /home/plantapi/app/backend/static/;
    }
}
EOF
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/plantapi /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Setup SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com
```

#### 6. Setup PostgreSQL

```bash
sudo -u postgres psql << EOF
CREATE USER plantapi WITH PASSWORD 'strong_password';
CREATE DATABASE plant_disease OWNER plantapi;
GRANT ALL PRIVILEGES ON DATABASE plant_disease TO plantapi;
EOF
```

### Option 2: Docker Deployment

#### Dockerfile

```dockerfile
FROM python:3.10-slim

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Create uploads directory
RUN mkdir -p uploads

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health', timeout=5)"

# Run application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Build and Run

```bash
# Build image
docker build -t plant-disease-api:latest .

# Run container
docker run -d \
  -p 8000:8000 \
  -e SECRET_KEY=your-secret-key \
  -e DATABASE_URL=sqlite:///./plant_disease.db \
  -e DEBUG=False \
  --name plantapi \
  plant-disease-api:latest

# View logs
docker logs -f plantapi
```

#### Docker Compose (Recommended)

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: plant_db
    environment:
      POSTGRES_DB: plant_disease
      POSTGRES_USER: plantapi
      POSTGRES_PASSWORD: ${DB_PASSWORD:-strong_password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U plantapi"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    container_name: plant_api
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    environment:
      DATABASE_URL: postgresql://plantapi:${DB_PASSWORD:-strong_password}@db/plant_disease
      SECRET_KEY: ${SECRET_KEY:-change-this-in-production}
      DEBUG: ${DEBUG:-False}
      CORS_ORIGINS: ${CORS_ORIGINS:-["http://localhost:3000"]}
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
      - uploads:/app/uploads
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    container_name: plant_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - backend
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3

volumes:
  postgres_data:
  uploads:

networks:
  default:
    name: plant_network
```

**nginx.conf:**

```nginx
events {}

http {
    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name _;
        
        client_max_body_size 50M;

        location / {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

Deploy:

```bash
# Create .env file
cat > .env << EOF
DB_PASSWORD=$(python3 -c 'import secrets; print(secrets.token_urlsafe(16))')
SECRET_KEY=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
DEBUG=False
EOF

# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

### Option 3: Cloud Platforms

#### Heroku Deployment

```bash
# Create Procfile
echo "web: gunicorn -w 4 -b 0.0.0.0:\$PORT 'app.main:app'" > Procfile

# Create runtime.txt
echo "python-3.10.12" > runtime.txt

# Initialize git and push
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

#### AWS EC2 + RDS

1. Launch EC2 instance (Ubuntu 20.04)
2. Create RDS PostgreSQL database
3. Follow "Traditional Server" setup above
4. Use RDS endpoint in DATABASE_URL

#### Google Cloud Run

```bash
# Create cloudbuild.yaml
gcloud builds submit --region=us-central1

# Deploy
gcloud run deploy plant-api \
  --image gcr.io/PROJECT_ID/plant-api \
  --platform managed \
  --region us-central1 \
  --memory 2Gi \
  --set-env-vars DATABASE_URL=postgresql://...
```

#### Azure App Service

```bash
az webapp create \
  --resource-group myResourceGroup \
  --plan myAppServicePlan \
  --name plant-api \
  --runtime python:3.10

az webapp deployment source config-zip \
  --resource-group myResourceGroup \
  --name plant-api \
  --src deploy.zip
```

## Monitoring & Maintenance

### Log Monitoring

```bash
# With systemd
sudo journalctl -u plantapi -f

# With Docker
docker logs -f plantapi

# With Docker Compose
docker-compose logs -f backend
```

### Health Checks

```bash
# Check API health
curl http://localhost:8000/health

# Check database
curl http://localhost:8000/api/profile -H "Authorization: Bearer $TOKEN"

# Monitor with:
# - Sentry (error tracking)
# - NewRelic (performance)
# - DataDog (infrastructure)
```

### Database Maintenance

```bash
# PostgreSQL backup
pg_dump plant_disease > backup_$(date +%Y%m%d).sql

# Restore
psql plant_disease < backup_20240101.sql

# Setup automated backups with pg_basebackup or WAL-G
```

### Updates & Security

```bash
# Update dependencies
pip install --upgrade pip
pip install -r requirements.txt --upgrade

# Security audit
pip audit

# Regular backups
crontab -e
# 0 2 * * * pg_dump plant_disease | gzip > backup_$(date +\%Y\%m\%d).sql.gz
```

## Performance Optimization

### Database Optimization

```sql
-- Add indices
CREATE INDEX idx_predictions_user_id ON predictions(user_id);
CREATE INDEX idx_predictions_disease_id ON predictions(disease_id);
CREATE INDEX idx_predictions_created_at ON predictions(created_at);

-- Analyze performance
ANALYZE predictions;
VACUUM predictions;
```

### Caching

```python
# Add Redis for caching
from fastapi_cache2 import FastAPICache2
from fastapi_cache2.backends.redis import RedisBackend
from redis import asyncio as aioredis

@app.on_event("startup")
async def startup():
    redis = aioredis.from_url("redis://localhost")
    FastAPICache2.init(RedisBackend(redis), prefix="fastapi-cache")

@router.get("/cached-endpoint")
@cached(namespace="diseases", expire=3600)
async def get_cached_data():
    ...
```

### Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 10 http://localhost:8000/health

# Using wrk
wrk -t12 -c400 -d30s http://localhost:8000/health

# Using locust
pip install locust
locust -f locustfile.py --host=http://localhost:8000
```

## Troubleshooting

### Common Issues

**503 Service Unavailable**
```bash
# Check service status
sudo systemctl status plantapi

# Check logs
sudo journalctl -u plantapi -n 50

# Restart service
sudo systemctl restart plantapi
```

**Database Connection Errors**
```bash
# Test connection
psql postgresql://user:password@host/dbname

# Check PostgreSQL status
sudo systemctl status postgresql

# View connection logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

**Port Already in Use**
```bash
# Find process using port
sudo lsof -i :8000

# Kill process
sudo kill -9 <PID>
```

**Memory Issues**
```bash
# Check memory usage
free -h
ps aux | grep gunicorn

# Limit gunicorn workers
gunicorn -w 2 --max-requests 1000
```

## Scaling Strategies

1. **Horizontal Scaling**
   - Load balancer (nginx/HAProxy)
   - Multiple API instances
   - Database replication

2. **Vertical Scaling**
   - Increase server resources
   - Optimize database queries
   - Add caching layer

3. **Database Scaling**
   - Read replicas
   - Partitioning
   - Archive old data

---

**Happy Deploying! 🚀**
