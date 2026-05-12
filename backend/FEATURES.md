# Enhancement & Features Guide

This guide covers potential enhancements and features you can add to the Plant Disease Detection System.

## Potential Features

### 1. Weather Integration 🌦️

Add weather-based disease risk prediction:

```python
# app/services/weather.py
import requests
from app.config import settings


class WeatherService:
    """Integrate OpenWeatherMap API"""
    
    @staticmethod
    def get_disease_risk(latitude: float, longitude: float) -> dict:
        """Get disease risk based on weather"""
        if not settings.weather_api_key:
            return {"risk": "unknown", "reason": "API key not configured"}
        
        url = f"{settings.weather_api_base_url}/weather"
        params = {
            "lat": latitude,
            "lon": longitude,
            "appid": settings.weather_api_key,
        }
        
        response = requests.get(url, params=params)
        weather_data = response.json()
        
        temp = weather_data.get("main", {}).get("temp")
        humidity = weather_data.get("main", {}).get("humidity")
        description = weather_data.get("weather", [{}])[0].get("description", "")
        
        # Disease risk logic
        risk_score = 0
        reasons = []
        
        # High humidity increases fungal disease risk
        if humidity and humidity > 80:
            risk_score += 30
            reasons.append("High humidity favorable for fungi")
        
        # Moderate temperatures (15-25°C) optimal for disease
        if temp and 15 <= temp <= 25:
            risk_score += 20
            reasons.append("Temperature favorable for disease")
        
        # Rainy weather spreads infection
        if "rain" in description:
            risk_score += 25
            reasons.append("Wet conditions spread infection")
        
        return {
            "risk_score": min(risk_score, 100),
            "recommendations": reasons,
            "current_weather": {
                "temperature": temp,
                "humidity": humidity,
                "description": description,
            }
        }
```

Add endpoint:

```python
# In app/routes/predictions.py
@router.get("/weather-risk/{latitude}/{longitude}")
async def get_weather_risk(latitude: float, longitude: float):
    """Get disease risk based on location weather"""
    from app.services.weather import WeatherService
    return WeatherService.get_disease_risk(latitude, longitude)
```

### 2. Advanced AI Features

#### Multi-image Analysis

```python
# app/routes/predictions.py
@router.post("/predict-batch")
async def predict_batch(
    files: List[UploadFile] = File(...),
    token: str = Form(...),
    db: Session = Depends(get_db),
):
    """Predict multiple images at once"""
    user_id = get_current_user_id(token)
    results = []
    
    for file in files:
        file_content = await file.read()
        # Process each file
        # ...
        results.append(prediction_result)
    
    return {"total": len(results), "predictions": results}
```

#### Model Ensemble

```python
# app/services/model.py
class EnsembleModelService:
    """Use multiple models for more confident predictions"""
    
    def __init__(self):
        self.models = []
        self.weights = []
    
    def load_models(self):
        """Load multiple pre-trained models"""
        self.models.append(tf.keras.models.load_model("model1.h5"))
        self.models.append(tf.keras.models.load_model("model2.h5"))
        self.models.append(tf.keras.models.load_model("model3.h5"))
        self.weights = [0.5, 0.3, 0.2]  # Weighted average
    
    def predict_ensemble(self, image_array):
        """Get prediction from ensemble"""
        predictions = []
        for model in self.models:
            pred = model.predict(image_array)
            predictions.append(pred)
        
        # Weighted average
        ensemble_pred = sum(w * p for w, p in zip(self.weights, predictions))
        return ensemble_pred
```

### 3. Real-time Notifications

#### WebSocket Support

```python
# app/routes/notifications.py
from fastapi import WebSocket, WebSocketDisconnect

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
    
    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)


manager = ConnectionManager()


@router.websocket("/ws/predictions/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # Process and broadcast
            await manager.broadcast({"user": user_id, "data": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
```

#### Email Notifications

```bash
pip install python-multipart aiosmtplib
```

