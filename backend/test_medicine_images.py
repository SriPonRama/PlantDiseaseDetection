"""Test medicine image URLs"""

from app.database import SessionLocal
from app.models import MedicineProduct

db = SessionLocal()

print("\n=== MEDICINE PRODUCTS IN DATABASE ===\n")

# Check healthy medicines
healthy_meds = db.query(MedicineProduct).filter(MedicineProduct.disease_name == 'healthy').all()
print(f"Healthy medicines: {len(healthy_meds)}")
for m in healthy_meds:
    print(f"  - {m.name}: {m.image_url}")

# Check tomato medicines
tomato_meds = db.query(MedicineProduct).filter(MedicineProduct.disease_name.like('Tomato%')).all()
print(f"\nTomato disease medicines: {len(tomato_meds)}")
for m in tomato_meds:
    print(f"  - {m.disease_name}: {m.name}")
    print(f"    Image: {m.image_url}")

db.close()
