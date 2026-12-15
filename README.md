# 🍎 Multi-Sensor E-Nose — Intelligent Fruit Freshness Detection System

> **An AI-powered Electronic Nose (E-Nose) system for fruit identification and freshness classification using multi-sensor gas data and computer vision.**

---

## 📌 Overview

**Multi-Sensor E-Nose** is an intelligent fruit analysis system that combines **gas-sensor technology, machine learning, and computer vision** to identify fruits and estimate their freshness.

The system is designed to analyze the volatile compounds released by fruits during ripening and spoilage. A multi-sensor array captures these gas patterns, while an AI model learns the relationship between sensor responses and fruit freshness.

The project also includes a **computer vision module** capable of identifying the fruit from an image.

### Core Concept

```text
Fruit
  │
  ├──────────────► Camera ──────────────► CNN Model
  │                                      │
  │                                      ▼
  │                                Fruit Identification
  │
  └──────────────► Gas Sensors ────────► Preprocessing
                                           │
                                           ▼
                                    ML Classification
                                           │
                                           ▼
                                    Freshness Prediction
```

---

# 🎯 Problem Statement

Determining fruit freshness is commonly performed using:

* Visual inspection
* Smell
* Texture
* Manual handling
* Human experience

These methods can be:

* Subjective
* Time-consuming
* Inconsistent
* Difficult to scale
* Dependent on human expertise

Some fruits may also appear visually acceptable while already undergoing internal biochemical changes.

The project aims to develop a **low-cost, intelligent, and non-destructive system** that can assist in fruit identification and freshness assessment.

---

# 💡 Proposed Solution

The proposed system combines two AI-based approaches:

### 1. Computer Vision

A fruit image is provided to the system.

The image is:

```text
Input Image
     ↓
Image Preprocessing
     ↓
Resize to 224 × 224
     ↓
Normalization
     ↓
EfficientNet-B0
     ↓
Softmax
     ↓
Fruit Class
```

The vision model identifies the type of fruit.

### 2. Electronic Nose

A multi-sensor gas array detects volatile compounds released by the fruit.

```text
Fruit
  ↓
Volatile Compounds
  ↓
Multi-Sensor Array
  ↓
Sensor Readings
  ↓
Data Preprocessing
  ↓
Feature Extraction
  ↓
ML Model
  ↓
Freshness Classification
```

The combination of these modules provides a more complete fruit-analysis system.

---

# 🚀 Key Features

* 🍎 Fruit image identification
* 🧪 Multi-sensor gas analysis
* 🤖 AI-based freshness classification
* 📊 Sensor-data visualization
* 📈 Model training and evaluation
* 🧠 CNN-based image classification
* 🔍 Explainable prediction support
* 📁 Dataset management
* 📊 Prediction dashboard
* 🔄 Modular architecture
* ☁️ Support for cloud-based dataset storage
* 🛠️ Training and inference workflow

---

# 🧠 AI Architecture

## Computer Vision Model

The image classification module uses **EfficientNet-B0**.

### Input

```text
224 × 224 × 3 RGB Image
```

### Processing

```text
Input Image
     ↓
Resize
     ↓
Normalization
     ↓
EfficientNet-B0
     ↓
Global Feature Extraction
     ↓
Classification Layer
     ↓
Softmax
     ↓
Fruit Prediction
```

### Why EfficientNet-B0?

EfficientNet-B0 provides a good balance between:

* Accuracy
* Model size
* Computational requirements
* Training speed
* Deployment feasibility

It is suitable for an application where the model may eventually run on resource-constrained hardware.

---

# 🧪 Electronic Nose Architecture

The E-Nose subsystem consists of multiple gas sensors.

Each sensor responds differently to volatile compounds.

Instead of depending on a single sensor, the system uses a **sensor array**.

```text
              ┌── Sensor 1
              │
              ├── Sensor 2
Fruit ────────┼── Sensor 3
              │
              ├── Sensor 4
              │
              └── Sensor N
                     │
                     ▼
              Sensor Feature Vector
                     │
                     ▼
               ML Classifier
```

The combined response pattern acts as a **gas fingerprint** of the fruit.

---

# 🔬 Data Processing Pipeline

Sensor data follows the following pipeline:

```text
Raw Sensor Data
      ↓
Data Cleaning
      ↓
Missing Value Handling
      ↓
Noise Reduction
      ↓
Normalization / Standardization
      ↓
Feature Extraction
      ↓
Train / Validation / Test Split
      ↓
Machine Learning Model
      ↓
Evaluation
```

Typical preprocessing techniques may include:

* Min-Max normalization
* Standardization
* Outlier detection
* Missing-value handling
* Feature scaling
* Statistical feature extraction

