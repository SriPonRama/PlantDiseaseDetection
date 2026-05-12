# Testing Guide

Complete guide for testing the Plant Disease Detection API backend.

## Unit Testing

### Setup

```bash
pip install pytest pytest-asyncio httpx
```

### Example Tests

Create `test_auth.py`:

```python
import pytest
from fastapi.testclient import TestClient
from app.main import app
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, get_db

# Use in-memory SQLite for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_signup():
    """Test user signup"""
    response = client.post(
        "/api/auth/signup",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "testpass123",
        }
    )
    assert response.status_code == 201
    assert "access_token" in response.json()
    assert response.json()["user"]["email"] == "test@example.com"


def test_signup_duplicate_email():
    """Test signup with duplicate email"""
    # First signup
    client.post(
        "/api/auth/signup",
        json={
            "name": "Test User",
            "email": "duplicate@example.com",
            "password": "pass123",
        }
    )
    
    # Second signup with same email
    response = client.post(
        "/api/auth/signup",
        json={
            "name": "Another User",
            "email": "duplicate@example.com",
            "password": "pass456",
        }
    )
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]


def test_login():
    """Test user login"""
    # First create user
    client.post(
        "/api/auth/signup",
        json={
            "name": "Test User",
            "email": "login@example.com",
            "password": "testpass123",
        }
    )
    
    # Then login
    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "testpass123",
        }
    )
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_wrong_password():
    """Test login with wrong password"""
    client.post(
        "/api/auth/signup",
        json={
            "name": "Test User",
            "email": "wrong@example.com",
            "password": "correctpass",
        }
    )
    
    response = client.post(
        "/api/auth/login",
        json={
            "email": "wrong@example.com",
            "password": "wrongpass",
        }
    )
    assert response.status_code == 401
```

### Run Tests

```bash
# Run all tests
pytest

# With verbose output
pytest -v

# With coverage
pytest --cov=app

# Run specific test file
pytest test_auth.py

# Run specific test
pytest test_auth.py::test_signup
```

## Integration Testing

### Test Prediction Workflow

Create `test_predictions.py`:

```python
import pytest
import io
from PIL import Image
from fastapi.testclient import TestClient

# ... (setup code from above)


@pytest.fixture
def auth_token():
    """Create user and return token"""
    response = client.post(
        "/api/auth/signup",
        json={
            "name": "Test",
            "email": "predict@example.com",
            "password": "pass123",
        }
    )
    return response.json()["access_token"]


def create_test_image():
    """Create a simple test image"""
    img = Image.new('RGB', (224, 224), color='red')
    img_io = io.BytesIO()
    img.save(img_io, format='JPEG')
    img_io.seek(0)
    return img_io


def test_health_check():
    """Test health endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_get_profile(auth_token):
    """Test getting user profile"""
    response = client.get(
        "/api/profile",
        headers={"Authorization": f"Bearer {auth_token}"}
    )
    assert response.status_code == 200
    assert "user" in response.json()
    assert response.json()["total_predictions"] == 0


def test_get_history(auth_token):
    """Test getting prediction history"""
    response = client.get(
        "/api/history",
        headers={"Authorization": f"Bearer {auth_token}"}
    )
    assert response.status_code == 200
    assert response.json()["total"] == 0


def test_chat():
    """Test chatbot endpoint"""
    response = client.post(
        "/api/chat",
        json={
            "message": "How to water plants?",
            "history": []
        }
    )
    assert response.status_code == 200
    assert "response" in response.json()
    assert "suggestions" in response.json()


def test_get_diseases():
    """Test diseases endpoint"""
    response = client.get("/api/diseases")
    assert response.status_code == 200
    assert "diseases" in response.json()
    assert response.json()["total"] > 0
```

### Run Integration Tests

```bash
pytest test_predictions.py -v --tb=short
```

## Manual Testing

### Using HTTPie

```bash
# Health check
http GET http://localhost:8000/health

# Sign up
http POST http://localhost:8000/api/auth/signup \
  name="Test User" \
  email="test@example.com" \
  password="securepass"

# Login (save token)
http POST http://localhost:8000/api/auth/login \
  email="test@example.com" \
  password="securepass"

# Get profile
http GET http://localhost:8000/api/profile \
  "Authorization: Bearer YOUR_TOKEN_HERE"

# Chat
http POST http://localhost:8000/api/chat \
  message="How to prevent disease?" \
  history:=[]
```

### Using Thunder Client (VS Code)

