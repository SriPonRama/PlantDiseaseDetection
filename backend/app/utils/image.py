"""Image processing utilities"""

import io
import os
from pathlib import Path
from PIL import Image
import cv2
import numpy as np
from app.config import settings


def validate_image_file(file: bytes, filename: str) -> bool:
    """Validate if the uploaded file is a valid image"""
    allowed_extensions = {"jpg", "jpeg", "png", "gif", "bmp"}
    
    # Check file extension
    file_ext = Path(filename).suffix.lower().lstrip(".")
    if file_ext not in allowed_extensions:
        return False
    
    # Try to open as image
    try:
        img = Image.open(io.BytesIO(file))
        img.verify()
        return True
    except Exception:
        return False


def save_uploaded_image(file_content: bytes, filename: str) -> str:
    """Save uploaded image and return the saved path"""
    # Create unique filename
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Add timestamp to filename to make it unique
    from datetime import datetime
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S_")
    unique_filename = timestamp + filename
    
    file_path = upload_dir / unique_filename
    
    # Save file
    with open(file_path, "wb") as f:
        f.write(file_content)
    
    return str(file_path)


def preprocess_image(image_path: str, target_size: tuple = (224, 224)) -> np.ndarray:
    """
    Preprocess image for model inference
    - Resize to target size
    - Normalize pixel values
    """
    # Read image
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")
    
    # Convert BGR to RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Resize
    img = cv2.resize(img, target_size)
    
    # Normalize to [0, 1]
    img = img.astype("float32") / 255.0
    
    # Add batch dimension
    img = np.expand_dims(img, axis=0)
    
    return img


def preprocess_image_from_bytes(
    file_content: bytes, target_size: tuple = (224, 224)
) -> np.ndarray:
    """Preprocess image from bytes"""
    # Convert bytes to numpy array
    nparr = np.frombuffer(file_content, np.uint8)
    
    # Decode image
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image")
    
    # Convert BGR to RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Resize
    img = cv2.resize(img, target_size)
    
    # Normalize
    img = img.astype("float32") / 255.0
    
    # Add batch dimension
    img = np.expand_dims(img, axis=0)
    
    return img


def get_image_dimensions(image_path: str) -> tuple:
    """Get image dimensions (width, height)"""
    img = Image.open(image_path)
    return img.size


def cleanup_image(image_path: str) -> bool:
    """Delete an image file"""
    try:
        os.remove(image_path)
        return True
    except Exception:
        return False
