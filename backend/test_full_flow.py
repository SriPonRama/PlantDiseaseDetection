#!/usr/bin/env python3
"""Test full flow: signup -> login -> get medicines -> make purchase"""
import requests
import json
import sys

BASE_URL = "http://localhost:8000/api"

def test_medicines():
    """Test GET /medicines"""
    print("\n[1] Testing GET /medicines...")
    try:
        res = requests.get(f"{BASE_URL}/medicines", timeout=5)
        print(f"  Status: {res.status_code}")
        if res.status_code == 200:
            data = res.json()
            print(f"  ✅ Found {len(data)} products")
            if data:
                print(f"  Sample: {data[0]['name']} - ₹{data[0]['price']}")
            return data
        else:
            print(f"  ❌ Error: {res.text}")
            return None
    except Exception as e:
        print(f"  ❌ Exception: {e}")
        return None

def test_signup():
    """Test POST /auth/signup"""
    print("\n[2] Testing POST /auth/signup...")
    payload = {
        "name": "Test User",
        "email": f"test{int(__import__('time').time())}@example.com",
        "password": "password123"
    }
    try:
        res = requests.post(f"{BASE_URL}/auth/signup", json=payload, timeout=5)
        print(f"  Status: {res.status_code}")
        if res.status_code == 200 or res.status_code == 201:
            data = res.json()
            print(f"  ✅ Signup success")
            return data.get('access_token')
        else:
            print(f"  ❌ Error: {res.text}")
            return None
    except Exception as e:
        print(f"  ❌ Exception: {e}")
        return None

def test_purchase(token, product_id=1):
    """Test POST /purchase"""
    print(f"\n[3] Testing POST /purchase (product_id={product_id})...")
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "product_id": product_id,
        "quantity": 1,
        "payment_method": "upi",
        "upi_id": "test@upi"
    }
    try:
        res = requests.post(f"{BASE_URL}/purchase", json=payload, headers=headers, timeout=5)
        print(f"  Status: {res.status_code}")
        if res.status_code == 200:
            data = res.json()
            print(f"  ✅ Purchase success")
            print(f"     Transaction: {data.get('transaction_id')}")
            print(f"     Amount: ₹{data.get('amount')}")
            return data
        else:
            print(f"  ❌ Error: {res.status_code}")
            print(f"     {res.text}")
            return None
    except Exception as e:
        print(f"  ❌ Exception: {e}")
        return None

def test_purchases(token):
    """Test GET /purchases"""
    print(f"\n[4] Testing GET /purchases...")
    headers = {"Authorization": f"Bearer {token}"}
    try:
        res = requests.get(f"{BASE_URL}/purchases", headers=headers, timeout=5)
        print(f"  Status: {res.status_code}")
        if res.status_code == 200:
            data = res.json()
            print(f"  ✅ Found {len(data)} purchase(s)")
            return data
        else:
            print(f"  ❌ Error: {res.status_code}")
            print(f"     {res.text}")
            return None
    except Exception as e:
        print(f"  ❌ Exception: {e}")
        return None

if __name__ == "__main__":
    print("=" * 60)
    print("Plant Disease System - Commerce API Test")
    print("=" * 60)
    
    # Test 1: Get medicines (no auth needed)
    medicines = test_medicines()
    if not medicines:
        print("\n❌ Cannot proceed without medicines")
        sys.exit(1)
    
    product_id = medicines[0]['id'] if medicines else 1
    
    # Test 2: Sign up
    token = test_signup()
    if not token:
        print("\n❌ Cannot proceed without token")
        sys.exit(1)
    
    # Test 3: Make purchase
    purchase = test_purchase(token, product_id)
    
    # Test 4: Get purchase history
    history = test_purchases(token)
    
    print("\n" + "=" * 60)
    if purchase and history:
        print("✅ All tests passed!")
    else:
        print("❌ Some tests failed")
    print("=" * 60)
