# API Examples

This document contains example API requests and responses for the Plant Disease Detection Backend.

## Using cURL

### 1. Health Check

```bash
curl -X GET "http://localhost:8000/health"
```

**Response:**
```json
{
  "status": "healthy",
  "message": "Plant Disease Detection API is running",
  "version": "1.0.0"
}
```

### 2. User Sign Up

```bash
curl -X POST "http://localhost:8000/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Farmer John",
    "email": "john@farmmail.com",
    "password": "SecurePassword123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImV4cCI6MTcwNDQ1MTIwMH0.kx...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "Farmer John",
    "email": "john@farmmail.com",
    "created_at": "2024-01-01T10:30:00",
    "updated_at": "2024-01-01T10:30:00"
  }
}
```

**Save the token for future requests:**
```bash
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. User Login

```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@farmmail.com",
    "password": "SecurePassword123"
  }'
```

**Response:** (Same as signup)

### 4. Predict Disease from Image

```bash
curl -X POST "http://localhost:8000/api/predict" \
  -F "file=@/path/to/plant_image.jpg" \
  -F "token=$TOKEN" \
  -F "location=Tamil Nadu, India"
```

**Response:**
```json
{
  "id": 1,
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
    "description": "Fungal disease causing brown spots with concentric rings on leaves",
    "symptoms": [
      "Brown spots with concentric rings",
      "Yellow halo around spots",
      "Spots merge together",
      "Lower leaves affected first"
    ],
    "treatment": [
      "Remove infected leaves",
      "Improve air circulation",
      "Avoid wetting foliage",
      "Apply fungicides"
    ],
    "prevention": [
      "Mulch around base",
      "Space plants properly",
      "Avoid overhead irrigation",
      "Rotate crops"
    ],
    "severity_level": "high"
  },
  "medicines": [
    {
      "name": "Mancozeb",
      "type": "synthetic",
      "dosage": "0.2% solution",
      "price": 220.0,
      "buy_link": "https://www.amazon.in/mancozeb",
      "description": "Preventive fungicide"
    },
    {
      "name": "Neem Oil",
      "type": "organic",
      "dosage": "3-5% solution",
      "price": 120.0,
      "buy_link": "https://www.amazon.in/neem-oil",
      "description": "Natural treatment option"
    }
  ],
  "created_at": "2024-01-01T11:00:00"
}
```

### 5. Get Prediction History

```bash
curl -X GET "http://localhost:8000/api/history?skip=0&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "total": 3,
  "skip": 0,
  "limit": 10,
  "items": [
    {
      "id": 3,
      "disease_name": "Potato___healthy",
      "confidence": 0.98,
      "severity": "healthy",
      "is_healthy": true,
      "created_at": "2024-01-01T15:00:00"
    },
    {
      "id": 2,
      "disease_name": "Tomato___Late_blight",
      "confidence": 0.85,
      "severity": "medium",
      "is_healthy": false,
      "created_at": "2024-01-01T12:30:00"
    },
    {
      "id": 1,
      "disease_name": "Tomato___Early_blight",
      "confidence": 0.912,
      "severity": "high",
      "is_healthy": false,
      "created_at": "2024-01-01T11:00:00"
    }
  ]
}
```

### 6. Get Specific Prediction Details

```bash
curl -X GET "http://localhost:8000/api/prediction/1" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:** (Detailed prediction with disease info and medicines)

### 7. Get User Profile

```bash
curl -X GET "http://localhost:8000/api/profile" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "name": "Farmer John",
    "email": "john@farmmail.com",
    "created_at": "2024-01-01T10:30:00",
    "updated_at": "2024-01-01T10:30:00"
  },
  "total_predictions": 3,
  "healthy_plants": 1,
  "diseased_plants": 2,
  "recent_predictions": [
    {
      "id": 3,
      "disease_name": "Potato___healthy",
      "confidence": 0.98,
      "severity": "healthy",
      "created_at": "2024-01-01T15:00:00"
    }
  ]
}
```

### 8. Update User Profile

```bash
curl -X PUT "http://localhost:8000/api/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Farmer John Updated",
    "email": "john.updated@farmmail.com"
  }'
```

**Response:** (Updated user info)

### 9. Plant Care Chat

