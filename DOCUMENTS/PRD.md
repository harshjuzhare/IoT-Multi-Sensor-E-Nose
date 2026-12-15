# Product Requirement Document (PRD)

## Multi-Sensor E-Nose Based Fruit Freshness & Identification System

### 1. Product Overview

**Product Name:** Multi-Sensor E-Nose Based Fruit Freshness & Identification System

We are developing a **smart fruit analysis system** that combines:

* **Computer Vision / CNN** for fruit identification
* **Multi-sensor Electronic Nose (E-Nose)** for detecting volatile gases released by fruits
* **Machine Learning** for analyzing sensor readings and estimating freshness
* **Dashboard** for displaying identification, freshness status, sensor readings, and analysis results

The system is intended to provide a **non-destructive, automated and low-cost method** for assessing fruit condition.

---

## 2. Problem Statement

Currently, fruit freshness is commonly evaluated using:

* Visual inspection
* Touch/firmness
* Smell
* Manual grading
* Laboratory-based chemical analysis

These approaches have several limitations:

1. **Human inspection is subjective** and can vary from person to person.
2. Early stages of spoilage may not be visually detectable.
3. Laboratory testing can be **expensive, time-consuming, and unsuitable for routine use**.
4. Manual inspection becomes difficult when a large quantity of fruits needs to be evaluated.
5. There is no simple integrated system that can identify the fruit and estimate its freshness using both **visual information and volatile-gas information**.

### Core Problem

> **How can we build a low-cost intelligent system that automatically identifies a fruit and estimates its freshness using image processing and multi-sensor gas analysis?**

---

# 3. Proposed Solution

We propose a **Multi-Sensor E-Nose based intelligent fruit analysis system**.

The system will accept a fruit sample and use two major analysis methods:

### A. Image-Based Fruit Identification

A camera captures an image of the fruit.

The image is processed and given to a **CNN-based deep learning model**, such as **EfficientNet-B0**, to identify the fruit category.

Example:

**Input:** Banana image
**Output:** `Banana`

### B. E-Nose Based Freshness Analysis

The fruit is placed in a controlled sensing environment.

Multiple gas sensors detect the **volatile organic compounds (VOCs)** released by the fruit.

The sensor readings are collected and processed before being given to a machine-learning model.

Example:

```text
Sensor 1 → Reading
Sensor 2 → Reading
Sensor 3 → Reading
Sensor 4 → Reading
        ↓
Preprocessing
        ↓
ML Model
        ↓
Freshness Classification
```

Possible output:

```text
Fruit: Banana
Freshness: Fresh
Confidence: 94%
```

---

# 4. Product Vision

The long-term vision is to create a **portable and affordable smart fruit inspection system** capable of:

> **Identifying the fruit → sensing its emitted gases → analyzing sensor patterns → estimating freshness → displaying the result through a simple dashboard.**

The system should be suitable for future applications in:

* Fruit storage
* Retail
* Warehouses
* Food-quality monitoring
* Agricultural supply chains
* Educational/research applications

---

# 5. Product Objectives

### Primary Objectives

1. Automatically identify different types of fruits from images.
2. Collect gas information using a multi-sensor E-Nose.
3. Process and normalize sensor data.
4. Classify fruit freshness using machine learning.
5. Display the analysis results through a dashboard.
6. Maintain datasets for images and sensor readings.
7. Provide an architecture that can be expanded to additional fruits and sensors.

### Secondary Objectives

* Reduce dependence on subjective manual inspection.
* Provide a low-cost alternative to expensive laboratory analysis.
* Enable non-destructive fruit assessment.
* Create a scalable dataset and ML pipeline.
* Provide visual analytics of sensor behavior.

---

# 6. Target Users

| User                   | Purpose                                  |
| ---------------------- | ---------------------------------------- |
| Farmers                | Check fruit condition                    |
| Fruit vendors          | Quickly inspect fruit freshness          |
| Warehouse operators    | Monitor stored fruits                    |
| Food-quality personnel | Support quality inspection               |
| Researchers            | Analyze fruit VOC patterns               |
| Students               | Research and experiment with E-Nose + AI |

