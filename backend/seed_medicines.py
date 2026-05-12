"""Seed medicine products from JSON file"""

import json
from app.database import SessionLocal
from app.models import MedicineProduct

def seed_medicines():
    db = SessionLocal()
    try:
        # Clear existing medicines
        db.query(MedicineProduct).delete()
        
        # Load from JSON
        with open('app/data/medicine_products.json', 'r') as f:
            medicines = json.load(f)
        
        # Add to database
        for med in medicines:
            db_med = MedicineProduct(
                disease_name=med['disease_name'],
                name=med['name'],
                price=med['price'],
                image_url=med['image_url'],
                rating=med.get('rating', 4.0),
                buy_link=med['buy_link'],
                stock=med.get('stock', 100),
                description=med.get('description', ''),
            )
            db.add(db_med)
        
        db.commit()
        print(f"Seeded {len(medicines)} medicine products")
    except Exception as e:
        print(f"Error seeding medicines: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_medicines()