```python
# app/services/email.py
import aiosmtplib
from email.mime.text import MIMEText


class EmailService:
    @staticmethod
    async def send_prediction_alert(email: str, disease_name: str, confidence: float):
        """Send email alert for high-confidence disease prediction"""
        message = MIMEText(f"""
        Alert: Plant Disease Detected
        
        Disease: {disease_name}
        Confidence: {confidence:.2%}
        
        Click here to view details: [Link to prediction]
        """)
        message["Subject"] = "Plant Disease Alert"
        message["From"] = "noreply@plantapi.com"
        message["To"] = email
        
        # Send via SMTP
        async with aiosmtplib.SMTP(hostname="smtp.gmail.com", port=587) as smtp:
            await smtp.login("your-email@gmail.com", "your-password")
            await smtp.send_message(message)
```

### 4. Analytics & Dashboard Data

```python
# app/routes/admin.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats")
async def get_system_stats(token: str, db: Session = Depends(get_db)):
    """Get comprehensive system statistics"""
    total_users = db.query(func.count(User.id)).scalar()
    total_predictions = db.query(func.count(Prediction.id)).scalar()
    total_images = db.query(func.count(Image.id)).scalar()
    
    # Top diseases
    top_diseases = (
        db.query(
            Prediction.disease_name,
            func.count(Prediction.id).label("count")
        )
        .group_by(Prediction.disease_name)
        .order_by(func.count(Prediction.id).desc())
        .limit(10)
        .all()
    )
    
    # Average confidence
    avg_confidence = db.query(func.avg(Prediction.confidence)).scalar()
    
    return {
        "total_users": total_users,
        "total_predictions": total_predictions,
        "total_images": total_images,
        "top_diseases": [
            {"name": name, "count": count} for name, count in top_diseases
        ],
        "average_confidence": avg_confidence,
    }


@router.get("/user-analytics")
async def get_user_analytics(db: Session = Depends(get_db)):
    """Analytics about user engagement"""
    # Users by signup date
    users_by_date = (
        db.query(
            func.date(User.created_at).label("date"),
            func.count(User.id).label("count")
        )
        .group_by(func.date(User.created_at))
        .all()
    )
    
    return {"users_by_date": users_by_date}
```

### 5. Mobile App API

Add mobile-specific endpoints:

```python
# app/routes/mobile.py
@router.get("/quick-check")
async def quick_disease_check(
    disease_name: str,
    token: str,
    db: Session = Depends(get_db)
):
    """Quick disease info for mobile app"""
    info = DiseaseService.get_disease_info(disease_name)
    return {
        "name": info["name"],
        "severity": info.get("severity_level"),
        "action_items": info.get("treatment")[:3],
    }
```

### 6. Prescription/Report Generation

#### PDF Report Generation

```python
# app/services/report.py
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image
from reportlab.lib.units import inch


class ReportService:
    @staticmethod
    def generate_prediction_report(prediction_id: int, db: Session) -> bytes:
        """Generate PDF report for a prediction"""
        prediction = db.query(Prediction).get(prediction_id)
        
        # Create PDF
        from io import BytesIO
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        story.append(Paragraph(f"Plant Disease Report", styles['Title']))
        story.append(Spacer(1, 0.2*inch))
        
        # Disease info
        story.append(Paragraph(f"Disease: {prediction.disease_name}", styles['Heading2']))
        story.append(Paragraph(f"Confidence: {prediction.confidence:.2%}", styles['Normal']))
        story.append(Paragraph(f"Severity: {prediction.severity}", styles['Normal']))
        
        # Treatment
        disease_info = DiseaseService.get_disease_info(prediction.disease_name)
        story.append(Paragraph("Treatment:", styles['Heading3']))
        for treatment in disease_info.get("treatment", []):
            story.append(Paragraph(f"• {treatment}", styles['Normal']))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
```

Add endpoint:

