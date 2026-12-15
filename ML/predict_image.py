import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import os


# ============================================================
# BANANA IMAGE PREDICTION
# EfficientNet-B0
# ============================================================


# ============================================================
# PATHS
# ============================================================

BASE_DIR = r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001"

MODEL_PATH = os.path.join(
    BASE_DIR,
    "banana_model.pth"
)

# ------------------------------------------------------------
# IMPORTANT:
# Yahan apni NEW banana image ka exact path do
# ------------------------------------------------------------

IMAGE_PATH = r"C:\Users\Dell\Downloads\images.jpg"


# ============================================================
# DEVICE
# ============================================================

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


print("=" * 60)
print("BANANA IMAGE PREDICTION")
print("=" * 60)

print("\nDevice:", device)


# ============================================================
# CHECK MODEL
# ============================================================

if not os.path.exists(MODEL_PATH):

    print("\nERROR: Model file not found!")
    print(MODEL_PATH)
    exit()


# ============================================================
# LOAD CHECKPOINT
# ============================================================

print("\nLoading trained model...")

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device
)


# ============================================================
# LOAD CLASS NAMES FROM CHECKPOINT
# ============================================================

class_names = checkpoint["class_names"]

print("\nClasses:")

for i, name in enumerate(class_names):

    print(f"{i}: {name}")


# ============================================================
# CREATE EFFICIENTNET-B0
# ============================================================

model = models.efficientnet_b0(
    weights=None
)


# Number of output classes
num_classes = len(class_names)


# Replace final classifier
model.classifier[1] = nn.Linear(
    model.classifier[1].in_features,
    num_classes
)


# ============================================================
# LOAD TRAINED WEIGHTS
# ============================================================

model.load_state_dict(
    checkpoint["model_state_dict"]
)

model = model.to(device)

model.eval()


print("\nModel loaded successfully.")


# ============================================================
# IMAGE PREPROCESSING
# ============================================================

transform = transforms.Compose([

    transforms.Resize(
        (224, 224)
    ),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[
            0.485,
            0.456,
            0.406
        ],

        std=[
            0.229,
            0.224,
            0.225
        ]
    )
])


# ============================================================
# CHECK IMAGE
# ============================================================

if not os.path.exists(IMAGE_PATH):

    print("\nERROR: Image not found!")

    print("\nExpected image:")
    print(IMAGE_PATH)

    print("\nPlease change IMAGE_PATH in predict_image.py")

    exit()


# ============================================================
# LOAD IMAGE
# ============================================================

try:

    image = Image.open(
        IMAGE_PATH
    ).convert("RGB")

except Exception as e:

    print("\nERROR: Could not open image.")

    print(e)

    exit()


print("\nImage loaded successfully.")

print(
    "Original image size:",
    image.size
)


# ============================================================
# PREPROCESS IMAGE
# ============================================================

input_tensor = transform(
    image
)


# Add batch dimension
input_tensor = input_tensor.unsqueeze(
    0
)


# Move to CPU/GPU
input_tensor = input_tensor.to(
    device
)


# ============================================================
# MODEL PREDICTION
# ============================================================

print("\nRunning prediction...")


with torch.no_grad():

    outputs = model(
        input_tensor
    )

    probabilities = torch.softmax(
        outputs,
        dim=1
    )

    confidence, predicted_class = torch.max(
        probabilities,
        dim=1
    )


# Convert tensors to normal values

predicted_class = predicted_class.item()

confidence = confidence.item()


# ============================================================
# FINAL RESULT
# ============================================================

print("\n")
print("=" * 60)
print("PREDICTION RESULT")
print("=" * 60)


print(
    "\nPrediction :",
    class_names[predicted_class]
)


print(
    "Confidence :",
    f"{confidence * 100:.2f}%"
)


# ============================================================
# ALL CLASS PROBABILITIES
# ============================================================

print("\nClass probabilities:")
print("-" * 40)


for i, name in enumerate(class_names):

    probability = probabilities[
        0
    ][i].item()

    print(
        f"{name:<12}: {probability * 100:.2f}%"
    )


# ============================================================
# CHECKPOINT INFORMATION
# ============================================================

print("\n")
print("=" * 60)
print("MODEL INFORMATION")
print("=" * 60)


if "image_size" in checkpoint:

    print(
        "Training image size:",
        checkpoint["image_size"]
    )


print(
    "Model:",
    "EfficientNet-B0"
)


print(
    "Classes:",
    ", ".join(class_names)
)


print("\nPrediction completed.")

print("=" * 60)