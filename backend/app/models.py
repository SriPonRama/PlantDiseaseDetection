"""SQLAlchemy database models"""

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class User(Base):
    """User model"""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    images = relationship("Image", back_populates="user", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")


class Image(Base):
    """Uploaded image model"""

    __tablename__ = "images"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    path = Column(String(512), nullable=False)
    file_size = Column(Integer)  # in bytes
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="images")
    predictions = relationship("Prediction", back_populates="image", cascade="all, delete-orphan")


class Disease(Base):
    """Disease information model"""

    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True, nullable=False)
    description = Column(Text)
    symptoms = Column(Text)  # JSON or comma-separated
    treatment = Column(Text)
    prevention = Column(Text)
    severity_level = Column(String(50))  # low, medium, high, critical

    # Relationships
    predictions = relationship("Prediction", back_populates="disease")


class Prediction(Base):
    """Model prediction result"""

    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    image_id = Column(Integer, ForeignKey("images.id"), nullable=False, index=True)
    disease_id = Column(Integer, ForeignKey("diseases.id"), nullable=True, index=True)
    disease_name = Column(String(255), nullable=False)
    confidence = Column(Float, nullable=False)  # 0-1
    severity = Column(String(50))  # low, medium, high, critical
    is_healthy = Column(Boolean, default=False)
    model_version = Column(String(50), default="1.0.0")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="predictions")
    image = relationship("Image", back_populates="predictions")
    disease = relationship("Disease", back_populates="predictions")


class MedicineProduct(Base):
    """Medicine/product recommendations for diseases"""

    __tablename__ = "medicine_products"

    id = Column(Integer, primary_key=True, index=True)
    disease_id = Column(Integer, ForeignKey("diseases.id"), nullable=True, index=True)
    disease_name = Column(String(255), nullable=True, index=True)
    name = Column(String(255), nullable=False)
    price = Column(Float, nullable=False, default=0.0)
    image_url = Column(String(1024), nullable=True)
    rating = Column(Float, nullable=True, default=0.0)
    buy_link = Column(String(1024), nullable=True)
    stock = Column(Integer, nullable=True, default=0)
    description = Column(Text, nullable=True)

    disease = relationship("Disease")


class Purchase(Base):
    """User purchase records (simulated payments)"""

    __tablename__ = "purchases"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("medicine_products.id"), nullable=False, index=True)
    price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    transaction_id = Column(String(128), nullable=False, index=True)
    payment_method = Column(String(50), nullable=False)
    status = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User")
    product = relationship("MedicineProduct")