For the current academic project, the **primary user is the project operator/researcher**, while commercial users are future target users.

---

# 7. Core Features

## 7.1 Fruit Image Identification

The system will allow the user to:

* Upload fruit image
* Capture fruit image using camera
* Preprocess image
* Run CNN model
* Identify fruit category
* Display prediction confidence

Example:

```text
Uploaded Image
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

Example output:

```text
Predicted Fruit: Apple
Confidence: 97.2%
```

---

## 7.2 Multi-Sensor E-Nose

The hardware will contain multiple gas sensors.

The sensors will detect changes in gases/VOCs released by fruits during ripening and spoilage.

The system will:

* Collect sensor readings
* Record readings against time
* Display real-time sensor values
* Store readings
* Preprocess the readings
* Send them to the ML model

Example:

| Sensor   | Reading |
| -------- | ------: |
| Sensor 1 |     245 |
| Sensor 2 |     382 |
| Sensor 3 |     198 |
| Sensor 4 |     421 |
| Sensor 5 |     315 |

The exact sensor configuration can evolve during hardware development.

---

# 8. Sensor Data Processing

Raw sensor readings cannot directly be assumed to represent useful ML features.

The system will therefore implement preprocessing such as:

### Data Cleaning

* Missing-value handling
* Noise filtering
* Outlier detection

### Normalization

Sensor values may have different ranges.

For example:

```text
Sensor 1 → 100–500
Sensor 2 → 0–1023
Sensor 3 → 200–800
```

Normalization converts these values into a comparable scale.

### Feature Extraction

Potential features include:

* Mean
* Maximum
* Minimum
* Standard deviation
* Sensor response
* Rate of change
* Stabilized sensor value
* Response/recovery characteristics

---

# 9. Freshness Classification

The processed sensor data will be provided to a machine-learning model.

Conceptually:

```text
Multi-Sensor Readings
        ↓
Data Preprocessing
        ↓
Feature Extraction
        ↓
ML Model
        ↓
Freshness Prediction
```

Possible classes:

```text
Fresh
↓
Moderately Fresh
↓
Spoiled
```

The exact classes can be finalized according to the available dataset and experimental results.

---

# 10. Combined Analysis

One of the important features of the proposed system is that **fruit identification and freshness analysis are separate but complementary modules**.

### Image Model

Answers:

> **"What fruit is this?"**

### E-Nose Model

Answers:

> **"What is the freshness condition of this fruit?"**

Therefore:

```text
             Fruit Sample
                  │
        ┌─────────┴─────────┐
        ↓                   ↓
   Camera/Image        E-Nose Sensors
        ↓                   ↓
   CNN Model          Sensor Processing
        ↓                   ↓
 Fruit Identification   ML Model
        │                   │
        └─────────┬─────────┘
                  ↓
          Final Analysis
                  ↓
          Dashboard Output
