#!/usr/bin/env python3
"""Test signup endpoint with different payloads"""
import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_signup(name, email, password, test_name):
    """Test a signup request"""
    payload = {
        "name": name,
        "email": email,
        "password": password
    }
    try:
        resp = requests.post(
            f"{BASE_URL}/api/auth/signup",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        print(f"\n{test_name}:")
        print(f"  Payload: {json.dumps(payload)}")
        print(f"  Status: {resp.status_code}")
        print(f"  Response: {resp.text}")
        return resp.status_code
    except Exception as e:
        print(f"\n{test_name}: ERROR - {e}")
        return None

if __name__ == "__main__":
    print("Testing signup endpoint...")
    
    # Test 1: Valid unique email
    test_signup("Alice", "alice@test.com", "pass123", "Test 1: Valid unique email")
    time.sleep(0.5)
    
    # Test 2: Duplicate email (should be 400 with "Email already registered")
    test_signup("Bob", "alice@test.com", "pass456", "Test 2: Duplicate email")
    time.sleep(0.5)
    
    # Test 3: Invalid email format
    test_signup("Charlie", "not-an-email", "pass789", "Test 3: Invalid email format")
    time.sleep(0.5)
    
    # Test 4: Short password
    test_signup("David", "david@test.com", "short", "Test 4: Password < 6 chars")
    time.sleep(0.5)
    
    # Test 5: Valid unique email with long password
    test_signup("Eve", "eve@test.com", "validpassword123", "Test 5: Valid unique email (long password)")
