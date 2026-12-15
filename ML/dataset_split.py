from pathlib import Path
import shutil
import random

SOURCE = Path(r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001\BANANA_CLEANED")

OUTPUT = SOURCE.parent / "BANANA_SPLIT"

CLASSES = ["ARTIFICIAL", "NATURAL", "UNRIPED"]

EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".webp",
    ".bmp", ".tif", ".tiff"
}

TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15

random.seed(42)


def get_images(folder):
    return [
        f for f in folder.rglob("*")
        if f.is_file() and f.suffix.lower() in EXTENSIONS
    ]


if OUTPUT.exists():
    print("ERROR: BANANA_SPLIT already exists.")
    print("Existing folder ko delete/rename karke dobara run karo.")
    exit()


for class_name in CLASSES:

    source_folder = SOURCE / class_name
    images = get_images(source_folder)

    random.shuffle(images)

    total = len(images)

    train_end = int(total * TRAIN_RATIO)
    val_end = train_end + int(total * VAL_RATIO)

    train_images = images[:train_end]
    val_images = images[train_end:val_end]
    test_images = images[val_end:]

    sets = {
        "train": train_images,
        "validation": val_images,
        "test": test_images
    }

    print(f"\n{class_name}: {total} images")

    for split_name, split_images in sets.items():

        destination = OUTPUT / split_name / class_name
        destination.mkdir(parents=True, exist_ok=True)

        for image in split_images:
            shutil.copy2(
                image,
                destination / image.name
            )

        print(f"  {split_name}: {len(split_images)}")


print("\n" + "=" * 50)
print("DATASET SPLIT COMPLETE")
print("=" * 50)

print(f"\nOutput:")
print(OUTPUT)

print("\nOriginal BANANA_CLEANED folder ko delete mat karna.")