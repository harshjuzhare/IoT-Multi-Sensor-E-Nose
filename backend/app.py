from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import torch
import torch.nn as nn
from torchvision import models, transforms
import io


# --------------------------------------------------
# 1. APP SETUP
# --------------------------------------------------

app = FastAPI(
    title="Multi-Sensor E-Nose API",
    description="Banana freshness/ripening image prediction API",
    version="1.0.0"
)

# Frontend connection ke liye
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 2. DEVICE
# --------------------------------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print(f"Using device: {device}")


# --------------------------------------------------
# 3. LOAD MODEL
# --------------------------------------------------

MODEL_PATH = "banana_model.pth"

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device
)

class_names = checkpoint["class_names"]

print("Classes:", class_names)


# --------------------------------------------------
# 4. CREATE EFFICIENTNET-B0
# --------------------------------------------------

model = models.efficientnet_b0(weights=None)

num_classes = len(class_names)

model.classifier[1] = nn.Linear(
    model.classifier[1].in_features,
    num_classes
)

model.load_state_dict(
    checkpoint["model_state_dict"]
)

model = model.to(device)
model.eval()

print("Model loaded successfully.")


# --------------------------------------------------
# 5. IMAGE PREPROCESSING
# --------------------------------------------------

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# --------------------------------------------------
# 6. ROOT ENDPOINT
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "status": "running",
        "message": "Multi-Sensor E-Nose API is running"
    }


# --------------------------------------------------
# 7. MODEL INFORMATION
# --------------------------------------------------

@app.get("/model-info")
def model_info():
    return {
        "model": "EfficientNet-B0",
        "classes": class_names,
        "image_size": checkpoint.get("image_size", 224),
        "device": str(device)
    }


# --------------------------------------------------
# 8. IMAGE PREDICTION API
# --------------------------------------------------

@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    # Check file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    try:
        # Read uploaded image
        image_bytes = await file.read()

        image = Image.open(
            io.BytesIO(image_bytes)
        ).convert("RGB")

        # Preprocess
        input_tensor = transform(image)

        # Add batch dimension
        input_tensor = input_tensor.unsqueeze(0)

        input_tensor = input_tensor.to(device)

        # Prediction
        with torch.no_grad():

            outputs = model(input_tensor)

            probabilities = torch.softmax(
                outputs,
                dim=1
            )[0]

            predicted_index = torch.argmax(
                probabilities
            ).item()

            predicted_class = class_names[
                predicted_index
            ]

            confidence = probabilities[
                predicted_index
            ].item()

        # Probability of each class
        class_probabilities = {}

        for i, class_name in enumerate(class_names):

            class_probabilities[class_name] = round(
                probabilities[i].item(),
                4
            )

        return {
            "success": True,
            "filename": file.filename,
            "prediction": predicted_class,
            "confidence": round(confidence, 4),
            "confidence_percent": round(
                confidence * 100,
                2
            ),
            "probabilities": class_probabilities
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )

# Authentication routes
from auth import router as auth_router
app.include_router(auth_router)
