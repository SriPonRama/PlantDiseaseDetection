from app.database import SessionLocal
from app.models import MedicineProduct

db = SessionLocal()
count = db.query(MedicineProduct).count()
print('medicine count:', count)
for p in db.query(MedicineProduct).limit(5).all():
    print(p.id, p.name, p.price, p.stock)
