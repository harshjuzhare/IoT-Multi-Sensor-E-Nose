import hashlib
import shutil
from pathlib import Path
from collections import defaultdict
import sys


# ============================================================
# DUPLICATE CLEANER
# ============================================================

IMAGE_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".webp",
    ".bmp", ".tif", ".tiff"
}


def file_hash(file_path):
    """Calculate SHA-256 hash of a file."""
    sha256 = hashlib.sha256()

    with open(file_path, "rb") as f:
        while True:
            data = f.read(1024 * 1024)
            if not data:
                break
            sha256.update(data)

    return sha256.hexdigest()


def unique_destination(path):
    """Avoid filename conflicts."""
    if not path.exists():
        return path

    counter = 1

    while True:
        new_path = path.with_name(
            f"{path.stem}_{counter}{path.suffix}"
        )

        if not new_path.exists():
            return new_path

        counter += 1


def copy_file(source, destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination = unique_destination(destination)
    shutil.copy2(source, destination)


def main():

    if len(sys.argv) < 2:
        print("ERROR: BANANA folder ka path dena zaroori hai.")
        print()
        print('Example:')
        print(r'python duplicate_cleaner.py "C:\Users\Dell\Downloads\BANANA"')
        return

    source = Path(sys.argv[1])

    if not source.exists():
        print("ERROR: BANANA folder nahi mila:")
        print(source)
        return

    output = source.parent / f"{source.name}_CLEANED"

    # Safety: output already exists
    if output.exists():
        print("ERROR: BANANA_CLEANED folder already exists:")
        print(output)
        print()
        print("Existing folder ko delete/rename karke script dobara run karo.")
        return

    output.mkdir(parents=True)

    print("=" * 60)
    print("BANANA DATASET DUPLICATE CLEANER")
    print("=" * 60)
    print()
    print("Original dataset:")
    print(source)
    print()
    print("Cleaned dataset:")
    print(output)
    print()

    # --------------------------------------------------------
    # STEP 1: Find images
    # --------------------------------------------------------

    images = []

    for class_folder in source.iterdir():

        if not class_folder.is_dir():
            continue

        # Only these dataset classes
        if class_folder.name.upper() not in {
            "ARTIFICIAL",
            "NATURAL",
            "UNRIPED",
            "UNRIPE"
        }:
            continue

        for file in class_folder.rglob("*"):

            if file.is_file() and file.suffix.lower() in IMAGE_EXTENSIONS:
                images.append(file)

    print(f"Total images found: {len(images)}")
    print()

    # --------------------------------------------------------
    # STEP 2: Calculate SHA-256
    # --------------------------------------------------------

    hash_groups = defaultdict(list)

    print("Checking duplicate images...")
    print()

    for i, image in enumerate(images, start=1):

        try:
            h = file_hash(image)
            hash_groups[h].append(image)

        except Exception as e:
            print(f"ERROR reading: {image}")
            print(e)

        if i % 25 == 0 or i == len(images):
            print(f"Processed: {i}/{len(images)}")

    print()

    # --------------------------------------------------------
    # STEP 3: Classify duplicate groups
    # --------------------------------------------------------

    same_class_duplicates = 0
    cross_class_conflicts = 0
    unique_images = 0

    conflict_groups = []
    duplicate_groups = []

    # --------------------------------------------------------
    # STEP 4: Create clean dataset
    # --------------------------------------------------------

    for image_hash, files in hash_groups.items():

        # One unique image
        if len(files) == 1:

            file = files[0]
            class_name = file.parent.name.upper()

            destination = output / class_name / file.name

            copy_file(file, destination)

            unique_images += 1

            continue

        # Multiple identical files
        classes = set(
            file.parent.name.upper()
            for file in files
        )

        # ----------------------------------------------------
        # SAME CLASS DUPLICATE
        # ----------------------------------------------------

        if len(classes) == 1:

            class_name = list(classes)[0]

            # Keep first image
            files = sorted(files)

            keep = files[0]

            destination = output / class_name / keep.name

            copy_file(keep, destination)

            same_class_duplicates += len(files) - 1

            duplicate_groups.append(
                (image_hash, files)
            )

            # Put remaining copies into quarantine
            for duplicate in files[1:]:

                q_destination = (
                    output
                    / "quarantine"
                    / "same_class_duplicates"
                    / class_name
                    / duplicate.name
                )

                copy_file(duplicate, q_destination)

        # ----------------------------------------------------
        # CROSS CLASS CONFLICT
        # ----------------------------------------------------

        else:

            cross_class_conflicts += 1

            conflict_groups.append(
                (image_hash, files)
            )

            # IMPORTANT:
            # Do NOT put conflicting images into training data.
            # Put ALL copies into quarantine.

            for file in files:

                class_name = file.parent.name.upper()

                q_destination = (
                    output
                    / "quarantine"
                    / "cross_class_conflicts"
                    / class_name
                    / file.name
                )

                copy_file(file, q_destination)

    # --------------------------------------------------------
    # STEP 5: Report
    # --------------------------------------------------------

    report_path = output / "cleaning_report.txt"

    with open(report_path, "w", encoding="utf-8") as report:

        report.write("BANANA DATASET CLEANING REPORT\n")
        report.write("=" * 60 + "\n\n")

        report.write(f"Original images: {len(images)}\n")
        report.write(f"Unique training images: {unique_images}\n")
        report.write(
            f"Same-class duplicate copies: {same_class_duplicates}\n"
        )
        report.write(
            f"Cross-class conflict groups: {cross_class_conflicts}\n"
        )

        report.write("\n\n")
        report.write("CROSS-CLASS CONFLICTS\n")
        report.write("=" * 60 + "\n")

        for image_hash, files in conflict_groups:

            report.write(f"\nSHA256: {image_hash}\n")

            for file in files:
                report.write(f"  {file}\n")

        report.write("\n\n")
        report.write("SAME-CLASS DUPLICATES\n")
        report.write("=" * 60 + "\n")

        for image_hash, files in duplicate_groups:

            report.write(f"\nSHA256: {image_hash}\n")

            for file in files:
                report.write(f"  {file}\n")

    # --------------------------------------------------------
    # FINAL OUTPUT
    # --------------------------------------------------------

    print("=" * 60)
    print("CLEANING COMPLETE")
    print("=" * 60)

    print()
    print(f"Original images              : {len(images)}")
    print(f"Unique training images       : {unique_images}")
    print(f"Same-class duplicate copies  : {same_class_duplicates}")
    print(f"Cross-class conflict groups  : {cross_class_conflicts}")
    print()

    print("Cleaned dataset:")
    print(output)

    print()
    print("Report:")
    print(report_path)

    print()
    print("IMPORTANT:")
    print("Original BANANA folder ko delete mat karna.")


if __name__ == "__main__":
    main()