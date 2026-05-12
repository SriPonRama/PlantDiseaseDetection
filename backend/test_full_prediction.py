#!/usr/bin/env python
"""Test full prediction flow"""

from app.database import get_db, SessionLocal, engine
from app.models import User, Image, Prediction, Disease
from app.services.model import get_model_service
from app.services.disease import DiseaseService
import numpy as np
from datetime import datetime

print("Testing full prediction flow...")

# Get DB session
db = SessionLocal()

try:
    # Create test user
    from app.utils.security import hash_password
    from sqlalchemy import exc
    
    user_email = f'test_{datetime.now().timestamp()}@example.com'
    user = User(
        name="Test User",
        email=user_email,
        password=hash_password("testpass123")
    )
    db.add(user)
    db.commit()
    print(f"✅ User created: {user.id}")
    
    # Create test image record
    image = Image(
        user_id=user.id,
        filename="test.jpg",
        path="/tmp/test.jpg",
        file_size=1000
    )
    db.add(image)
    db.commit()
    print(f"✅ Image created: {image.id}")
    
    # Test model prediction
    model_service = get_model_service()
    test_img = np.random.rand(1, 224, 224, 3).astype('float32')
    disease_name, confidence, severity = model_service.predict(test_img)
    print(f"✅ Prediction: {disease_name} ({confidence:.2f}) - {severity}")
    
    # Test disease info retrieval
    disease_info = DiseaseService.get_disease_info(disease_name)
    medicines = DiseaseService.get_medicines(disease_name)
    print(f"✅ Disease info: {disease_info['name'] if disease_info else 'None'}")
    print(f"✅ Medicines: {len(medicines) if medicines else 0} items")
    
    # Create disease record
    is_healthy = model_service.is_healthy_prediction(disease_name)
    db_disease = None
    if disease_info and not is_healthy:
        db_disease = Disease(
            name=disease_info.get("name", disease_name),
            description=disease_info.get("description"),
            symptoms=", ".join(disease_info.get("symptoms", [])),
            treatment=", ".join(disease_info.get("treatment", [])),
            prevention=", ".join(disease_info.get("prevention", [])),
            severity_level=severity,
        )
        db.add(db_disease)
        db.commit()
        print(f"✅ Disease record created: {db_disease.id}")
    
    # Create prediction record
    prediction = Prediction(
        user_id=user.id,
        image_id=image.id,
        disease_id=db_disease.id if db_disease else None,
        disease_name=disease_name,
        confidence=confidence,
        severity=severity,
        is_healthy=is_healthy,
    )
    db.add(prediction)
    db.commit()
    print(f"✅ Prediction record created: {prediction.id}")
    
    print("\n✅ All steps successful!")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
