"""User profile routes"""

from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import User, Prediction
from app.schemas import UserResponse, UserUpdate, ProfileResponse, PredictionHistoryResponse
from app.utils.security import decode_token

router = APIRouter(prefix="/api", tags=["profile"])


def get_current_user_id(authorization: str = Header(...)) -> int:
    """Extract user ID from JWT token from Authorization header"""
    if not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header",
        )

    token = authorization.split(" ", 1)[1].strip()
    payload = decode_token(token)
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


@router.get("/profile", response_model=ProfileResponse)
async def get_profile(
    authorization: str = Header(...),
    db: Session = Depends(get_db),
):
    """Get current user's profile with statistics"""
    user_id = get_current_user_id(authorization)

    # Get user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Get statistics
    total_predictions = db.query(func.count(Prediction.id)).filter(Prediction.user_id == user_id).scalar()
    healthy_plants = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.user_id == user_id, Prediction.is_healthy == True)
        .scalar()
    )
    diseased_plants = total_predictions - healthy_plants

    # Get recent predictions
    recent_predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == user_id)
        .order_by(Prediction.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "user": UserResponse.from_orm(user),
        "total_predictions": total_predictions or 0,
        "healthy_plants": healthy_plants or 0,
        "diseased_plants": diseased_plants or 0,
        "recent_predictions": [
            {
                "id": p.id,
                "disease_name": p.disease_name,
                "confidence": p.confidence,
                "severity": p.severity,
                "created_at": p.created_at,
            }
            for p in recent_predictions
        ],
    }


@router.put("/profile", response_model=UserResponse)
async def update_profile(
    user_data: UserUpdate,
    authorization: str = Header(...),
    db: Session = Depends(get_db),
):
    """Update user profile information"""
    user_id = get_current_user_id(authorization)

    # Get user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Update fields
    if user_data.name:
        user.name = user_data.name
    if user_data.email:
        # Check if email is already taken
        existing = db.query(User).filter(User.email == user_data.email, User.id != user_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use",
            )
        user.email = user_data.email

    db.commit()
    db.refresh(user)

    return UserResponse.from_orm(user)
