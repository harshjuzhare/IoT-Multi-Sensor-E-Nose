SYSTEM ARCHITECTURE DOCUMENT

Multi-Sensor E-Nose Based Fruit Identification & Freshness Detection System

Architecture, Data Flow, Module Connectivity & Project Folder Structure

1. Purpose

This document defines the technical architecture of the Multi-Sensor E-Nose project. It explains what components are used, how data moves through the system, how the hardware and software modules communicate, and how the source code, datasets, trained models and configuration files should be organized.

2. System Overview

The system combines two complementary inputs: (1) fruit images for fruit identification using a CNN-based computer-vision model, and (2) gas/sensor readings from an electronic-nose module for freshness/quality assessment. A backend coordinates preprocessing, model inference, result generation and storage. A web dashboard provides training, prediction and monitoring interfaces.

3. High-Level Architecture

USER

  ↓

WEB / DASHBOARD FRONTEND

  ↓ HTTP/REST API

BACKEND / APPLICATION SERVER

  ├── Image Preprocessing ──→ Fruit Identification Model (EfficientNet-B0 / CNN)

  ├── Sensor Preprocessing ─→ Freshness / Quality Model

  ├── Result Fusion ─────────→ Final Fruit + Freshness Result

  ├── Dataset / Training Service

  └── Authentication / Configuration

  ↓

DATABASE / FILE STORAGE

  ├── Dataset metadata

  ├── Prediction history

  ├── Sensor readings

  └── Model/configuration metadata


HARDWARE LAYER

Fruit → Sensor Chamber → Gas Sensors → Microcontroller → Backend/API

4. End-to-End Data Flow

Step 1 — Input: User places/selects a fruit and optionally uploads/captures its image. The fruit sample is also exposed to the E-Nose sensor chamber.

Step 2 — Image Capture: Camera/mobile/web interface provides the fruit image to the backend.

Step 3 — Sensor Acquisition: Gas sensors measure the volatile-compound response around the fruit. The microcontroller reads the sensor values.

Step 4 — Communication: Microcontroller sends sensor readings to the backend through the selected communication interface (USB/serial, Wi-Fi, Bluetooth, or equivalent implementation).

Step 5 — Image Preprocessing: Image is resized to the model input size, normalized using the training pipeline, and converted into the required tensor format.

Step 6 — Fruit Identification: The trained CNN/EfficientNet-B0 model predicts the fruit class and confidence score.

Step 7 — Sensor Preprocessing: Sensor readings are cleaned, normalized/scaled and converted into the feature vector expected by the freshness model.

Step 8 — Freshness Prediction: The freshness/quality model predicts the corresponding freshness class or quality score.

Step 9 — Result Fusion: The application combines the identification result and freshness result into a single user-facing result.

Step 10 — Storage: Input metadata, sensor readings, predictions and timestamps can be stored for history, analysis and future model improvement.

Step 11 — Dashboard: Frontend displays fruit type, confidence, freshness/quality status and relevant sensor information.

5. Main Modules and Responsibilities

Module

Responsibility

Connects To

Frontend / Dashboard

User interface, upload/capture, prediction display, training controls, history.

Backend API

Backend API

Request handling, validation, orchestration and result delivery.

Frontend, ML, sensor service, database

Image Pipeline

Resize, normalize and prepare image tensors.

Backend → Vision Model

Fruit Identification Model

Classifies fruit from image.

Image Pipeline → Result Fusion

Sensor Acquisition

Reads sensor values from microcontroller.

Sensors → Backend

Sensor Preprocessing

Cleaning, normalization and feature preparation.

Sensor Acquisition → Freshness Model

Freshness Model

Predicts freshness/quality from sensor features.

Sensor Pipeline → Result Fusion

Result Fusion

Creates final combined prediction.

Vision + Freshness Models

Database / Storage

Stores metadata, readings, predictions and model information.

Backend

Training Pipeline

Dataset preparation, augmentation, training, evaluation and model export.

Datasets → Models

6. Proposed Project Folder Structure

multi-sensor-e-nose/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   ├── Prediction/
│   │   │   ├── Training/
│   │   │   ├── Dataset/
│   │   │   └── History/
│   │   ├── components/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── hooks/
│   │   └── utils/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── prediction.py
│   │   │   │   ├── sensor.py
│   │   │   │   ├── training.py
│   │   │   │   └── dataset.py
│   │   │   └── dependencies.py
│   │   ├── services/
│   │   │   ├── prediction_service.py
│   │   │   ├── sensor_service.py
│   │   │   └── training_service.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── preprocessing/
│   │   ├── database/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
│
├── ml/
│   ├── vision/
│   │   ├── dataset/
│   │   ├── preprocessing/
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   └── inference.py
│   ├── freshness/
│   │   ├── dataset/
│   │   ├── preprocessing/
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   └── inference.py
│   └── common/
│       ├── metrics.py
│       └── utils.py
│
├── models/
│   ├── vision/
│   │   └── fruit_classifier/
│   └── freshness/
│       └── freshness_classifier/
│
├── data/
│   ├── raw/
│   │   ├── images/
│   │   └── sensor/
│   ├── processed/
│   │   ├── images/
│   │   └── sensor/
│   └── metadata/
│
├── hardware/
│   ├── firmware/
│   │   ├── sensor_reader/
│   │   └── communication/
│   ├── circuit/
│   └── calibration/
│
├── database/
│   ├── schemas/
│   └── migrations/
│
├── notebooks/
│   ├── data_exploration/
│   └── model_experiments/
│
├── tests/
│   ├── backend/
│   ├── ml/
│   └── hardware/
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── API.md
│
├── .gitignore
├── README.md
└── docker-compose.yml

