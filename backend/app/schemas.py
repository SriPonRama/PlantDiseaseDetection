"""Pydantic schemas for request/response validation"""

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List


# User schemas
class UserBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=255)


class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[EmailStr] = None


class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Auth schemas
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Image schemas
class ImageResponse(BaseModel):
    id: int
    filename: str
    created_at: datetime

    class Config:
        from_attributes = True


# Disease schemas
class DiseaseBase(BaseModel):
    name: str
    description: Optional[str] = None
    symptoms: Optional[str] = None
    treatment: Optional[str] = None
    prevention: Optional[str] = None
    severity_level: Optional[str] = "medium"


class DiseaseCreate(DiseaseBase):
    pass


class DiseaseResponse(DiseaseBase):
    id: int

    class Config:
        from_attributes = True


# Prediction schemas
class MedicineInfo(BaseModel):
    """Medicine or treatment recommendation"""

    name: str
    type: str  # synthetic, organic, natural
    dosage: Optional[str] = None
    price: Optional[float] = None
    buy_link: Optional[str] = None
    description: Optional[str] = None


class PredictionResponse(BaseModel):
    """Prediction result"""

    id: int
    disease_name: str
    is_healthy: bool
    confidence: float  # 0-1
    severity: str  # low, medium, high, critical
    image: ImageResponse
    disease: Optional[dict] = None
    medicines: Optional[List[MedicineInfo]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionHistoryResponse(BaseModel):
    """History item in list"""

    id: int
    disease_name: str
    confidence: float
    severity: str
    created_at: datetime

    class Config:
        from_attributes = True


# Prediction upload schema
class PredictRequest(BaseModel):
    location: Optional[str] = Field(None, description="User location for localized tips")
    latitude: Optional[float] = None
    longitude: Optional[float] = None


# Chatbot schemas
class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str
    suggestions: Optional[List[str]] = None


# Profile schemas
class ProfileResponse(BaseModel):
    """User profile with stats"""

    user: UserResponse
    total_predictions: int
    healthy_plants: int
    diseased_plants: int
    recent_predictions: List[PredictionHistoryResponse]


# Admin schemas
class AdminStatsResponse(BaseModel):
    """Admin statistics"""

    total_users: int
    total_predictions: int
    total_images: int
    unique_diseases_detected: int
    average_disease_confidence: float
    predictions_by_date: dict


# Report-related schemas
class ReportRequest(BaseModel):
    prediction_id: int


class ReportResponse(BaseModel):
    """PDF report summary"""

    filename: str
    download_url: str


# Commerce / Medicine schemas
class MedicineProductResponse(BaseModel):
    id: int
    disease_id: Optional[int]
    disease_name: Optional[str]
    name: str
    price: float
    image_url: Optional[str] = None
    rating: Optional[float] = None
    buy_link: Optional[str] = None
    stock: Optional[int] = None
    description: Optional[str] = None

    class Config:
        from_attributes = True


class PurchaseRequest(BaseModel):
    product_id: int
    quantity: int = 1
    payment_method: str
    upi_id: Optional[str] = None
    mobile: Optional[str] = None


class PurchaseResponse(BaseModel):
    status: str
    transaction_id: str
    amount: float
    date: str
    time: str

    class Config:
        from_attributes = True


class PurchaseHistoryItem(BaseModel):
    id: int
    product: MedicineProductResponse
    price: float
    quantity: int
    transaction_id: str
    payment_method: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
