from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Header
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import MedicineProduct, Purchase, User
from app.schemas import MedicineProductResponse, PurchaseRequest, PurchaseResponse, PurchaseHistoryItem
from app.utils.security import decode_token
from uuid import uuid4
from datetime import datetime
from typing import Optional

router = APIRouter(prefix="/api", tags=["commerce"])


def get_current_user_id(
    token: Optional[str] = None,
    authorization: Optional[str] = Header(None),
) -> int:
    resolved = token
    if authorization and authorization.lower().startswith("bearer "):
        resolved = authorization.split(" ", 1)[1].strip()
    if not resolved:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")
    payload = decode_token(resolved)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user_id = payload.get("sub")
    try:
        return int(user_id)
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")


@router.get("/medicines", response_model=list[MedicineProductResponse])
def list_medicines(disease: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(MedicineProduct)
    if disease:
        q = q.filter(MedicineProduct.disease_name == disease)
    products = q.order_by(MedicineProduct.price.asc()).all()
    return products


@router.post("/purchase", response_model=PurchaseResponse)
def create_purchase(payload: PurchaseRequest, db: Session = Depends(get_db), authorization: Optional[str] = Header(None)):
    user_id = get_current_user_id(token=None, authorization=authorization)

    product = db.query(MedicineProduct).filter(MedicineProduct.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if product.stock is not None and product.stock < payload.quantity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")

    # Simulate payment
    txn = f"TXN-{uuid4().hex[:12].upper()}"
    amount = float(product.price) * int(payload.quantity)
    status_str = "success"

    # Basic validation of payment_method
    pm = payload.payment_method.lower()
    if pm not in ("upi", "mobile"):
        status_str = "failed"

    # Create purchase record
    purchase = Purchase(
        user_id=user_id,
        product_id=product.id,
        price=amount,
        quantity=payload.quantity,
        transaction_id=txn,
        payment_method=payload.payment_method,
        status=status_str,
    )
    db.add(purchase)

    # decrement stock
    if product.stock is not None:
        product.stock = max(0, product.stock - payload.quantity)

    db.commit()
    db.refresh(purchase)

    now = datetime.utcnow()
    return {
        "status": status_str,
        "transaction_id": txn,
        "amount": amount,
        "date": now.strftime("%Y-%m-%d"),
        "time": now.strftime("%H:%M:%S UTC"),
    }


@router.get("/purchases", response_model=list[PurchaseHistoryItem])
def get_purchases(token: Optional[str] = None, authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    user_id = get_current_user_id(token=token, authorization=authorization)
    items = db.query(Purchase).filter(Purchase.user_id == user_id).order_by(Purchase.created_at.desc()).all()
    results = []
    for p in items:
        results.append(
            {
                "id": p.id,
                "product": p.product,
                "price": p.price,
                "quantity": p.quantity,
                "transaction_id": p.transaction_id,
                "payment_method": p.payment_method,
                "status": p.status,
                "created_at": p.created_at,
            }
        )
    return results
