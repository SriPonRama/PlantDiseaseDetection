"""
Download a real pre-trained PlantVillage plant disease model (Keras .h5)
and save it to the model/ directory for the backend to use.
"""

import os
import urllib.request
from pathlib import Path

MODEL_DIR = Path(__file__).parent / "model"
MODEL_DIR.mkdir(exist_ok=True)
MODEL_PATH = MODEL_DIR / "plant_disease_model.h5"

# Public PlantVillage MobileNetV2 model hosted on GitHub releases
# Source: https://github.com/imskr/Plant_Disease_Detection
MODEL_URL = (
    "https://github.com/imskr/Plant_Disease_Detection/releases/download/v1.0/plant_disease_model.h5"
)


def download_with_progress(url: str, dest: Path):
    print(f"Downloading from:\n  {url}")
    print(f"Saving to:\n  {dest}\n")

    def reporthook(count, block_size, total_size):
        if total_size > 0:
            pct = min(100, count * block_size * 100 // total_size)
            print(f"\r  Progress: {pct}%", end="", flush=True)

    urllib.request.urlretrieve(url, dest, reporthook)
    print("\n")


def verify_model(path: Path) -> bool:
    """Quick sanity check that the file is a valid HDF5/Keras model."""
    try:
        with open(path, "rb") as f:
            magic = f.read(4)
        # HDF5 magic bytes
        return magic == b"\x89HDF"
    except Exception:
        return False


if __name__ == "__main__":
    if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 1_000_000:
        print(f"✅ Model already exists at {MODEL_PATH} ({MODEL_PATH.stat().st_size // 1024 // 1024} MB)")
    else:
        try:
            download_with_progress(MODEL_URL, MODEL_PATH)
            if verify_model(MODEL_PATH):
                size_mb = MODEL_PATH.stat().st_size // 1024 // 1024
                print(f"✅ Model downloaded successfully ({size_mb} MB)")
                print(f"   Location: {MODEL_PATH}")
            else:
                print("❌ Downloaded file does not appear to be a valid Keras model.")
                print("   Please download manually and place at:", MODEL_PATH)
                MODEL_PATH.unlink(missing_ok=True)
        except Exception as e:
            print(f"❌ Download failed: {e}")
            print("\nManual download instructions:")
            print(f"  1. Open: {MODEL_URL}")
            print(f"  2. Save the file as: {MODEL_PATH}")
