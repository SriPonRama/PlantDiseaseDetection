#!/usr/bin/env python3
"""Debug signup payload mismatch"""
import requests
import json

base_url = "http://127.0.0.1:8000/api"

# Test 1: Send exact payload frontend sends (name, email, password only)
print("\n[TEST 1] Frontend payload (name, email, password)")
payload1 = {
    "name": "Debug User",
    "email": f"debug_{int(__import__('time').time())}@test.com",
    "password": "testpass123"
}
print(f"Payload: {json.dumps(payload1, indent=2)}")
r1 = requests.post(f"{base_url}/auth/signup", json=payload1)
print(f"Status: {r1.status_code}")
print(f"Response: {r1.text[:200]}\n")

# Test 2: Send with confirmPassword (in case frontend is sending it)
print("[TEST 2] With confirmPassword (if frontend sends it)")
payload2 = {
    "name": "Debug User 2",
    "email": f"debug2_{int(__import__('time').time())}@test.com",
    "password": "testpass123",
    "confirmPassword": "testpass123"
}
print(f"Payload: {json.dumps(payload2, indent=2)}")
r2 = requests.post(f"{base_url}/auth/signup", json=payload2)
print(f"Status: {r2.status_code}")
print(f"Response: {r2.text[:200]}\n")

# Test 3: Send with empty/invalid fields
print("[TEST 3] Invalid email format")
payload3 = {
    "name": "Test",
    "email": "not-an-email",
    "password": "testpass123"
}
print(f"Payload: {json.dumps(payload3, indent=2)}")
r3 = requests.post(f"{base_url}/auth/signup", json=payload3)
print(f"Status: {r3.status_code}")
print(f"Response: {r3.text[:300]}\n")

# Test 4: Send with short password
print("[TEST 4] Password too short (<6 chars)")
payload4 = {
    "name": "Test",
    "email": f"debug4_{int(__import__('time').time())}@test.com",
    "password": "short"
}
print(f"Payload: {json.dumps(payload4, indent=2)}")
r4 = requests.post(f"{base_url}/auth/signup", json=payload4)
print(f"Status: {r4.status_code}")
print(f"Response: {r4.text[:300]}\n")
