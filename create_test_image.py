#!/usr/bin/env python3
from PIL import Image
import os

# Create a simple green test image (simulating a leaf)
img = Image.new('RGB', (256, 256), color='green')
test_path = r'C:\Users\dhuvarakesan\OneDrive\Desktop\Sri Pon Rama\projects\fsd project(plant)\test_leaf.jpg'
img.save(test_path)
print(f"✅ Test image created: {test_path}")
