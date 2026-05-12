"""Fixed Prediction schemas - disease field as dict"""

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List


# Medicine/Treatment info
class MedicineInfo(BaseModel):
    """Medicine or treatment recommendation"""

    name: str
    type: str  # synthetic, organic, natural
    dosage: Optional[str] = None
    price: Optional[float] = None
    buy_link: Optional[str] = None
    description: Optional[str] = None


# Image
class ImageResponse(BaseModel):
    id: int
    filename: str
    created_at: datetime

    class Config:
        from_attributes = True


# Prediction - FIX: disease field should accept dict, not DiseaseResponse
class PredictionResponse(BaseModel):
    """Prediction result"""

    id: int
    disease_name: str
    is_healthy: bool
    confidence: float  # 0-1
    severity: str  # low, medium, high, critical
    image: ImageResponse
    disease: Optional[dict] = None  # Changed from DiseaseResponse to dict
    medicines: Optional[List[MedicineInfo]] = None
    created_at: datetime

    class Config:
        from_attributes = True
