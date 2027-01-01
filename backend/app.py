from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
import torch
import torch.nn as nn
from torchvision import models, transforms
import io
import gc

# Keep CPU inference predictable on small Render instances.
torch.set_num_threads(1)
try:
    torch.set_num_interop_threads(1)
except RuntimeError:
    pass

MAX_UPLOAD_BYTES = 8 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000

app = FastAPI(
    title="Multi-Sensor E-Nose API",
    description="Banana freshness/ripening image prediction API",
    version="1.0.1"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

device = torch.device("cpu")
print(f"Using device: {device}")

MODEL_PATH = "banana_model.pth"

# Load the checkpoint once, copy weights into the model, then release the
# checkpoint dictionary so it does not remain resident during inference.
checkpoint = torch.load(MODEL_PATH, map_location="cpu")
class_names = checkpoint["class_names"]
image_size = int(checkpoint.get("image_size", 224))

model = models.efficientnet_b0(weights=None)
model.classifier[1] = nn.Linear(
    model.classifier[1].in_features,
    len(class_names)
)
model.load_state_dict(checkpoint["model_state_dict"])
model.eval()

del checkpoint
gc.collect()
print("Model loaded successfully; checkpoint memory released.")

transform = transforms.Compose([
    transforms.Resize((image_size, image_size)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

@app.get("/")
def root():
    return {
        "status": "running",
        "message": "Multi-Sensor E-Nose API is running"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(device)
    }

@app.get("/model-info")
def model_info():
    return {
        "model": "EfficientNet-B0",
        "classes": class_names,
        "image_size": image_size,
        "device": str(device)
    }

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image is too large. Maximum upload size is 8 MB."
        )

    try:
        with Image.open(io.BytesIO(image_bytes)) as source:
            width, height = source.size
            if width * height > MAX_IMAGE_PIXELS:
                raise HTTPException(
                    status_code=413,
                    detail="Image dimensions are too large."
                )
            # Downscale before tensor conversion to cap peak image memory.
            source.thumbnail((512, 512))
            image = source.convert("RGB")

        del image_bytes
        input_tensor = transform(image).unsqueeze(0)
        del image

        with torch.inference_mode():
            outputs = model(input_tensor)
            probabilities = torch.softmax(outputs, dim=1)[0]
            predicted_index = int(torch.argmax(probabilities).item())
            predicted_class = class_names[predicted_index]
            confidence = float(probabilities[predicted_index].item())
            class_probabilities = {
                name: round(float(probabilities[i].item()), 4)
                for i, name in enumerate(class_names)
            }

        del input_tensor, outputs, probabilities
        return {
            "success": True,
            "filename": file.filename,
            "prediction": predicted_class,
            "confidence": round(confidence, 4),
            "confidence_percent": round(confidence * 100, 2),
            "probabilities": class_probabilities
        }

    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Uploaded file is not a readable image.")
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {type(exc).__name__}: {str(exc)}"
        )
    finally:
        await file.close()
        gc.collect()

# Authentication routes
from auth import router as auth_router
app.include_router(auth_router)
