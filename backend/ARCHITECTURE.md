# Plant Disease Detection System - Backend API

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                        │
│              http://localhost:3000 or 5173                │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       │ HTTP/REST API Calls
                       │ JSON Request/Response
                       │
└───────────────────────────────────────────────────────────────┐
│                     FASTAPI BACKEND                           │
│              http://localhost:8000                            │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           API ROUTES (6 route files)                  │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ /api/auth/          → auth.py (Signup, Login)        │  │
│  │ /api/predict        → predictions.py (Main Feature)  │  │
│  │ /api/history        → predictions.py (History)       │  │
│  │ /api/profile        → profile.py (User Management)   │  │
│  │ /api/chat           → chat.py (Chatbot)              │  │
│  │ /api/diseases       → chat.py (Info)                 │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         SERVICES (Business Logic)                     │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ model.py        → TensorFlow/Keras Inference         │  │
│  │ disease.py      → Disease Database & Medicine Info   │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         UTILITIES (Helpers)                           │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ security.py     → JWT, Passwords, Authentication     │  │
│  │ image.py        → Image Upload, Processing           │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         DATA PERSISTENCE                              │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ SQLAlchemy ORM                                        │  │
│  │ ├─ User                                               │  │
│  │ ├─ Image (uploads/)                                  │  │
│  │ ├─ Disease                                            │  │
│  │ └─ Prediction                                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         DATABASE                                      │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ SQLite (Development)                                 │  │
│  │ plant_disease.db                                      │  │
│  │                                                       │  │
│  │ PostgreSQL (Production)                              │  │
│  │ postgresql://user:pass@host/plant_disease            │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         AI/ML                                         │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │ TensorFlow/Keras Model (model/ directory)           │  │
│  │ 38 Disease Classes (PlantVillage)                    │  │
│  │ Image Preprocessing Pipeline                        │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagram

### User Registration & Login
```
User (Frontend)
    │
    ├─→ POST /api/auth/signup
    │   ├─→ Validate email & password
    │   ├─→ Hash password with bcrypt
    │   ├─→ Store user in database
    │   └─→ Generate JWT token
    │
    └─→ Returns: access_token + user info
```

### Main Prediction Flow
```
User Uploads Image
    │
    ├─→ POST /api/predict
    │   ├─→ Validate JWT token
    │   ├─→ Validate image file
    │   ├─→ Save image to uploads/
    │   ├─→ Create Image record in DB
    │   │
    │   ├─→ Preprocess image:
    │   │   ├─ Resize to 224x224
    │   │   ├─ Normalize pixels
    │   │   └─ Add batch dimension
    │   │
    │   ├─→ Run ML inference:
    │   │   ├─ Load model from model/
    │   │   ├─ Get predictions
    │   │   └─ Extract disease & confidence
    │   │
    │   ├─→ Get disease info from database
    │   ├─→ Determine severity from confidence
    │   ├─→ Create Prediction record in DB
    │   │
    │   └─→ Returns: Full prediction with:
    │       ├─ Disease name
    │       ├─ Confidence score
    │       ├─ Severity level
    │       ├─ Symptoms
    │       ├─ Treatment options
    │       └─ Medicine recommendations
```

### Profile & History
```
User Requests Profile
    │
    ├─→ GET /api/profile
    │   ├─→ Validate JWT token
    │   ├─→ Get user from database
    │   ├─→ Count predictions
    │   ├─→ Count healthy vs diseased
    │   └─→ Get recent predictions
    │
    └─→ Returns: Profile with stats + history
```

---

## 🔄 Request/Response Cycle

```
INCOMING REQUEST
    │
    ├─→ FastAPI receives HTTP request
    ├─→ Parse JSON body
    ├─→ Validate with Pydantic schema
    ├─→ Check JWT token (if protected)
    ├─→ Execute route handler
    │
    ├─→ Route Handler Logic:
    │   ├─ Call services as needed
    │   ├─ Access database via SQLAlchemy
    │   ├─ Perform business logic
    │   └─ Handle errors gracefully
    │
    ├─→ Prepare response
    ├─→ Serialize to JSON
    └─→ RETURN HTTP Response
        ├─ Status code (200, 401, etc.)
        ├─ JSON body
        └─ Headers (CORS, etc.)
```

---

## 📦 Request/Response Examples

### Example 1: Signup Request
```
REQUEST:
POST /api/auth/signup
Content-Type: application/json

{
  "name": "Farmer John",
  "email": "john@farm.com",
  "password": "SecurePass123"
}

RESPONSE (201 Created):
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "Farmer John",
    "email": "john@farm.com",
    "created_at": "2024-01-01T10:30:00"
  }
}
```

### Example 2: Prediction Request
```
REQUEST:
POST /api/predict
Content-Type: multipart/form-data

file: [plant_image.jpg]
token: eyJhbGciO...
location: Tamil Nadu

RESPONSE (200 OK):
{
  "id": 42,
  "disease_name": "Tomato___Early_blight",
  "is_healthy": false,
  "confidence": 0.912,
  "severity": "high",
  "image": {
    "id": 1,
    "filename": "plant_image.jpg",
    "created_at": "2024-01-01T11:00:00"
  },
  "disease": {
    "name": "Tomato Early Blight",
    "plant": "Tomato",
    "description": "Fungal disease causing brown spots...",
    "symptoms": ["Brown spots", "Yellow halo", "Lower leaves affected"],
    "treatment": ["Remove leaves", "Improve air flow", "Apply fungicides"],
    "prevention": ["Mulch well", "Space plants", "Avoid overhead watering"]
  },
  "medicines": [
    {
      "name": "Mancozeb",
      "type": "synthetic",
      "dosage": "0.2% solution",
      "price": 220.0,
      "description": "Preventive fungicide"
    },
    {
      "name": "Neem Oil",
      "type": "organic",
      "dosage": "3-5% solution",
      "price": 120.0,
      "description": "Natural treatment"
    }
  ],
  "created_at": "2024-01-01T11:00:00"
}
```

