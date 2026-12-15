from pathlib import Path

DATASET = Path(r"C:\Users\Dell\Downloads\BANANA-20260922T072108Z-1-001\BANANA_CLEANED")

classes = ["ARTIFICIAL", "NATURAL", "UNRIPED"]

extensions = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}

print("=" * 50)
print("CLEANED BANANA DATASET COUNT")
print("=" * 50)

total = 0

for class_name in classes:
    folder = DATASET / class_name

    count = sum(
        1 for file in folder.rglob("*")
        if file.is_file() and file.suffix.lower() in extensions
    )

    print(f"{class_name}: {count}")
    total += count

print("-" * 50)
print(f"TOTAL: {total}")
print("=" * 50)