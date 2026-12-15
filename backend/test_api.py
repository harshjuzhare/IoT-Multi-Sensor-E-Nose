import requests

API_URL = "http://127.0.0.1:8000/predict"

IMAGE_PATH = r"C:\Users\Dell\Downloads\KNOWN_TEST\IMG_20260918_090435(1).jpg"

with open(IMAGE_PATH, "rb") as image:
    response = requests.post(
        API_URL,
        files={
            "file": (
                "IMG_20260918_090435(1).jpg",
                image,
                "image/jpeg"
            )
        }
    )

print("Status code:", response.status_code)
print("Response:")
print(response.json())