---

# 🍌 Supported Fruit Classes

The project is designed to support multiple fruit classes.

The exact supported classes depend on the dataset used for training.

Example:

```text
Banana
Apple
Orange
Mango
Guava
...
```

The architecture is designed so that additional fruit classes can be added without redesigning the entire system.

---

# 🗂️ Dataset

The project uses separate datasets for different AI tasks.

### Image Dataset

Used for:

```text
Fruit Image → Fruit Identification
```

Image preprocessing includes:

* Image resizing
* Normalization
* Data cleaning
* Dataset splitting
* Augmentation where required

### E-Nose Dataset

Used for:

```text
Sensor Readings → Freshness Classification
```

The E-Nose dataset contains sensor-response information associated with fruit samples.

> **Important:** Image data and sensor data are treated as separate data modalities. Image datasets are not assumed to contain reliable sensor readings.

---

# 🏗️ Project Architecture

High-level system architecture:

```text
                    ┌─────────────────────┐
                    │       User          │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │     Dashboard       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┴────────────────┐
              │                                 │
              ▼                                 ▼
      ┌───────────────┐                 ┌───────────────┐
      │ Image Module  │                 │ E-Nose Module │
      └───────┬───────┘                 └───────┬───────┘
              │                                 │
              ▼                                 ▼
      ┌───────────────┐                 ┌───────────────┐
      │ EfficientNet  │                 │ Sensor        │
      │     B0        │                 │ Preprocessing │
      └───────┬───────┘                 └───────┬───────┘
              │                                 │
              ▼                                 ▼
      Fruit Identification              Feature Extraction
              │                                 │
              │                                 ▼
              │                         ML Classification
              │                                 │
              └────────────┬────────────────────┘
                           ▼
                  ┌─────────────────┐
                  │ Final Prediction│
                  └─────────────────┘
```

---

# 📁 Recommended Project Structure

```text
multi-sensor-e-nose/
│
├── README.md
├── PRD.md
├── architecture.md
├── design.md
├── rules.md
├── task.md
├── memory.md
│
├── data/
│   ├── raw/
│   ├── processed/
│   ├── images/
│   └── sensor/
│
├── models/
│   ├── vision/
│   └── sensor/
│
├── notebooks/
│
├── src/
│   ├── preprocessing/
│   ├── vision/
│   ├── sensor/
│   ├── training/
│   ├── inference/
│   └── utils/
│
├── dashboard/
│
├── tests/
│
├── requirements.txt
│
└── config/
    └── config.yaml
```

---

# ⚙️ Technology Stack

| Component            | Technology                   |
| -------------------- | ---------------------------- |
| Programming Language | Python                       |
| Computer Vision      | OpenCV                       |
| Deep Learning        | PyTorch / TensorFlow         |
| CNN Model            | EfficientNet-B0              |
| Machine Learning     | Scikit-learn                 |
| Data Processing      | NumPy, Pandas                |
| Visualization        | Matplotlib / Plotly          |
| Dashboard            | Web-based dashboard          |
| Dataset              | Kaggle / Custom Dataset      |
| Storage              | Local / Google Drive / Cloud |
| Version Control      | Git / GitHub                 |

---

# 🔄 Complete System Workflow

```text
                    START
                      │
                      ▼
               Select / Capture Fruit
                      │
            ┌─────────┴─────────┐
            │                   │
            ▼                   ▼
       Fruit Image          Gas Exposure
            │                   │
            ▼                   ▼
      Image Processing     Sensor Reading
            │                   │
            ▼                   ▼
      EfficientNet-B0       Preprocessing
            │                   │
            ▼                   ▼
       Fruit Class          ML Model
            │                   │
            │                   ▼
            │             Freshness Class
            │                   │
            └─────────┬─────────┘
                      ▼
                Final Result
                      │
                      ▼
                 Dashboard
```

---

# 📊 Model Evaluation

The models should be evaluated using appropriate metrics.

### Classification Metrics

* Accuracy
* Precision
* Recall
* F1-score
* Confusion Matrix

### Additional Evaluation

For the E-Nose system:

* Sensor stability
* Prediction consistency
* Class separability
* Noise sensitivity
* Generalization to unseen samples

---

# 🔍 Explainable AI

The project can include explainability techniques to make predictions easier to understand.

For the computer vision model, techniques such as **Grad-CAM** can be used to visualize which image regions influenced the prediction.

For sensor data, feature importance and contribution analysis can be used to identify which sensors or features have the strongest influence on the prediction.

Example:

```text
Prediction
    │
    ├── Fruit Type
    │
    ├── Freshness Class
    │
    ├── Confidence
    │
    └── Important Features / Sensors
```