```bash
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How often should I water my tomato plants?",
    "history": []
  }'
```

**Response:**
```json
{
  "response": "Most plants need watering when the top 1-2 inches of soil feels dry. Generally 2-3 times per week, but depends on species and climate.",
  "suggestions": [
    "Check soil moisture before watering",
    "Use room temperature water",
    "Water more in summer, less in winter"
  ]
}
```

### 10. Get All Recognized Diseases

```bash
curl -X GET "http://localhost:8000/api/diseases"
```

**Response:**
```json
{
  "total": 38,
  "diseases": [
    {
      "name": "Apple Scab",
      "plant": "Apple",
      "description": "Fungal disease causing olive-brown lesions on leaves and fruits"
    },
    {
      "name": "Apple Black Rot",
      "plant": "Apple",
      "description": "Fungal disease causing dark lesions on fruit and branches"
    },
    ...more diseases...
  ]
}
```

### 11. Get Plant Care Tips

```bash
curl -X GET "http://localhost:8000/api/tips"
```

**Response:**
```json
{
  "tips": [
    {
      "title": "Watering Tips",
      "tips": [
        "Wait until top 1-2 inches of soil is dry",
        "Use room temperature water",
        "Water more in summer, less in winter",
        "Avoid wetting foliage to prevent disease"
      ]
    },
    {
      "title": "Light Requirements",
      "tips": [
        "Most plants need 6-8 hours daily",
        "South-facing windows provide most light",
        "Rotate plant every 1-2 weeks for even growth",
        "Clean leaves monthly for better light absorption"
      ]
    }
  ]
}
```

## Using Python Requests

### Basic Setup

```python
import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:8000"
TOKEN = ""  # Will be set after login

# Helper function
def make_request(method, endpoint, **kwargs):
    url = f"{BASE_URL}{endpoint}"
    response = requests.request(method, url, **kwargs)
    return response.json() if response.status_code < 400 else response

# 1. Health Check
response = requests.get(f"{BASE_URL}/health")
print(response.json())
```

### Full Example Workflow

```python
import requests
from pathlib import Path

BASE_URL = "http://localhost:8000"

# 1. Sign up
signup_data = {
    "name": "Python User",
    "email": "python@example.com",
    "password": "PythonPassword123"
}
response = requests.post(f"{BASE_URL}/api/auth/signup", json=signup_data)
result = response.json()
token = result["access_token"]
print(f"✓ Signed up successfully. Token: {token[:20]}...")

# 2. Get profile
headers = {"Authorization": f"Bearer {token}"}
response = requests.get(f"{BASE_URL}/api/profile", headers=headers)
profile = response.json()
print(f"✓ Profile: {profile['user']['name']} ({profile['total_predictions']} predictions)")

# 3. Upload image and predict
image_path = "path/to/plant.jpg"
with open(image_path, "rb") as f:
    files = {"file": f}
    data = {"token": token, "location": "Tamil Nadu"}
    response = requests.post(f"{BASE_URL}/api/predict", files=files, data=data)
    
prediction = response.json()
print(f"✓ Prediction: {prediction['disease_name']}")
print(f"  Confidence: {prediction['confidence']:.2%}")
print(f"  Severity: {prediction['severity']}")

# 4. Get history
response = requests.get(f"{BASE_URL}/api/history", headers=headers)
history = response.json()
print(f"✓ You have {history['total']} predictions")

# 5. Chat
chat_data = {"message": "How to prevent tomato blight?", "history": []}
response = requests.post(f"{BASE_URL}/api/chat", json=chat_data)
chat = response.json()
print(f"✓ Chat: {chat['response']}")
```

## Using Postman

### Setup