```

---

# 11. Dashboard

The system will provide a web-based dashboard for interacting with the complete system.

### Dashboard Features

#### 1. Overview

Display:

* Total samples analyzed
* Fresh samples
* Spoiled samples
* Fruit categories
* Recent analyses

#### 2. Fruit Identification

Display:

* Uploaded image
* Predicted fruit
* Confidence score

#### 3. E-Nose Analysis

Display:

* Live sensor readings
* Sensor-wise graphs
* Historical readings
* Sensor response curves

#### 4. Freshness Prediction

Display:

* Freshness category
* Prediction confidence
* Model result

#### 5. Analysis History

Store:

```text
Sample ID
Date/Time
Fruit Type
Sensor Readings
Freshness Result
Prediction Confidence
```

#### 6. Dataset Management

Allow authorized users to:

* Upload datasets
* View datasets
* Manage image samples
* Manage sensor readings
* Prepare data for training

#### 7. Model Management

Potential future functionality:

* Upload trained model
* Select model version
* View model performance
* Retrain model
* Compare model versions

---

# 12. Dataset Requirements

The project requires two major categories of data.

### Dataset 1 — Fruit Images

Used for:

> **Fruit identification**

Example:

```text
dataset/
├── Apple/
├── Banana/
├── Orange/
├── Mango/
└── ...
```

Images will undergo preprocessing such as:

* Resizing
* Normalization
* Augmentation where appropriate
* Train/validation/test splitting

---

### Dataset 2 — E-Nose Sensor Data

Used for:

> **Freshness classification**

Example:

| Sample | Fruit  |  S1 |  S2 |  S3 |  S4 | Label   |
| ------ | ------ | --: | --: | --: | --: | ------- |
| 001    | Banana | 235 | 421 | 198 | 321 | Fresh   |
| 002    | Banana | 280 | 465 | 231 | 390 | Fresh   |
| 003    | Banana | 450 | 620 | 390 | 580 | Spoiled |

The project will keep **image data and sensor-reading data as separate datasets**, while linking them through sample IDs when combined analysis is required.

---

# 13. Machine Learning Architecture

## Image Model

The proposed image model is:

**EfficientNet-B0**

Basic flow:

```text
Input Image
   ↓
224 × 224 × 3
   ↓
EfficientNet-B0
   ↓
Feature Extraction
   ↓
Classification Layer
   ↓
Softmax
   ↓
Fruit Class
```

EfficientNet-B0 is selected because it provides a good balance between:

* Accuracy
* Model size
* Computational requirements
* Inference speed

---

## E-Nose Model

The exact model will depend on the quality and size of the collected sensor dataset.

Possible models include:

* Random Forest
* XGBoost
* SVM
* CatBoost
* Neural Network

The final model will be selected based on validation performance rather than assuming one model is best beforehand.

---

# 14. System Architecture

```text
                     ┌─────────────────┐
                     │   Fruit Sample  │
                     └────────┬────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
       ┌─────────────────┐         ┌─────────────────┐
       │     Camera      │         │   E-Nose Unit   │
       └────────┬────────┘         └────────┬────────┘
                │                           │
                ▼                           ▼
       ┌─────────────────┐         ┌─────────────────┐
       │ Image Processing│         │ Sensor Reading  │
       └────────┬────────┘         └────────┬────────┘
                │                           │
                ▼                           ▼
       ┌─────────────────┐         ┌─────────────────┐
       │ EfficientNet-B0 │         │ Data Processing │
       └────────┬────────┘         └────────┬────────┘
                │                           │
                ▼                           ▼
       ┌─────────────────┐         ┌─────────────────┐
       │ Fruit Class     │         │ ML Classifier   │
       └────────┬────────┘         └────────┬────────┘
                │                           │
                └─────────────┬─────────────┘
                              ▼
                    ┌───────────────────┐
                    │ Analysis Engine   │
                    └─────────┬─────────┘
                              ▼
                    ┌───────────────────┐
                    │     Dashboard     │
                    └───────────────────┘
