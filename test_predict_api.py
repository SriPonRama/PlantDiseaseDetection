#!/usr/bin/env python3
"""Test predict endpoint with authentication"""
import requests
import sys

BASE_URL = "http://localhost:8000/api"
IMAGE_PATH = "C:\\Users\\dhuvarakesan\\OneDrive\\Desktop\\Sri Pon Rama\\projects\\fsd project(plant)\\test_leaf.jpg"

# First signup to get a token
print("[1] Signing up...")
import time
email = f"test_{int(time.time())}@example.com"
payload = {"name": "Test User", "email": email, "password": "password123"}
res = requests.post(f"{BASE_URL}/auth/signup", json=payload, timeout=5)
if res.status_code not in [200, 201]:
    print(f"❌ Signup failed: {res.status_code} {res.text}")
    sys.exit(1)

token = res.json().get("access_token")
print(f"✅ Got token: {token[:30]}...")

# Now test predict endpoint with file upload
print("[2] Testing predict endpoint...")
headers = {"Authorization": f"Bearer {token}"}
files = {"file": open(IMAGE_PATH, "rb")}
try:
    res = requests.post(f"{BASE_URL}/predict", files=files, headers=headers, timeout=15)
    print(f"Status: {res.status_code}")
    if res.status_code == 200:
        data = res.json()
        print(f"✅ Predict success!")
        print(f"   Disease: {data.get('disease_name')}")
        print(f"   Is Healthy: {data.get('is_healthy')}")
        print(f"   Confidence: {data.get('confidence')}")
        print(f"   Medicines: {len(data.get('medicines', []))} items")
    else:
        print(f"❌ Predict failed")
        print(f"Response: {res.text[:500]}")
finally:
    files["file"].close()
