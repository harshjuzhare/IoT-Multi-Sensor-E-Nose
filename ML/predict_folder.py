import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import os
import csv


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001"

MODEL_PATH = os.path.join(
    BASE_DIR,
    "banana_model.pth"
)

TEST_FOLDER = r"C:\Users\Dell\Downloads\KNOWN_TEST"

OUTPUT_CSV = os.path.join(
    TEST_FOLDER,
    "prediction_results.csv"
)


# ============================================================
# DEVICE
# ============================================================

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


print("=" * 70)
print("BANANA FOLDER PREDICTION")
print("=" * 70)

print("\nDevice:", device)


# ============================================================
# CHECK FILES
# ============================================================

if not os.path.exists(MODEL_PATH):

    print("\nERROR: Model not found!")
    print(MODEL_PATH)
    exit()


if not os.path.exists(TEST_FOLDER):

    print("\nERROR: Test folder not found!")
    print(TEST_FOLDER)
    exit()


# ============================================================
# LOAD MODEL CHECKPOINT
# ============================================================

print("\nLoading trained model...")

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device
)


# ============================================================
# CLASS NAMES
# ============================================================

class_names = checkpoint["class_names"]

print("\nClasses:")

for i, name in enumerate(class_names):

    print(f"{i}: {name}")


# ============================================================
# CREATE MODEL
# ============================================================

model = models.efficientnet_b0(
    weights=None
)

num_classes = len(class_names)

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
# PREPROCESSING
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
# FIND IMAGES
# ============================================================

valid_extensions = (
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
)

image_files = []

for filename in os.listdir(TEST_FOLDER):

    if filename.lower().endswith(
        valid_extensions
    ):

        image_files.append(filename)


image_files.sort()


if len(image_files) == 0:

    print("\nERROR: No images found!")

    print(
        "\nPut JPG/PNG images inside:"
    )

    print(TEST_FOLDER)

    exit()


print("\nImages found:", len(image_files))


# ============================================================
# PREDICTION
# ============================================================

results = []


print("\n")
print("=" * 70)
print("PREDICTIONS")
print("=" * 70)


for filename in image_files:

    image_path = os.path.join(
        TEST_FOLDER,
        filename
    )

    try:

        image = Image.open(
            image_path
        ).convert("RGB")

        input_tensor = transform(
            image
        )

        input_tensor = input_tensor.unsqueeze(
            0
        )

        input_tensor = input_tensor.to(
            device
        )


        # ----------------------------------------------------
        # MODEL PREDICTION
        # ----------------------------------------------------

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


        predicted_class = predicted_class.item()

        confidence = confidence.item()


        # ----------------------------------------------------
        # CLASS PROBABILITIES
        # ----------------------------------------------------

        artificial_prob = (
            probabilities[0][0].item()
            * 100
        )

        natural_prob = (
            probabilities[0][1].item()
            * 100
        )

        unriped_prob = (
            probabilities[0][2].item()
            * 100
        )


        prediction = class_names[
            predicted_class
        ]


        # ----------------------------------------------------
        # PRINT RESULT
        # ----------------------------------------------------

        print(
            f"\n{filename}"
        )

        print(
            f"  Prediction : {prediction}"
        )

        print(
            f"  Confidence : {confidence * 100:.2f}%"
        )

        print(
            f"  ARTIFICIAL : {artificial_prob:.2f}%"
        )

        print(
            f"  NATURAL    : {natural_prob:.2f}%"
        )

        print(
            f"  UNRIPED    : {unriped_prob:.2f}%"
        )


        # ----------------------------------------------------
        # SAVE RESULT
        # ----------------------------------------------------

        results.append({

            "image": filename,

            "prediction": prediction,

            "confidence": round(
                confidence * 100,
                2
            ),

            "ARTIFICIAL": round(
                artificial_prob,
                2
            ),

            "NATURAL": round(
                natural_prob,
                2
            ),

            "UNRIPED": round(
                unriped_prob,
                2
            )
        })


    except Exception as e:

        print(
            f"\nERROR processing {filename}"
        )

        print(e)


# ============================================================
# SAVE CSV
# ============================================================

if len(results) > 0:

    with open(
        OUTPUT_CSV,
        "w",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=[
                "image",
                "prediction",
                "confidence",
                "ARTIFICIAL",
                "NATURAL",
                "UNRIPED"
            ]
        )

        writer.writeheader()

        writer.writerows(
            results
        )


# ============================================================
# SUMMARY
# ============================================================

print("\n")
print("=" * 70)
print("SUMMARY")
print("=" * 70)


prediction_counts = {}

for result in results:

    prediction = result["prediction"]

    prediction_counts[prediction] = (
        prediction_counts.get(
            prediction,
            0
        ) + 1
    )


print(
    "\nTotal images:",
    len(results)
)


for class_name in class_names:

    count = prediction_counts.get(
        class_name,
        0
    )

    print(
        f"{class_name:<12}: {count}"
    )


print("\nCSV report saved at:")

print(OUTPUT_CSV)


print("\n")
print("=" * 70)
print("FOLDER PREDICTION COMPLETE")
print("=" * 70)