from app.database import SessionLocal
from app.models import User, MedicineProduct
from app.utils.security import create_access_token, hash_password
import requests
import json

# create user if not exists
DB = SessionLocal()
user = DB.query(User).filter(User.email=='test@example.com').first()
if not user:
    user = User(name='Test User', email='test@example.com', password=hash_password('password123'))
    DB.add(user)
    DB.commit()
    DB.refresh(user)

print('user id', user.id)

# create token
token = create_access_token({'sub': str(user.id)})
print('token', token[:20], '...')

# pick a product
prod = DB.query(MedicineProduct).first()
print('product', prod.id, prod.name)

# call purchase endpoint
url = 'http://localhost:8000/api/purchase'
headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
payload = {'product_id': prod.id, 'quantity': 1, 'payment_method': 'upi', 'upi_id': 'test@upi'}
res = requests.post(url, headers=headers, data=json.dumps(payload))
print('status', res.status_code, res.text)
