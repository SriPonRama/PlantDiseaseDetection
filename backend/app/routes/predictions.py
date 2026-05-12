"""Prediction routes - main plant disease detection endpoint"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Header
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models import User, Image, Prediction, Disease
from app.schemas_fixed import PredictionResponse, ImageResponse
from app.utils.security import decode_token
from app.utils.image import validate_image_file, save_uploaded_image, preprocess_image_from_bytes
from app.services.model import get_model_service
from app.services.disease import DiseaseService
from typing import Optional
import os

router = APIRouter(prefix="/api", tags=["predictions"])


def get_current_user_id(
    token: Optional[str] = None,
    authorization: Optional[str] = None,
) -> int:
    """Extract user ID from JWT token (Authorization header or token field)."""
    resolved_token = token
    if authorization and authorization.lower().startswith("bearer "):
        resolved_token = authorization.split(" ", 1)[1].strip()

    if not resolved_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
        )

    payload = decode_token(resolved_token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    try:
        return int(user_id)
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )


@router.post("/predict")
async def predict_disease(
    file: UploadFile = File(...),
    token: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """
    Predict plant disease from uploaded image
    
    - **file**: Image file (JPG, PNG, etc.)
    - **token**: JWT token for authentication
    - **location**: Optional location for localized tips
    """
    # Get current user
    user_id = get_current_user_id(token=token, authorization=authorization)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Validate file
    file_content = await file.read()
    if not validate_image_file(file_content, file.filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Please upload a valid image (JPG, PNG, GIF, BMP)",
        )

    # Check file size
    file_size_mb = len(file_content) / (1024 * 1024)
    from app.config import settings
    if file_size_mb > settings.max_upload_size_mb:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum {settings.max_upload_size_mb}MB allowed",
        )

    try:
        # Save image
        image_path = save_uploaded_image(file_content, file.filename)

        # Create image record
        db_image = Image(
            user_id=user_id,
            filename=file.filename,
            path=image_path,
            file_size=len(file_content),
        )
        db.add(db_image)
        db.commit()
        db.refresh(db_image)

        # Preprocess image
        image_array = preprocess_image_from_bytes(file_content)

        # Get model service and run inference
        model_service = get_model_service()
        disease_name, confidence, severity = model_service.predict(image_array)

        # Get disease info
        is_healthy = model_service.is_healthy_prediction(disease_name)
        disease_info = DiseaseService.get_disease_info(disease_name)

        # Get medicines from database (with images)
        from app.models import MedicineProduct
        
        # Normalize disease name for lookup
        disease_lookup = disease_name.lower() if 'healthy' in disease_name.lower() else disease_name
        
        db_medicines = db.query(MedicineProduct).filter(
            MedicineProduct.disease_name == disease_lookup
        ).limit(6).all()
        
        print(f"DEBUG: Looking for medicines with disease_name='{disease_lookup}'")
        print(f"DEBUG: Found {len(db_medicines)} medicines")
        
        medicines_dict = [{
            "name": m.name,
            "price": float(m.price),
            "image_url": m.image_url or f"https://ui-avatars.com/api/?name={m.name.replace(' ', '+')}&size=200&background=16a34a&color=fff",
            "buy_link": m.buy_link,
            "description": m.description,
        } for m in db_medicines]
        
        print(f"DEBUG: Medicines dict: {medicines_dict}")
        
        # If no medicines in DB, use disease service
        if not medicines_dict:
            print(f"DEBUG: No medicines in DB, using disease service")
            medicines = DiseaseService.get_medicines(disease_name)
            medicines_dict = [m if isinstance(m, dict) else m.to_dict() for m in medicines]

        # Format symptoms and treatment as lists
        symptoms = disease_info.get("symptoms", []) if disease_info else []
        treatment = disease_info.get("treatment", []) if disease_info else []
        prevention = disease_info.get("prevention", []) if disease_info else []

        # Find or create disease record
        db_disease = None
        if disease_info and not is_healthy:
            db_disease = db.query(Disease).filter(Disease.name == disease_info.get("name", disease_name)).first()
            if not db_disease:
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
                db.refresh(db_disease)

        # Create prediction record
        db_prediction = Prediction(
            user_id=user_id,
            image_id=db_image.id,
            disease_id=db_disease.id if db_disease else None,
            disease_name=disease_name,
            confidence=confidence,
            severity=severity,
            is_healthy=is_healthy,
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)

        return {
            "id": db_prediction.id,
            "disease_name": disease_name,
            "is_healthy": is_healthy,
            "confidence": confidence,
            "severity": severity,
            "symptoms": symptoms,
            "treatment_tips": treatment,
            "prevention": prevention,
            "image": {
                "id": db_image.id,
                "filename": db_image.filename,
                "created_at": db_image.created_at,
            },
            "disease": disease_info,
            "medicines": medicines_dict,
            "organic_alternatives": ["Neem oil spray", "Compost mulch", "Bio fungicide"] if not is_healthy else ["Compost mulch", "Vermicompost tea"],
            "created_at": db_prediction.created_at,
        }

    except Exception as e:
        # Cleanup image if something went wrong
        if 'image_path' in locals():
            try:
                os.remove(image_path)
            except:
                pass
        import traceback
        print(f"DEBUG: Prediction error: {str(e)}")
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error: {type(e).__name__}: {str(e)}",
        )


@router.get("/history")
async def get_prediction_history(
    token: Optional[str] = None,
    authorization: Optional[str] = Header(None),
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    """Get user's prediction history"""
    # Get current user
    user_id = get_current_user_id(token=token, authorization=authorization)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Get predictions
    predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == user_id)
        .order_by(desc(Prediction.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": db.query(Prediction).filter(Prediction.user_id == user_id).count(),
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": p.id,
                "disease_name": p.disease_name,
                "confidence": p.confidence,
                "severity": p.severity,
                "is_healthy": p.is_healthy,
                "created_at": p.created_at,
            }
            for p in predictions
        ],
    }


@router.get("/prediction/{prediction_id}")
async def get_prediction_detail(
    prediction_id: int,
    token: Optional[str] = None,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """Get detailed prediction information"""
    # Get current user
    user_id = get_current_user_id(token=token, authorization=authorization)

    # Get prediction
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not prediction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found")

    # Verify ownership
    if prediction.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this prediction",
        )

    # Get disease info and medicines
    disease_info = DiseaseService.get_disease_info(prediction.disease_name)
    medicines = DiseaseService.get_medicines(prediction.disease_name)

    return {
        "id": prediction.id,
        "disease_name": prediction.disease_name,
        "is_healthy": prediction.is_healthy,
        "confidence": prediction.confidence,
        "severity": prediction.severity,
        "image": {
            "id": prediction.image.id,
            "filename": prediction.image.filename,
            "created_at": prediction.image.created_at,
        },
        "disease": disease_info,
        "medicines": medicines,
        "created_at": prediction.created_at,
    }