7. Folder Responsibilities

frontend/ — All dashboard and user-interface code.

backend/ — API endpoints and application/business logic.

ml/ — Training, evaluation, preprocessing and inference code for both models.

models/ — Only exported/production-ready trained model files and metadata.

data/raw/ — Original datasets. Never overwrite these during preprocessing.

data/processed/ — Cleaned, resized, normalized or feature-engineered data.

hardware/ — Microcontroller firmware, sensor communication and calibration resources.

database/ — Database schema and migration files.

notebooks/ — Experiments and exploratory analysis; production logic should not depend on notebooks.

tests/ — Unit, integration and hardware-related tests.

docs/ — Project documentation including PRD and architecture.

8. Model Connection

The project should treat image identification and sensor-based freshness prediction as separate ML pipelines. This prevents changes to one model from unnecessarily affecting the other.

Image → Image Preprocessing → EfficientNet-B0/CNN → Fruit Class + Confidence

Sensor Array → Cleaning/Normalization → Freshness Model → Freshness Class/Score

Fruit Class + Freshness Result + Sensor Metadata → Result Fusion → API Response → Dashboard

9. API-Level Connectivity

Endpoint

Purpose

POST /api/prediction/image

Upload/capture an image and request fruit identification.

POST /api/prediction/freshness

Submit sensor readings and request freshness prediction.

POST /api/prediction/combined

Submit image + sensor data for combined prediction.

GET /api/prediction/{id}

Retrieve a stored prediction.

GET /api/history

Retrieve previous predictions.

POST /api/sensor/readings

Receive/store sensor readings from hardware.

POST /api/training/start

Start a training job when enabled.

GET /api/training/status

Check training progress/status.

10. Database / Storage Concept

The database should store structured information rather than large raw datasets whenever possible. Images and trained model binaries can be stored in file/cloud storage, while the database stores their paths/IDs, metadata and prediction records.

Entity

Purpose

fruits

Fruit classes and metadata

sensor_readings

Timestamped sensor values and device/session information

predictions

Fruit prediction, freshness prediction, confidence and timestamps

datasets

Dataset version, source and preprocessing information

models

Model version, model path, training date and evaluation metrics

11. Training Flow

Raw Dataset → Data Validation → Cleaning/Normalization → Train/Validation/Test Split
              ↓
       Data Augmentation (image pipeline where applicable)
              ↓
        Model Training → Evaluation → Model Selection
              ↓
     Export Model + Metrics + Version Metadata
              ↓
        models/ → Backend Inference Service

12. Runtime Prediction Flow

User Request
   ↓
Frontend validates input
   ↓
Backend API
   ├── Image available? → preprocess → vision model
   └── Sensor data available? → preprocess → freshness model
   ↓
Prediction Service
   ↓
Result Fusion + validation
   ↓
Database/Storage (optional persistence)
   ↓
JSON response
   ↓
Frontend Result Screen

13. Important Architecture Rules

Keep raw datasets immutable; preprocessing should create separate processed data.

Keep model training code separate from production inference code.

Frontend must communicate with backend through APIs rather than directly accessing model files or databases.

Hardware communication should be isolated inside the sensor service/driver layer.

Every production model should have a version and associated evaluation metrics.

Configuration and secrets must be stored in environment/configuration files and not hard-coded.

Prediction responses should contain model version, timestamp and confidence/quality information where applicable.

Use the same preprocessing logic during inference that was used during model training.

Store sufficient metadata to reproduce or audit a prediction.

14. Recommended Technology Mapping

Layer

Suggested Technology

Frontend

React / Next.js or the existing dashboard technology

Backend

Python FastAPI

Computer Vision

PyTorch/TensorFlow + EfficientNet-B0

Sensor ML

Python ML stack such as scikit-learn/PyTorch depending on selected model

Hardware

Microcontroller such as ESP32/Arduino-class board

Database

PostgreSQL or equivalent structured database

File/Object Storage

Google Drive/cloud/object storage depending on deployment

Development

Git + virtual environment/Docker

15. Final Architecture Summary

The proposed architecture is modular: the frontend handles interaction, the backend orchestrates the application, the hardware layer acquires E-Nose readings, the ML layer performs independent image and sensor inference, and the storage layer maintains datasets, metadata and prediction history. This separation allows the fruit-identification model, freshness model, sensor hardware and dashboard to be upgraded independently without redesigning the entire system.

Document: Multi-Sensor E-Nose System Architecture | Version 1.0