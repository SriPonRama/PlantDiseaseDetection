#!/usr/bin/env python
"""Test real Hugging Face model load"""
import sys

print("Starting model load test...", flush=True)

try:
    from app.services.model import get_model_service
    import numpy as np
    
    print("Importing model service...", flush=True)
    service = get_model_service()
    print(f"Model status: backend={service.backend}, loaded={service.is_loaded}", flush=True)
    
    img = np.zeros((1, 224, 224, 3), dtype='float32')
    img[:, :, :, 1] = 0.8
    print("Running prediction...", flush=True)
    result = service.predict(img)
    print(f"✅ SUCCESS: {result}", flush=True)
    sys.exit(0)
except Exception as e:
    print(f"❌ ERROR: {e}", flush=True)
    import traceback
    traceback.print_exc()
    sys.exit(1)
