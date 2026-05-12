# Plant Disease Detection System - Backend API

A FastAPI-based backend for intelligent plant disease detection using AI/ML. This API integrates TensorFlow/Keras models for plant disease classification with a comprehensive REST API for predictions, user management, and disease information.

## Features

✅ **User Authentication**
- JWT-based authentication
- Secure password hashing with bcrypt
- Sign up and login endpoints

✅ **Plant Disease Detection**
- Upload plant images and get instant disease predictions
- AI model using PlantVillage dataset
- Confidence scores and severity levels

✅ **Prediction History**
- Track all predictions by user
- Database storage with SQLAlchemy ORM
- Detailed prediction metadata

✅ **Disease Information**
- Comprehensive disease database
- Symptoms, treatment, and prevention tips
- Medicine/remedy recommendations with prices

✅ **User Profiles**
- User statistics and analytics
- Recent prediction history
- Profile management

✅ **Plant Care Chatbot**
- AI assistant for plant care tips
- Disease prevention advice
- General plant maintenance guidance

✅ **Database Options**
- SQLite (default, zero-config)
- PostgreSQL support (production ready)
- SQLAlchemy ORM for flexibility

## Quick Start

### Prerequisites

- Python 3.8+
- pip or conda
- Virtual environment (recommended)

### Installation

1. **Clone/Download** the project and navigate to backend:
```bash
cd backend
```

2. **Create virtual environment**:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. **Install dependencies**:
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**:
```bash
# Copy example file
cp .env.example .env

# Edit .env with your settings (optional - defaults work)
# SECRET_KEY - change this in production!
# DATABASE_URL - use sqlite or postgres
# CORS_ORIGINS - add your frontend URLs
```

5. **Run the server**:
```bash
python run.py
```

The API will be available at `http://localhost:8000`

## API Documentation

### Interactive Docs
Once the server is running, visit:
- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`
- OpenAPI JSON: `http://localhost:8000/api/openapi.json`

### Core Endpoints

#### Health Check
```
GET /health
```

#### Authentication

**Sign Up**
```
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2024-01-01T10:00:00"
  }
}
```

**Login**
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### Plant Disease Prediction

**Predict Disease from Image** (Main Endpoint)
```
POST /api/predict
Content-Type: multipart/form-data

Parameters:
- file: <image_file> (required)
- token: <jwt_token> (required)
- location: <location_name> (optional)
```

Request (CURL):
```bash
curl -X POST "http://localhost:8000/api/predict" \
  -H "Accept: application/json" \
  -F "file=@path/to/plant.jpg" \
  -F "token=your_jwt_token" \
  -F "location=Mumbai"
```

Response:
```json
{
  "id": 1,
  "disease_name": "Tomato___Early_blight",
  "is_healthy": false,
  "confidence": 0.92,
  "severity": "high",
  "image": {
    "id": 1,
    "filename": "plant.jpg",
    "created_at": "2024-01-01T10:00:00"
  },
  "disease": {
    "name": "Tomato Early Blight",
    "plant": "Tomato",
    "description": "Fungal disease causing brown spots with concentric rings",
    "symptoms": ["Brown spots", "Concentric rings", "Yellow halo"],
    "treatment": ["Remove infected leaves", "Apply fungicides"],
    "prevention": ["Mulch well", "Space plants properly"],
    "severity_level": "high"
  },
  "medicines": [
    {
      "name": "Mancozeb",
      "type": "synthetic",
      "dosage": "0.2% solution",
      "price": 220,
      "buy_link": "https://www.amazon.in/mancozeb",
      "description": "Preventive fungicide"
    }
  ],
  "created_at": "2024-01-01T10:00:00"
}
```

**Get Prediction History**
```
GET /api/history?skip=0&limit=10
Authorization: Bearer <jwt_token>
```

**Get Prediction Details**
```
GET /api/prediction/{prediction_id}
Authorization: Bearer <jwt_token>
```

#### User Profile

**Get Profile with Stats**
```
GET /api/profile
Authorization: Bearer <jwt_token>
```

Response:
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2024-01-01T10:00:00"
  },
  "total_predictions": 15,
  "healthy_plants": 8,
  "diseased_plants": 7,
  "recent_predictions": [
    {
      "id": 15,
      "disease_name": "Tomato___Early_blight",
      "confidence": 0.88,
      "severity": "medium",
      "created_at": "2024-01-05T10:00:00"
    }
  ]
}
```

**Update Profile**
```
PUT /api/profile
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

#### Chatbot & Information

**Plant Care Chat**
```
POST /api/chat
Content-Type: application/json

{
  "message": "How often should I water my plant?",
  "history": []
}
```

Response:
```json
{
  "response": "Most plants need watering when the top 1-2 inches of soil feels dry. Generally 2-3 times per week...",
  "suggestions": [
    "Check soil moisture before watering",
    "Use room temperature water",
    "Water more in summer"
  ]
}
```

**Get All Diseases**
```
GET /api/diseases
```

**Get Plant Care Tips**
```
GET /api/tips
```

## Database Models

### Users
```python
- id (Primary Key)
- name (String)
- email (Unique)
- password (Hashed)
- created_at
- updated_at
```

### Images
```python
- id (Primary Key)
- user_id (Foreign Key)
- filename
- path
- file_size
- created_at
```

### Diseases
```python
- id (Primary Key)
- name (Unique)
- description
- symptoms
- treatment
- prevention
- severity_level
```