1. Install "Thunder Client" extension
2. Create collection "Plant API"
3. Add requests with proper methods, headers, and bodies

## Performance Testing

### Load Testing with Locust

Create `locustfile.py`:

```python
from locust import HttpUser, task, between
import random


class PlantAPIUser(HttpUser):
    wait_time = between(1, 5)
    token = None
    
    def on_start(self):
        """Login before running tasks"""
        response = self.client.post("/api/auth/signup", json={
            "name": f"LoadTest_{random.randint(1000, 9999)}",
            "email": f"load_{random.randint(1000, 9999)}@test.com",
            "password": "test123"
        })
        if response.status_code == 201:
            self.token = response.json()["access_token"]
    
    @task(1)
    def health_check(self):
        """Test health endpoint"""
        self.client.get("/health")
    
    @task(3)
    def get_profile(self):
        """Test profile endpoint"""
        if self.token:
            self.client.get(
                "/api/profile",
                headers={"Authorization": f"Bearer {self.token}"}
            )
    
    @task(2)
    def chat(self):
        """Test chat endpoint"""
        self.client.post("/api/chat", json={
            "message": "How to water?",
            "history": []
        })
    
    @task(1)
    def get_diseases(self):
        """Test diseases endpoint"""
        self.client.get("/api/diseases")
```

Run load test:

```bash
# Install locust
pip install locust

# Run with web interface
locust -f locustfile.py --host=http://localhost:8000

# Command-line run
locust -f locustfile.py --host=http://localhost:8000 \
  --users 100 --spawn-rate 10 -t 5m --headless
```

## Stress Testing

```bash
# Using Apache Bench
ab -n 10000 -c 100 http://localhost:8000/health

# Using wrk
wrk -t12 -c500 -d1m http://localhost:8000/health

# Using hey
pip install hey
hey -n 10000 -c 100 http://localhost:8000/health
```

## Security Testing

### SQL Injection Tests

```python
def test_sql_injection_prevention():
    """Verify SQL injection prevention"""
    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com' OR '1'='1",
            "password": "anything"
        }
    )
    assert response.status_code == 422  # Validation error
```

### XSS Prevention

```python
def test_xss_prevention(auth_token):
    """Verify XSS prevention"""
    xss_payload = "<script>alert('xss')</script>"
    
    response = client.post(
        "/api/chat",
        json={
            "message": xss_payload,
            "history": []
        }
    )
    # Response should be safe
    assert "<script>" not in response.json()["response"]
```

### CORS Testing

```bash
# Test CORS headers
curl -H "Origin: http://localhost:3000" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS http://localhost:8000/api/auth/signup

# Should return CORS headers
```

## Database Testing

```python
import pytest
from sqlalchemy.orm import Session
from app.models import User
from app.utils.security import hash_password

@pytest.fixture
def db_session():
    """Provide test database session"""
    from app.database import TestingSessionLocal
    db = TestingSessionLocal()
    yield db
    db.close()


def test_user_creation(db_session: Session):
    """Test creating user in database"""
    user = User(
        name="Test User",
        email="db@example.com",
        password=hash_password("test123")
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    
    assert user.id is not None
    assert user.email == "db@example.com"


def test_user_query(db_session: Session):
    """Test querying users"""
    user = User(
        name="Query Test",
        email="query@example.com",
        password=hash_password("test123")
    )
    db_session.add(user)
    db_session.commit()
    
    retrieved = db_session.query(User).filter_by(email="query@example.com").first()
    assert retrieved is not None
    assert retrieved.name == "Query Test"
```

## Continuous Testing

### GitHub Actions CI/CD

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
    - uses: actions/checkout@v2
    
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: 3.10
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
        pip install pytest pytest-cov
    
    - name: Run tests
      run: |
        pytest --cov=app --cov-report=xml
    
    - name: Upload coverage
      uses: codecov/codecov-action@v2
```

## Debugging

### Print Debugging

```python
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

@router.get("/debug")
async def debug_endpoint():
    logger.debug("Debug message")
    logger.info("Info message")
    logger.warning("Warning message")
    return {"status": "ok"}
```

### Using pdb

```python
def test_with_debug():
    import pdb; pdb.set_trace()  # Debugger will pause here
    # Step through code
    pass
```

### VS Code Debugger

Create `.vscode/launch.json`:

```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python: FastAPI",
            "type": "python",
            "request": "launch",
            "module": "uvicorn",
            "args": ["app.main:app", "--reload"],
            "jinja": true,
            "justMyCode": true
        }
    ]
}
```

---

**Happy Testing! 🧪**
