import torch
from torchvision import transforms
from PIL import Image
from pathlib import Path

# Dataset path
DATASET = Path(
    r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001\BANANA_SPLIT"
)

# Image size
IMAGE_SIZE = 224

# ImageNet normalization
MEAN = [0.485, 0.456, 0.406]
STD = [0.229, 0.224, 0.225]


# Training preprocessing + augmentation
train_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.RandomHorizontalFlip(p=0.5),

    transforms.RandomRotation(10),

    transforms.RandomResizedCrop(
        IMAGE_SIZE,
        scale=(0.85, 1.0)
    ),

    transforms.ColorJitter(
        brightness=0.2,
        contrast=0.2,
        saturation=0.2
    ),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=MEAN,
        std=STD
    )
])


# Validation/Test preprocessing
val_test_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=MEAN,
        std=STD
    )
])


def test_preprocessing():

    print("=" * 60)
    print("IMAGE PREPROCESSING TEST")
    print("=" * 60)

    print(f"\nDataset: {DATASET}")
    print(f"Image size: {IMAGE_SIZE} x {IMAGE_SIZE}")

    # Find first image from training dataset
    train_folder = DATASET / "train"

    image_files = []

    for file in train_folder.rglob("*"):
        if file.suffix.lower() in {
            ".jpg", ".jpeg", ".png", ".webp"
        }:
            image_files.append(file)

    if not image_files:
        print("\nERROR: Training images nahi mile.")
        return

    image_path = image_files[0]

    print(f"\nTesting image:")
    print(image_path)

    image = Image.open(image_path).convert("RGB")

    print(f"Original size: {image.size}")

    processed = train_transform(image)

    print(f"Processed shape: {processed.shape}")

    print("\nPreprocessing successful!")
    print("Expected shape: [3, 224, 224]")

    print("\nNormalization:")
    print(f"Mean: {MEAN}")
    print(f"STD : {STD}")

    print("\nAugmentation:")
    print("- Horizontal Flip")
    print("- Rotation")
    print("- Random Crop/Zoom")
    print("- Brightness/Contrast/Saturation")

    print("\n" + "=" * 60)


if __name__ == "__main__":
    test_preprocessing()