import copy
import json
from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms, models


# ============================================================
# SETTINGS
# ============================================================

DATASET = Path(
    r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001\BANANA_SPLIT"
)

MODEL_PATH = DATASET.parent / "banana_model.pth"
CLASS_NAMES_PATH = DATASET.parent / "class_names.json"

IMAGE_SIZE = 224
BATCH_SIZE = 8
EPOCHS = 20
LEARNING_RATE = 0.0001
PATIENCE = 5

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("=" * 60)
print("BANANA EFFICIENTNET-B0 TRAINING")
print("=" * 60)

print(f"\nDevice: {DEVICE}")
print(f"Dataset: {DATASET}")


# ============================================================
# TRANSFORMS
# ============================================================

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
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


val_test_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ============================================================
# DATASETS
# ============================================================

train_dataset = datasets.ImageFolder(
    DATASET / "train",
    transform=train_transform
)

val_dataset = datasets.ImageFolder(
    DATASET / "validation",
    transform=val_test_transform
)

test_dataset = datasets.ImageFolder(
    DATASET / "test",
    transform=val_test_transform
)


class_names = train_dataset.classes
num_classes = len(class_names)

print("\nClasses:")
for i, name in enumerate(class_names):
    print(f"{i}: {name}")

print(f"\nTrain images: {len(train_dataset)}")
print(f"Validation images: {len(val_dataset)}")
print(f"Test images: {len(test_dataset)}")


# ============================================================
# SAVE CLASS NAMES
# ============================================================

with open(CLASS_NAMES_PATH, "w", encoding="utf-8") as f:
    json.dump(class_names, f, indent=4)


# ============================================================
# DATALOADERS
# ============================================================

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0
)

val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0
)

test_loader = DataLoader(
    test_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0
)


# ============================================================
# CLASS WEIGHTS
# ============================================================

class_counts = [0] * num_classes

for _, label in train_dataset.samples:
    class_counts[label] += 1

total_train = sum(class_counts)

class_weights = [
    total_train / (num_classes * count)
    for count in class_counts
]

class_weights = torch.tensor(
    class_weights,
    dtype=torch.float32
).to(DEVICE)

print("\nClass counts:")
for name, count in zip(class_names, class_counts):
    print(f"{name}: {count}")


# ============================================================
# MODEL
# ============================================================

print("\nLoading pretrained EfficientNet-B0...")

weights = models.EfficientNet_B0_Weights.DEFAULT

model = models.efficientnet_b0(
    weights=weights
)

# Replace final classifier
in_features = model.classifier[1].in_features

model.classifier[1] = nn.Linear(
    in_features,
    num_classes
)

model = model.to(DEVICE)


# ============================================================
# LOSS + OPTIMIZER
# ============================================================

criterion = nn.CrossEntropyLoss(
    weight=class_weights
)

optimizer = torch.optim.AdamW(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=1e-4
)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer,
    T_max=EPOCHS
)


# ============================================================
# TRAINING
# ============================================================

best_val_accuracy = 0.0
best_model = copy.deepcopy(model.state_dict())

patience_counter = 0