```python
@router.get("/report/{prediction_id}")
async def generate_report(prediction_id: int, token: str, db: Session = Depends(get_db)):
    """Generate PDF report for prediction"""
    from app.services.report import ReportService
    
    pdf_bytes = ReportService.generate_prediction_report(prediction_id, db)
    
    return {
        "filename": f"report_{prediction_id}.pdf",
        "content": pdf_bytes.hex(),
        "download_url": f"/api/report/{prediction_id}/download"
    }
```

### 7. Machine Learning Model Update Pipeline

```python
# app/services/model_trainer.py
import tensorflow as tf
from tensorflow.keras import layers, models


class ModelTrainer:
    @staticmethod
    def train_model(training_data_path: str) -> str:
        """Train model on new data"""
        from tensorflow.keras.preprocessing import image_dataset_from_directory
        
        train_ds = image_dataset_from_directory(training_data_path)
        
        model = models.Sequential([
            layers.Conv2D(32, 3, activation='relu'),
            layers.MaxPooling2D(),
            layers.Conv2D(64, 3, activation='relu'),
            layers.MaxPooling2D(),
            layers.Flatten(),
            layers.Dense(128, activation='relu'),
            layers.Dense(38, activation='softmax')
        ])
        
        model.compile(optimizer='adam', loss='sparse_categorical_crossentropy')
        model.fit(train_ds, epochs=10)
        
        model.save("model/updated_model.h5")
        return "model/updated_model.h5"
```

### 8. Recommendation System

```python
# app/services/recommendations.py
class RecommendationService:
    @staticmethod
    def get_personalized_tips(user_id: int, db: Session) -> List[str]:
        """Get tips based on user's prediction history"""
        # Get user's recent predictions
        predictions = (
            db.query(Prediction)
            .filter(Prediction.user_id == user_id)
            .order_by(Prediction.created_at.desc())
            .limit(10)
            .all()
        )
        
        # Count disease types
        disease_counts = {}
        for pred in predictions:
            disease_counts[pred.disease_name] = disease_counts.get(pred.disease_name, 0) + 1
        
        # Generate recommendations
        recommendations = []
        for disease, count in sorted(disease_counts.items(), key=lambda x: x[1], reverse=True):
            info = DiseaseService.get_disease_info(disease)
            for prevention in info.get("prevention", [])[:2]:
                recommendations.append(f"Prevent {disease}: {prevention}")
        
        return recommendations
```

### 9. Rate Limiting

```bash
pip install slowapi
```

```python
# app/main.py
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/api/predict")
@limiter.limit("5/minute")
async def predict_disease(request: Request, ...):
    ...
```

### 10. Caching Layer

```bash
pip install redis aioredis
```

```python
# app/services/cache.py
import aioredis


class CacheService:
    redis = None
    
    @classmethod
    async def init(cls):
        cls.redis = await aioredis.create_redis_pool('redis://localhost')
    
    @classmethod
    async def get(cls, key: str):
        return await cls.redis.get(key)
    
    @classmethod
    async def set(cls, key: str, value: str, ttl: int = 3600):
        await cls.redis.setex(key, ttl, value)
```

## Implementation Priority

1. **High Priority**
   - Weather integration
   - PDF report generation
   - Analytics dashboard
   - Rate limiting

2. **Medium Priority**
   - WebSocket notifications
   - Email alerts
   - Model ensemble
   - Personalized recommendations

3. **Nice to Have**
   - Mobile API optimization
   - Advanced caching
   - Model retraining pipeline
   - Multi-language support

## Integration with React Frontend

### API Consumption Example

```javascript
// In React
async function predictPlant(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);
  formData.append('token', authToken);
  formData.append('location', userLocation);
  
  const response = await fetch('http://localhost:8000/api/predict', {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });
  
  return response.json();
}

// Consume disease data
async function getDiseaseInfo() {
  const response = await fetch('http://localhost:8000/api/diseases');
  return response.json();
}

// Chat with bot
async function chatWithBot(message) {
  const response = await fetch('http://localhost:8000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message,
      history: []
    })
  });
  return response.json();
}
```

---

**Keep innovating! 🚀**
