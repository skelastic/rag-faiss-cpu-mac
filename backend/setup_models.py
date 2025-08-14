#!/usr/bin/env python3
"""
Script to download and setup GPT4All model for the Q&A application
"""

import os
import requests
from pathlib import Path
from tqdm import tqdm

def download_file(url, filepath):
    """Download a file with progress bar"""
    response = requests.get(url, stream=True)
    total_size = int(response.headers.get('content-length', 0))
    
    with open(filepath, 'wb') as file, tqdm(
        desc=filepath.name,
        total=total_size,
        unit='B',
        unit_scale=True,
        unit_divisor=1024,
    ) as pbar:
        for chunk in response.iter_content(chunk_size=8192):
            size = file.write(chunk)
            pbar.update(size)

def setup_models():
    """Download and setup required models"""
    
    # Create models directory
    models_dir = Path("/tmp/models")
    models_dir.mkdir(exist_ok=True)
    
    # GPT4All model details
    model_name = "gpt4all-falcon-newbpe-q4_0.gguf"
    model_path = models_dir / model_name
    model_url = f"https://gpt4all.io/models/{model_name}"
    
    print("🤖 Setting up GPT4All model...")
    print(f"Model: {model_name}")
    print(f"Download path: {model_path}")
    
    if model_path.exists():
        print("✅ Model already exists, skipping download")
        return
    
    print(f"📥 Downloading model from: {model_url}")
    print("⚠️  This may take a while (model is ~4GB)...")
    
    try:
        download_file(model_url, model_path)
        print("✅ Model downloaded successfully!")
        print(f"Model saved to: {model_path}")
        
        # Verify file exists and has reasonable size
        if model_path.exists() and model_path.stat().st_size > 1000000:  # > 1MB
            print("✅ Model verification passed")
        else:
            print("❌ Model verification failed - file may be corrupted")
            
    except Exception as e:
        print(f"❌ Error downloading model: {e}")
        print("Please check your internet connection and try again")
        
        # Clean up partial download
        if model_path.exists():
            model_path.unlink()

def main():
    print("🚀 Q&A Application Model Setup")
    print("=" * 40)
    
    # Check if we have internet connection
    try:
        requests.get("https://google.com", timeout=5)
        print("✅ Internet connection verified")
    except:
        print("❌ No internet connection - cannot download models")
        return
    
    setup_models()
    
    print("\n🎉 Setup complete!")
    print("You can now run the backend server with:")
    print("uvicorn main:app --reload --port 8000")

if __name__ == "__main__":
    main()