```

---

# 15. Functional Requirements

| ID    | Requirement                                        |
| ----- | -------------------------------------------------- |
| FR-01 | System shall accept fruit images                   |
| FR-02 | System shall preprocess input images               |
| FR-03 | System shall identify fruit category               |
| FR-04 | System shall display prediction confidence         |
| FR-05 | System shall collect multi-sensor readings         |
| FR-06 | System shall preprocess sensor data                |
| FR-07 | System shall classify freshness                    |
| FR-08 | System shall display sensor readings               |
| FR-09 | System shall store analysis results                |
| FR-10 | System shall provide analysis history              |
| FR-11 | System shall support dataset management            |
| FR-12 | System shall display graphical sensor analysis     |
| FR-13 | System shall provide model performance information |

---

# 16. Non-Functional Requirements

### Performance

* Image prediction should be reasonably fast.
* Dashboard should respond without unnecessary delays.
* Sensor readings should be processed reliably.

### Scalability

The architecture should allow:

* Additional fruit categories
* Additional sensors
* Larger datasets
* Improved ML models

### Reliability

The system should:

* Handle missing sensor readings
* Validate uploaded images
* Prevent invalid dataset entries
* Maintain consistent preprocessing

### Usability

The interface should be simple enough that a user does not need ML knowledge to perform an analysis.

---

# 17. Technology Stack

### AI/ML

* Python
* TensorFlow/Keras or PyTorch
* Scikit-learn
* EfficientNet-B0
* Machine-learning classifiers

### Computer Vision

* OpenCV
* Image preprocessing
* Data augmentation

### Hardware

* Multi-gas sensor array
* Microcontroller
* Camera
* Controlled sensing chamber

### Backend

Possible:

* Python
* FastAPI/Flask

### Database / Storage

Possible:

* PostgreSQL / MongoDB
* Cloud storage
* Google Drive for dataset storage during development

### Frontend

* React / Next.js or the selected dashboard framework

---

# 18. User Flow

```text
1. User starts analysis
          ↓
2. Fruit sample is placed
          ↓
3. Camera captures image
          ↓
4. CNN identifies fruit
          ↓
5. E-Nose collects sensor readings
          ↓
6. Sensor data is preprocessed
          ↓
7. ML model predicts freshness
          ↓
8. Results are combined
          ↓
9. Dashboard displays results
          ↓
10. Result is stored in history
```

---

# 19. Example Final Output

The user should see something similar to:

```text
-----------------------------------
       FRUIT ANALYSIS RESULT
-----------------------------------

Fruit Detected:
BANANA

Identification Confidence:
96.8%

Freshness:
FRESH

Freshness Confidence:
92.4%

Sensor Analysis:
S1 ██████████
S2 ███████
S3 █████████
S4 ██████

Status:
Suitable for consumption / further handling
-----------------------------------
```

For the academic prototype, the wording should be framed as a **model prediction**, not as a certified food-safety determination.

---

# 20. Project Scope

### Included in Current Project

* Fruit image dataset
* CNN-based fruit identification
* Multi-sensor E-Nose prototype
* Sensor-data collection
* Sensor preprocessing
* ML-based freshness classification
* Web dashboard
* Dataset management
* Prediction history
* Visualization of sensor readings

### Future Scope

* Portable E-Nose hardware
* More fruit varieties
* Larger real-world sensor dataset
* Edge/embedded inference
* Mobile application
* Cloud-based monitoring
* Automated storage-condition monitoring
* Improved sensor calibration
* Multimodal model combining image + E-Nose features directly

---

# 21. Success Criteria

The project will be considered successful when the prototype can:

1. **Correctly identify supported fruit categories from images.**
2. **Successfully collect readings from the multi-sensor E-Nose.**
3. **Process and normalize sensor data.**
4. **Classify freshness categories using a trained ML model.**
5. **Display both results through a single dashboard.**
6. **Store and retrieve analysis results.**
7. Demonstrate measurable model performance using appropriate evaluation metrics.

For the ML models, evaluation should include metrics such as:

* Accuracy
* Precision
* Recall
* F1-score
* Confusion matrix

---

# 22. Key Differentiator

The main differentiator of this project is the **combination of two sensing modalities**:

> **Computer Vision + Electronic Nose + Machine Learning**

Instead of relying only on appearance:

```text
Traditional approach
Fruit → Human → Visual decision
```

our proposed system is:

```text
                    ┌→ Image → CNN → Fruit Type
Fruit Sample ───────┤
                    └→ E-Nose → ML → Freshness
                             
                     ↓
               Intelligent Analysis
                     ↓
                  Dashboard
```

This makes the project more than simply a **fruit image-classification system**. It is an **AI-assisted fruit identification and freshness-analysis platform**.

---

## 23. One-Line Product Definition

> **A smart, non-destructive fruit analysis system that combines computer vision and multi-sensor electronic-nose technology with machine learning to identify fruits and estimate their freshness through an integrated dashboard.**