for epoch in range(EPOCHS):

    print("\n" + "=" * 60)
    print(f"Epoch {epoch + 1}/{EPOCHS}")
    print("=" * 60)

    # --------------------------------------------------------
    # TRAIN
    # --------------------------------------------------------

    model.train()

    running_loss = 0.0
    correct = 0
    total = 0

    for images, labels in train_loader:

        images = images.to(DEVICE)
        labels = labels.to(DEVICE)

        optimizer.zero_grad()

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        running_loss += loss.item() * images.size(0)

        predictions = outputs.argmax(dim=1)

        correct += (predictions == labels).sum().item()
        total += labels.size(0)

    train_loss = running_loss / total
    train_accuracy = correct / total

    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------

    model.eval()

    val_loss_total = 0.0
    val_correct = 0
    val_total = 0

    with torch.no_grad():

        for images, labels in val_loader:

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(images)

            loss = criterion(outputs, labels)

            val_loss_total += loss.item() * images.size(0)

            predictions = outputs.argmax(dim=1)

            val_correct += (
                predictions == labels
            ).sum().item()

            val_total += labels.size(0)

    val_loss = val_loss_total / val_total
    val_accuracy = val_correct / val_total

    scheduler.step()

    print(f"Train Loss      : {train_loss:.4f}")
    print(f"Train Accuracy  : {train_accuracy * 100:.2f}%")
    print(f"Val Loss        : {val_loss:.4f}")
    print(f"Val Accuracy    : {val_accuracy * 100:.2f}%")

    # --------------------------------------------------------
    # SAVE BEST MODEL
    # --------------------------------------------------------

    if val_accuracy > best_val_accuracy:

        best_val_accuracy = val_accuracy

        best_model = copy.deepcopy(
            model.state_dict()
        )

        torch.save(
            {
                "model_state_dict": best_model,
                "class_names": class_names,
                "image_size": IMAGE_SIZE
            },
            MODEL_PATH
        )

        print("✓ Best model saved!")

        patience_counter = 0

    else:

        patience_counter += 1

        print(
            f"No improvement "
            f"({patience_counter}/{PATIENCE})"
        )

    # Early stopping
    if patience_counter >= PATIENCE:

        print("\nEarly stopping triggered.")
        break


# ============================================================
# LOAD BEST MODEL
# ============================================================

print("\nLoading best model...")

model.load_state_dict(best_model)
model.eval()


# ============================================================
# TEST EVALUATION
# ============================================================

print("\n" + "=" * 60)
print("FINAL TEST EVALUATION")
print("=" * 60)

confusion_matrix = [
    [0 for _ in range(num_classes)]
    for _ in range(num_classes)
]

correct = 0
total = 0

with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(DEVICE)
        labels = labels.to(DEVICE)

        outputs = model(images)

        predictions = outputs.argmax(dim=1)

        correct += (
            predictions == labels
        ).sum().item()

        total += labels.size(0)

        for actual, predicted in zip(
            labels.cpu().tolist(),
            predictions.cpu().tolist()
        ):
            confusion_matrix[actual][predicted] += 1


test_accuracy = correct / total

print(f"\nTest Accuracy: {test_accuracy * 100:.2f}%")

# ------------------------------------------------------------
# PER CLASS METRICS
# ------------------------------------------------------------

print("\nPer-class metrics:")

for i, class_name in enumerate(class_names):

    true_positive = confusion_matrix[i][i]

    false_positive = sum(
        confusion_matrix[row][i]
        for row in range(num_classes)
        if row != i
    )

    false_negative = sum(
        confusion_matrix[i][col]
        for col in range(num_classes)
        if col != i
    )

    precision = (
        true_positive /
        (true_positive + false_positive)
        if (true_positive + false_positive) > 0
        else 0
    )

    recall = (
        true_positive /
        (true_positive + false_negative)
        if (true_positive + false_negative) > 0
        else 0
    )

    f1 = (
        2 * precision * recall /
        (precision + recall)
        if (precision + recall) > 0
        else 0
    )

    print(f"\n{class_name}")
    print(f"  Precision: {precision * 100:.2f}%")
    print(f"  Recall   : {recall * 100:.2f}%")
    print(f"  F1 Score : {f1 * 100:.2f}%")


# ============================================================
# CONFUSION MATRIX
# ============================================================

print("\nConfusion Matrix:")

print("Actual \\ Predicted")

print(
    "          " +
    " ".join(
        f"{name[:10]:>12}"
        for name in class_names
    )
)

for i, row in enumerate(confusion_matrix):

    print(
        f"{class_names[i][:10]:>10} " +
        " ".join(
            f"{value:>12}"
            for value in row
        )
    )


# ============================================================
# FINAL
# ============================================================

print("\n" + "=" * 60)
print("TRAINING COMPLETE")
print("=" * 60)

print(f"\nBest model:")
print(MODEL_PATH)

print("\nClass names:")
print(CLASS_NAMES_PATH)

print("\nDone.")