---

# 🖥️ Dashboard

The dashboard acts as the primary interface for interacting with the system.

Possible modules include:

### Dashboard

Displays:

* Total predictions
* Supported fruits
* Model performance
* Recent predictions
* Sensor status

### Fruit Identification

```text
Upload Image
     ↓
AI Analysis
     ↓
Fruit Name
     ↓
Confidence Score
```

### Freshness Analysis

```text
Sensor Input
     ↓
AI Processing
     ↓
Freshness Result
     ↓
Confidence / Supporting Data
```

### Model Training

Allows authorized users to:

* Select dataset
* Configure training parameters
* Start training
* Monitor metrics
* Evaluate model

---

# 🛠️ Installation

Clone the repository:

```bash
git clone <repository-url>
cd multi-sensor-e-nose
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it.

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

# ▶️ Running the Project

The exact commands depend on the final application structure.

Example:

```bash
python app.py
```

For model training:

```bash
python train.py
```

For inference:

```bash
python predict.py
```

---

# 🧪 Model Training Workflow

```text
Dataset
   ↓
Data Validation
   ↓
Preprocessing
   ↓
Train / Validation / Test Split
   ↓
Model Training
   ↓
Validation
   ↓
Hyperparameter Tuning
   ↓
Final Evaluation
   ↓
Model Export
```

Models should be saved separately from the training dataset.

Example:

```text
models/
├── vision/
│   └── efficientnet_b0.pth
│
└── sensor/
    └── freshness_model.pkl
```

---

# 🔐 Error Handling

The application should gracefully handle:

* Invalid image files
* Unsupported image formats
* Missing sensor readings
* Corrupted datasets
* Invalid input values
* Model loading failures
* Insufficient sensor data
* Prediction failures
* Network/storage failures

Errors should provide useful messages rather than exposing internal implementation details.

---

# 📈 Future Scope

The system can be extended with:

* More fruit classes
* More gas sensors
* Real-time sensor monitoring
* IoT integration
* Edge-device deployment
* Mobile application
* Cloud-based model inference
* Automatic dataset collection
* Continuous model improvement
* Advanced sensor fusion
* Real-time freshness monitoring
* Explainable AI dashboards
* Multi-fruit detection
* Historical prediction tracking

---

# 🎯 Project Goals

The primary goals of the project are:

1. Build a low-cost electronic nose system.
2. Identify fruits using computer vision.
3. Analyze sensor responses using machine learning.
4. Classify fruit freshness.
5. Provide understandable AI predictions.
6. Build a modular and scalable software architecture.
7. Provide a dashboard for system monitoring and analysis.

---

# ⚠️ Current Limitations

The accuracy of freshness prediction depends strongly on:

* Sensor quality
* Sensor calibration
* Environmental conditions
* Dataset size
* Dataset diversity
* Sensor drift
* Sampling procedure
* Training data quality

Therefore, model accuracy should be validated using representative real-world samples before making production-level decisions.

---

# 🧭 Development Phases

```text
Phase 1
Project Planning & Requirements
        ↓
Phase 2
Dataset Collection & Preparation
        ↓
Phase 3
Computer Vision Model
        ↓
Phase 4
E-Nose Sensor Pipeline
        ↓
Phase 5
Machine Learning Model
        ↓
Phase 6
AI Integration
        ↓
Phase 7
Dashboard Development
        ↓
Phase 8
Testing & Validation
        ↓
Phase 9
Hardware Integration
        ↓
Phase 10
Final Deployment
```

---

# 📚 Documentation

Additional project documentation:

| Document          | Purpose                                         |
| ----------------- | ----------------------------------------------- |
| `PRD.md`          | Product requirements                            |
| `architecture.md` | System architecture and data flow               |
| `design.md`       | UI design system and visual guidelines          |
| `rules.md`        | AI/project development rules                    |
| `task.md`         | Development phases and tasks                    |
| `memory.md`       | Project changes, fixes, and important decisions |

---

# 👨‍💻 Project

**Project:** Multi-Sensor E-Nose
**Domain:** Artificial Intelligence + Machine Learning + IoT + Computer Vision
**Application:** Fruit Identification & Freshness Analysis
**Development Stage:** Academic / Prototype

---

# 📜 License

This project is developed for educational and research purposes.

Add an appropriate open-source license such as **MIT License** when the repository is ready for public distribution.

---

## ⭐ Project Vision

The long-term vision of **Multi-Sensor E-Nose** is to develop an affordable intelligent sensing platform that combines **human-like smell sensing with computer vision and artificial intelligence** to make fruit analysis faster, more consistent, and data-driven.
#   I o T - M u l t i - S e n s o r - E - N o s e  
 