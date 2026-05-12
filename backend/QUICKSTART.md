# Quick Start Guide

Get the Plant Disease Detection API running in 5 minutes!

## Prerequisites

- Python 3.8+
- pip/conda
- Git (optional)

## Installation & Run

### 1. Navigate to Backend

```bash
cd backend
```

### 2. Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run Server

```bash
python run.py
```

✅ **API is running at**: `http://localhost:8000`

## Quick Test

### 1. Health Check
```bash
curl http://localhost:8000/health
```

### 2. Sign Up
```bash
curl -X POST "http://localhost:8000/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"pass123"}'
```

**Response:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": {...}
}
```

### 3. Save Token
```bash
export TOKEN="your_token_here"
```

### 4. Get Profile
```bash
curl "http://localhost:8000/api/profile" \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Chat with Bot
```bash
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"How to water plants?","history":[]}'
```

## API Documentation

### Interactive Docs
- **Swagger UI**: `http://localhost:8000/api/docs`
- **ReDoc**: `http://localhost:8000/api/redoc`

### All Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/predict` | Predict disease from image |
| GET | `/api/history` | Get prediction history |
| GET | `/api/profile` | Get user profile |
| PUT | `/api/profile` | Update profile |
| POST | `/api/chat` | Chat with bot |
| GET | `/api/diseases` | Get all diseases |
| GET | `/api/tips` | Get care tips |

## Using with Frontend

### Connect React App

```javascript
const API_URL = "http://localhost:8000";

// Sign up
const response = await fetch(`${API_URL}/api/auth/signup`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "User",
    email: "user@example.com",
    password: "password"
  })
});

const { access_token } = await response.json();
localStorage.setItem("token", access_token);

// Predict
const formData = new FormData();
formData.append("file", imageFile);
formData.append("token", access_token);

const prediction = await fetch(`${API_URL}/api/predict`, {
  method: "POST",
  body: formData
});
```

## Database

### SQLite (Default)

- Automatically created on first run
- File: `plant_disease.db`
- Reset: Delete the file and restart

### PostgreSQL (Optional)

```bash
# Install PostgreSQL
# Update .env:
# DATABASE_URL=postgresql://user:password@localhost/plant_disease

pip install psycopg2-binary
python run.py
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port already in use | Change port in `run.py` or use `python -m uvicorn app.main:app --port 8001` |
| Module not found | Run `pip install -r requirements.txt` again |
| Database error | Delete `plant_disease.db` and restart |
| CORS error | Update `CORS_ORIGINS` in `.env` |

## Configuration

Edit `.env` file to customize:

```env
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///./plant_disease.db
DEBUG=True
```

## What's Included

✅ User authentication (JWT + bcrypt)
✅ Image upload & processing  
✅ AI disease prediction (TensorFlow)
✅ Disease database with medicines
✅ Prediction history & analytics
✅ Plant care chatbot
✅ SQLite by default, PostgreSQL ready
✅ Fully documented API
✅ Docker support

## Next Steps

1. **Add AI Model**
   - Download model (PlantVillage)
   - Place in `backend/model/`
   - Update `MODEL_PATH` in `.env`

2. **Integrate with Frontend**
   - Use the React app in the parent directory
   - Connect to API endpoints
   - Handle JWT tokens in headers

3. **Deploy to Production**
   - See [DEPLOYMENT.md](DEPLOYMENT.md)
   - Use Docker or traditional server
   - Configure SSL/HTTPS

4. **Enhance Features**
   - See [FEATURES.md](FEATURES.md)
   - Add weather integration
   - Enable email notifications
   - Build admin dashboard

## Documentation

- [README.md](README.md) - Full documentation
- [API_EXAMPLES.md](API_EXAMPLES.md) - Example requests
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [TESTING.md](TESTING.md) - Testing guide
- [FEATURES.md](FEATURES.md) - Feature enhancements

## Get Help

- Check interactive docs: `http://localhost:8000/api/docs`
- Read error messages carefully
- Review example endpoint calls
- Check logs with `python run.py` (debug mode)

---

**Happy Planting! 🌱**