1. Download and install [Postman](https://www.postman.com/downloads/)
2. Create a new collection
3. Add requests as shown below

### Collection Setup

1. **Create environment variable**:
   - Click "Manage Environments" → "New"
   - Add variable: `base_url` = `http://localhost:8000`
   - Add variable: `token` = (leave empty, will fill from signup response)

2. **Use variable in requests**:
   - URL: `{{base_url}}/api/health`

### Sample Requests in Postman

**Signup**
- Method: POST
- URL: `{{base_url}}/api/auth/signup`
- Body (JSON):
  ```json
  {
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPassword123"
  }
  ```
- Tests tab (auto-save token):
  ```javascript
  var jsonData = pm.response.json();
  pm.environment.set("token", jsonData.access_token);
  ```

**Predict**
- Method: POST
- URL: `{{base_url}}/api/predict`
- Auth: Bearer Token = `{{token}}`
- Body (form-data):
  - Key: `file`, Type: File, Value: select image
  - Key: `token`, Type: text, Value: `{{token}}`
  - Key: `location`, Type: text, Value: `Tamil Nadu`

## Batch Testing Script

```python
#!/usr/bin/env python3
"""Batch testing script for Plant Disease Detection API"""

import requests
import json
import time
from pathlib import Path

BASE_URL = "http://localhost:8000"


def test_health():
    """Test health endpoint"""
    print("\n🏥 Testing Health...")
    response = requests.get(f"{BASE_URL}/health")
    assert response.status_code == 200
    print("✓ Health check passed")


def test_auth():
    """Test authentication flow"""
    print("\n🔐 Testing Authentication...")
    
    # Sign up
    signup_data = {
        "name": "Test User",
        "email": f"test_{int(time.time())}@example.com",
        "password": "TestPassword123"
    }
    response = requests.post(f"{BASE_URL}/api/auth/signup", json=signup_data)
    assert response.status_code == 201
    token = response.json()["access_token"]
    print(f"✓ Sign up successful. Token: {token[:20]}...")
    
    # Login
    login_data = {
        "email": signup_data["email"],
        "password": signup_data["password"]
    }
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    assert response.status_code == 200
    print(f"✓ Login successful")
    
    return token


def test_prediction(token, image_path):
    """Test prediction endpoint"""
    print("\n🌱 Testing Prediction...")
    
    if not Path(image_path).exists():
        print(f"⚠️  Image not found: {image_path}")
        return
    
    with open(image_path, "rb") as f:
        files = {"file": f}
        data = {"token": token, "location": "Test Location"}
        response = requests.post(f"{BASE_URL}/api/predict", files=files, data=data)
    
    assert response.status_code == 200
    result = response.json()
    print(f"✓ Prediction: {result['disease_name']}")
    print(f"  Confidence: {result['confidence']:.2%}")
    print(f"  Severity: {result['severity']}")


def test_profile(token):
    """Test profile endpoints"""
    print("\n👤 Testing Profile...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get profile
    response = requests.get(f"{BASE_URL}/api/profile", headers=headers)
    assert response.status_code == 200
    profile = response.json()
    print(f"✓ Profile retrieved: {profile['total_predictions']} predictions")


def test_chat():
    """Test chat endpoint"""
    print("\n💬 Testing Chat...")
    
    chat_data = {
        "message": "How to prevent plant diseases?",
        "history": []
    }
    response = requests.post(f"{BASE_URL}/api/chat", json=chat_data)
    assert response.status_code == 200
    result = response.json()
    print(f"✓ Chat response received")
    print(f"  Response: {result['response'][:100]}...")


def main():
    """Run all tests"""
    print("=" * 50)
    print("Plant Disease Detection API - Test Suite")
    print("=" * 50)
    
    try:
        test_health()
        token = test_auth()
        # test_prediction(token, "plant.jpg")  # Add your test image
        test_profile(token)
        test_chat()
        
        print("\n" + "=" * 50)
        print("✓ All tests passed!")
        print("=" * 50)
        
    except AssertionError as e:
        print(f"\n✗ Test failed: {e}")
    except Exception as e:
        print(f"\n✗ Error: {e}")


if __name__ == "__main__":
    main()
```

Save as `test_api.py` and run:
```bash
python test_api.py
```

## Debugging Tips

### Enable Debug Logging

```python
import logging
logging.basicConfig(level=logging.DEBUG)

import requests
requests.packages.urllib3.disable_warnings()
```

### Check Request/Response Details

```python
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

session = requests.Session()
retry = Retry(connect=3, backoff_factor=0.5)
adapter = HTTPAdapter(max_retries=retry)
session.mount('http://', adapter)
session.mount('https://', adapter)

response = session.post(url, data=data)
print(response.request.headers)
print(response.headers)
print(response.text)
```

---

**Happy Testing! 🧪**
