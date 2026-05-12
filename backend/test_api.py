"""
Test the plant disease prediction endpoint
"""

import requests
import json
from pathlib import Path
import base64

# Create a simple test image (red leaf - simulating disease)
def create_test_image():
    """Create a simple test image"""
    try:
        from PIL import Image
        import numpy as np
        
        # Create a simple image - mostly green with some brown spots (disease simulation)
        img_array = np.zeros((224, 224, 3), dtype=np.uint8)
        
        # Green background (healthy leaf)
        img_array[:, :, 1] = 150  # Green channel
        img_array[:, :, 0] = 100  # Red channel
        img_array[:, :, 2] = 80   # Blue channel
        
        # Add brown spots (disease simulation)
        img_array[50:100, 50:100, 0] = 139  # More red
        img_array[50:100, 50:100, 1] = 69   # Less green
        img_array[50:100, 50:100, 2] = 19   # Less blue
        
        # Save as test image
        img = Image.fromarray(img_array)
        test_image_path = Path("test_leaf.jpg")
        img.save(test_image_path)
        print(f"✅ Test image created: {test_image_path}")
        return test_image_path
    except Exception as e:
        print(f"❌ Error creating test image: {e}")
        return None

def test_predict():
    """Test the prediction endpoint"""
    
    print("🧪 Testing Plant Disease Prediction API")
    print("=" * 60)
    
    # Create test image
    test_image_path = create_test_image()
    
    if not test_image_path or not test_image_path.exists():
        print("❌ Could not create test image")
        return
    
    # Get JWT token first
    print("\n1️⃣ Getting authentication token...")
    signup_data = {
        "name": "Test User",
        "email": f"test_{int(__import__('time').time())}@example.com",
        "password": "TestPassword123"
    }
    
    try:
        signup_response = requests.post(
            "http://localhost:8000/api/auth/signup",
            json=signup_data
        )
        
        if signup_response.status_code not in [200, 201]:
            print(f"❌ Signup failed: {signup_response.status_code}")
            print(f"Response: {signup_response.text}")
            return
        
        auth_data = signup_response.json()
        token = auth_data.get("access_token")
        print(f"✅ Token obtained: {token[:20]}...")
        
    except Exception as e:
        print(f"❌ Error getting token: {e}")
        return
    
    # Test prediction endpoint
    print("\n2️⃣ Uploading image and predicting disease...")
    
    try:
        with open(test_image_path, 'rb') as f:
            files = {'file': f}
            headers = {'Authorization': f'Bearer {token}'}
            
            response = requests.post(
                "http://localhost:8000/api/predict",
                files=files,
                headers=headers
            )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Prediction successful!")
            print(f"\n📋 Prediction Results:")
            print(f"  Disease: {result.get('diseaseName', 'N/A')}")
            print(f"  Confidence: {result.get('confidence', 0):.1%}")
            print(f"  Severity: {result.get('severity', 'N/A')}")
            print(f"  Healthy: {result.get('isHealthy', False)}")
            
            # Show treatment if available
            if result.get('treatmentTips'):
                print(f"\n💊 Treatment Tips:")
                for tip in result.get('treatmentTips', [])[:3]:
                    print(f"  • {tip}")
            
            print(f"\n✅ API is working correctly!")
        else:
            print(f"❌ Prediction failed: {response.status_code}")
            print(f"Response: {response.text}")
    
    except Exception as e:
        print(f"❌ Error during prediction: {e}")
    
    # Cleanup
    test_image_path.unlink(missing_ok=True)

if __name__ == "__main__":
    test_predict()
