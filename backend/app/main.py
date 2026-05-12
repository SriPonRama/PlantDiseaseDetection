"""FastAPI application factory and setup"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from app.config import settings
from app.database import Base, engine
from app.routes import auth, health, predictions, profile, chat
from app.routes import commerce
import json
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import MedicineProduct

# Create tables
Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(
    title=settings.api_title,
    description=settings.api_description,
    version=settings.api_version,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url="/api/redoc",
)

# Configure CORS - must be added FIRST before other middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    # Allow localhost/127 dev servers on any port (e.g., 5173, 5174, 4173)
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
)

# Include routes
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(predictions.router)
app.include_router(profile.router)
app.include_router(chat.router)
app.include_router(commerce.router)

# Serve frontend static files (if built)
frontend_dist_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dist")
if os.path.exists(frontend_dist_path):
    app.mount("/", StaticFiles(directory=frontend_dist_path, html=True), name="frontend")

# Root endpoint
@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "message": "Plant Disease Detection System API",
        "version": settings.api_version,
        "docs": "/api/docs",
        "health": "/health",
    }


@app.on_event("startup")
def seed_medicine_products():
    """Seed medicine products from JSON and refresh existing rows"""
    try:
        db: Session = next(get_db())
        data_path = os.path.join(os.path.dirname(__file__), "data", "medicine_products.json")
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as fh:
                items = json.load(fh)

            for it in items:
                existing = (
                    db.query(MedicineProduct)
                    .filter(MedicineProduct.disease_name == it.get("disease_name"), MedicineProduct.name == it.get("name"))
                    .first()
                )

                if existing:
                    existing.price = float(it.get("price", 0.0))
                    existing.image_url = it.get("image_url")
                    existing.rating = float(it.get("rating", 0.0))
                    existing.buy_link = it.get("buy_link")
                    existing.stock = int(it.get("stock", 0))
                    existing.description = it.get("description")
                else:
                    db.add(
                        MedicineProduct(
                            disease_name=it.get("disease_name"),
                            name=it.get("name"),
                            price=float(it.get("price", 0.0)),
                            image_url=it.get("image_url"),
                            rating=float(it.get("rating", 0.0)),
                            buy_link=it.get("buy_link"),
                            stock=int(it.get("stock", 0)),
                            description=it.get("description"),
                        )
                    )

            db.commit()
    except Exception:
        pass


# Error handlers can be added here
@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return {"detail": str(exc)}