---

## 🗄️ Database Schema

```sql
-- Users Table
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  created_at DATETIME,
  updated_at DATETIME
);

-- Images Table
CREATE TABLE images (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  filename VARCHAR(255),
  path VARCHAR(512),
  file_size INTEGER,
  created_at DATETIME
);

-- Diseases Table
CREATE TABLE diseases (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255) UNIQUE,
  description TEXT,
  symptoms TEXT,
  treatment TEXT,
  prevention TEXT,
  severity_level VARCHAR(50)
);

-- Predictions Table
CREATE TABLE predictions (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  image_id INTEGER REFERENCES images(id),
  disease_id INTEGER REFERENCES diseases(id),
  disease_name VARCHAR(255),
  confidence FLOAT,
  severity VARCHAR(50),
  is_healthy BOOLEAN,
  model_version VARCHAR(50),
  created_at DATETIME
);
```

---

## 🔐 Authentication Flow

```
1. User sends credentials (email, password)
   ↓
2. API validates credentials
   ├─ Check email exists
   └─ Verify password hash
   ↓
3. Password matches → Generate JWT token
   ├─ Token contains: user_id, expiration
   ├─ Signed with SECRET_KEY
   └─ Returns to frontend
   ↓
4. Frontend stores token (localStorage)
   ↓
5. For protected requests:
   ├─ Frontend includes: Authorization: Bearer <token>
   ├─ API validates token signature
   ├─ API checks token expiration
   └─ API extracts user_id from token
   ↓
6. Token valid → Process request
   Token invalid → Return 401 Unauthorized
```

---

## 🚀 Deployment Architecture

### Development
```
Local Machine
    ├─ Python venv
    ├─ FastAPI app (localhost:8000)
    ├─ SQLite database (plant_disease.db)
    └─ Uploaded images (uploads/)
```

### Production with Docker
```
Docker Container
    ├─ Python 3.10
    ├─ FastAPI + Uvicorn
    ├─ Connected to:
    │   ├─ PostgreSQL (database)
    │   └─ Nginx (reverse proxy)
    └─ Running on port 8000
```

### Production with Traditional Server
```
Ubuntu/Debian Server
    ├─ Python venv
    ├─ FastAPI + Gunicorn (4 workers)
    ├─ Nginx (reverse proxy on port 80/443)
    ├─ PostgreSQL (database)
    ├─ SSL certificate (Let's Encrypt)
    └─ Systemd service (auto-restart)
```

---

## 📊 Scalability Strategy

### Horizontal Scaling
```
Load Balancer (nginx/HAProxy)
    │
    ├─→ API Server 1 (port 8001)
    ├─→ API Server 2 (port 8002)
    ├─→ API Server 3 (port 8003)
    └─→ API Server N (port 800N)
    
All connecting to:
    └─→ Shared PostgreSQL database
    └─→ Shared Redis cache
    └─→ Shared upload storage (NFS/S3)
```

### Vertical Scaling
```
Increase per-server resources:
  ├─ CPU cores (4 → 8 → 16)
  ├─ RAM (8GB → 16GB → 32GB)
  ├─ Disk space
  └─ Network bandwidth
```

### Caching/Optimization
```
Frontend Requests
    │
    ├─→ Redis Cache (disease info, stats)
    └─→ CDN (static files)
         
If cache miss:
    └─→ Database query
    └─→ Update cache
    └─→ Return result
```

---

## 🔍 Monitoring & Logging

```
Application Logs
    ├─ Request logs
    ├─ Error logs
    ├─ Performance logs
    └─ Security logs

External Monitoring Tools:
    ├─ Sentry (error tracking)
    ├─ New Relic (performance)
    ├─ DataDog (infrastructure)
    └─ ELK Stack (log aggregation)

Health Checks:
    ├─ Regular: GET /health
    ├─ Database connectivity
    ├─ Model loading status
    └─ Disk space alerts
```

---

## 📈 Performance Characteristics

### Throughput
- **Single Server**: ~1,000 requests/second (with optimization)
- **With Load Balancer**: Scales linearly with server count

### Latency
- Health check: ~1ms
- Authentication: ~10ms
- Database query: ~5-50ms
- AI inference: ~100-500ms (depends on model)
- Full prediction: ~200-700ms

### Concurrent Users
- Single server: 100-500 concurrent users
- With load balancing: Unlimited scaling

### Storage
- SQLite: ~100MB per 100,000 predictions
- Uploaded images: ~5-10MB per image
- Model file: 50-500MB

---

## 🎯 System Reliability

### Fault Tolerance
```
Database down?
    → API returns 503 Service Unavailable
    → Redirect to backup database

Model file missing?
    → API falls back to mock predictions
    → Still functional (demo mode)

JWT token invalid?
    → API returns 401 Unauthorized
    → Frontend redirects to login

High load?
    → Add more API servers
    → Requests distributed by load balancer
    └─ No service degradation
```

### Backup & Recovery
```
Daily Backups:
  ├─ Database dump (PostgreSQL)
  ├─ Uploaded images (S3/NFS)
  └─ Configuration files

Recovery time: < 1 hour
RTO (Recovery Time Objective): 1 hour
RPO (Recovery Point Objective): 1 day
```

---

**Infrastructure & Architecture Overview Complete!**