### Predictions
```python
- id (Primary Key)
- user_id (Foreign Key)
- image_id (Foreign Key)
- disease_id (Foreign Key)
- disease_name
- confidence (0-1)
- severity (low|medium|high|critical)
- is_healthy
- model_version
- created_at
```

## Configuration

Edit `.env` file to customize:

```env
# API Settings
API_TITLE=Plant Disease Detection API
API_VERSION=1.0.0

# Database
DATABASE_URL=sqlite:///./plant_disease.db
# PostgreSQL: postgresql://user:password@localhost/plant_disease

# JWT
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Model
MODEL_PATH=./model/plant_disease_model.h5

# Uploads
MAX_UPLOAD_SIZE_MB=10
UPLOAD_DIR=./uploads

# CORS
CORS_ORIGINS=["http://localhost:3000", "http://localhost:5173"]

# Environment
ENVIRONMENT=development
DEBUG=True
```

## Using PostgreSQL (Production)

1. Install PostgreSQL
2. Create database:
```sql
CREATE DATABASE plant_disease;
```

3. Update `.env`:
```env
DATABASE_URL=postgresql://username:password@localhost/plant_disease
```

4. Install psycopg2:
```bash
pip install psycopg2-binary
```

5. Run migrations if using Alembic (optional):
```bash
alembic upgrade head
```

## Model Integration

### Using a Pre-trained Model

1. Download a model (e.g., from PlantVillage dataset):
   - MobileNetV2: https://github.com/spMohanty/PlantVillage-Challenge-Classification-in-Keras
   - ResNet: https://github.com/AI-Abhishek/Plant-Leaf-Disease-Detection

2. Place model in `./model/` directory:
```
backend/
├── model/
│   ├── plant_disease_model.h5          # Keras/TensorFlow H5 format
│   └── plant_disease_model/            # Or SavedModel format
│       ├── saved_model.pb
│       └── variables/
└── ...
```

3. Update `MODEL_PATH` in `.env` to point to your model

4. The system will automatically load and use it

### Model Classes

The system recognizes 38 plant disease classes from PlantVillage:
- Apple diseases (scab, black rot, cedar apple rust)
- Tomato diseases (early blight, late blight, leaf mold, etc.)
- Potato diseases (early/late blight)
- Corn diseases (rust, leaf spot)
- Grape, Peach, Orange, Pepper, Strawberry, and more

## Development

### Running Tests

Create `test_api.py`:
```python
import requests

BASE_URL = "http://localhost:8000"

# Test health
response = requests.get(f"{BASE_URL}/health")
print(response.json())

# Test signup
response = requests.post(f"{BASE_URL}/api/auth/signup", json={
    "name": "Test User",
    "email": "test@example.com",
    "password": "testpass123"
})
print(response.json())
```

### Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── config.py            # Settings
│   ├── database.py          # Database setup
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── routes/
│   │   ├── auth.py
│   │   ├── predictions.py
│   │   ├── profile.py
│   │   ├── health.py
│   │   └── chat.py
│   ├── services/
│   │   ├── model.py         # ML model service
│   │   └── disease.py       # Disease information
│   └── utils/
│       ├── security.py      # JWT & hashing
│       └── image.py         # Image processing
├── model/                   # ML models storage
├── uploads/                 # Uploaded images
├── tests/                   # Test files
├── requirements.txt
├── .env.example
├── run.py                   # Entry point
└── README.md
```

## Deployment

### Using Gunicorn (Production)

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 "app.main:app"
```

### Using Docker

```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t plant-api .
docker run -p 8000:8000 plant-api
```

### Using Docker Compose

```yaml
version: '3'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db/plant_disease
      - SECRET_KEY=your-secret-key
    depends_on:
      - db
  
  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=plant_disease
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

```bash
docker-compose up
```

## Troubleshooting

### Port Already in Use
```bash
# Change port in run.py or use:
python -m uvicorn app.main:app --port 8001
```

### Database Errors
```bash
# Reset database (SQLite)
rm plant_disease.db

# Then restart server to recreate
python run.py
```

### TensorFlow/CUDA Issues
```bash
# Use CPU-only version
pip install tensorflow-cpu
# Or
pip install tensorflow[and-cuda]
```

### CORS Errors
Update `CORS_ORIGINS` in `.env` with your frontend URL

## API Response Codes

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Not authorized for resource
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## Security Notes

⚠️ **Important**: Before deploying to production:

1. Change `SECRET_KEY` to a strong random string:
```python
import secrets
print(secrets.token_urlsafe(32))
```

2. Set `DEBUG=False` in `.env`

3. Use HTTPS (set up reverse proxy with nginx/Apache)

4. Store secrets securely (use environment variables, not in code)

5. Regularly update dependencies:
```bash
pip install --upgrade pip
pip install -r requirements.txt --upgrade
```

6. Set up database backups

## Performance Optimization

- Image caching for frequent uploads
- Database query optimization with indices
- Model inference optimization (quantization)
- Async request handling
- Request rate limiting (can be added)

## Future Enhancements

- [ ] WebSocket support for real-time notifications
- [ ] Video analysis for multiple frames
- [ ] Offline model support
- [ ] Model retraining pipeline
- [ ] Analytics dashboard
- [ ] SMS/Email notifications
- [ ] Prescription generation
- [ ] Weather integration for risk prediction

## Support & Contributing

For issues or contributions, please:
1. Check existing issues
2. Report bugs with detailed information
3. Submit pull requests with clear descriptions

## License

MIT License - feel free to use for personal and commercial projects

## Author

Created as part of the Plant Disease Detection System project.

---

**Happy gardening! 🌱**
