# Project Memory & Change Log

> **Purpose:**
> This file maintains the historical memory of the **Multi-sensor E-Nose** project.
> Every important change, bug fix, model modification, dataset modification, architecture change, UI change, and AI-related decision must be recorded here.
>
> **Rule:** Future AI agents/developers must read this file before modifying an existing feature or architecture.

---

# 1. Project Identity

**Project:** Multi-sensor E-Nose
**Type:** AI/ML + Electronic Nose + Fruit Identification/Freshness Analysis
**Platform:** Web-based project
**Primary AI Components:**

* Computer Vision for fruit identification
* E-Nose sensor data processing
* Machine Learning/Deep Learning for classification
* Future possibility of combining image + sensor information

---

# 2. Current Project Direction

The project is designed around two major data sources:

### 2.1 Fruit Image

Used for:

* Fruit identification
* Image-based classification
* Potential visual freshness analysis

The image model is intended to work with fruit images supplied by the user.

### 2.2 E-Nose Sensor Data

Used for:

* Gas/sensor-based fruit analysis
* Freshness-related classification
* Detecting patterns that cannot be obtained from images alone

> Sensor readings and image information should remain logically separated unless a deliberate multimodal model is implemented.

---

# 3. AI / ML History

## 3.1 Image Classification Model

### Current/Planned Model

**EfficientNet-B0**

Reason:

* Good accuracy-to-computation ratio
* Suitable for image classification
* Smaller than many larger CNN architectures
* Appropriate for the project's hardware/software constraints

### Input Size

Current standard:

**224 × 224 pixels**

Reason:

* Standard input resolution supported by EfficientNet-B0 pipelines
* Provides a reasonable balance between image information and computational cost
* Keeps training/inference relatively efficient

### Important Rule

Do not randomly change the input resolution.

If the input resolution is changed, evaluate:

* Accuracy
* Training time
* GPU/CPU memory usage
* Inference time
* Overfitting/underfitting
* Dataset preprocessing consistency

---

# 4. Model Architecture Notes

## EfficientNet-B0

EfficientNet-B0 uses:

* Convolutional layers
* MBConv blocks
* Depthwise separable convolution
* Batch normalization
* Activation functions
* Squeeze-and-Excitation mechanisms
* Global average pooling
* Final classification layer

### MBConv

MBConv = Mobile Inverted Bottleneck Convolution.

It is an important building block of EfficientNet and should not be replaced without understanding its effect on:

* Parameter count
* FLOPs
* Accuracy
* Model size

---

# 5. Activation Function History

### Softmax

Softmax is used for converting final classification logits into class probabilities for a multi-class classification problem.

Example concept:

```text
Model Output
     ↓
Logits
     ↓
Softmax
     ↓
Class Probabilities
```

Do not confuse Softmax with a general hidden-layer activation function.

---

# 6. Dataset History

## 6.1 Fruit Image Dataset

The project uses publicly available fruit image datasets as the starting point.

One relevant dataset explored:

**Fruit Images for Object Detection**

Purpose:

* Fruit identification
* Image classification/object-related experimentation

The dataset is intended for image-based fruit recognition, not direct E-Nose sensor reading prediction.

---

## 6.2 Dataset Processing

Raw datasets should not be directly treated as the final project dataset.

Expected preprocessing:

```text
Raw Dataset
    ↓
Inspect Dataset
    ↓
Remove unnecessary data
    ↓
Normalize / preprocess
    ↓
Clean labels
    ↓
Check duplicates
    ↓
Create project-specific dataset
    ↓
Train / validation / test split
```

### Dataset Rules

Before training:

* Verify class labels
* Check corrupted images
* Check duplicate images
* Check class imbalance
* Normalize images according to the selected model pipeline
* Keep training/validation/test data separated
* Never allow test data leakage into training

---

# 7. Kaggle Dataset Research History

Several Kaggle resources were investigated for the project.

### Fruit Image Dataset

Used for:

* Fruit identification
* Image classification

### Food Freshness / E-Nose Dataset

A Kaggle dataset related to:

* Food freshness
* Electronic nose data
* Sensor readings

Potential use:

* Understanding sensor-based freshness classification
* Training/testing ML pipelines
* Dataset structure reference

### E-Nose Fruit Classification Notebook

A Kaggle notebook using E-Nose data and machine learning was investigated as a reference.

It may be used for:

* Understanding preprocessing
* Understanding feature engineering
* Understanding classification approaches

> Reference notebooks must not be copied blindly. Their preprocessing, labels, sensors, and target variables must be verified before integration.

---

# 8. Sensor History

## Ethylene Sensor

Ethylene sensing was investigated because ethylene is relevant to fruit ripening.

### Important Decision

The project should not depend on an excessively expensive ethylene sensor if a practical alternative can provide useful information.

Alternative sensor research was performed because of cost constraints.

### Future Rule

Any replacement sensor must be evaluated based on:

* Gas sensitivity
* Selectivity
* Detection range
* Response time
* Recovery time
* Availability
* Cost
* Calibration requirements
* Compatibility with the selected microcontroller

Do not replace a sensor only because it is cheaper.

---

# 9. Storage / Database History

Google Drive/cloud storage was considered because of the available storage capacity.

Important distinction:

### Dataset Storage

Large datasets can be stored in cloud storage.

### Application Database

Application metadata should not automatically be stored as raw files in Google Drive.

Future implementation should clearly separate:

```text
Dataset Storage
       +
Application Database
       +
Model Storage
       +
User/Application Data
```

---

# 10. Dashboard History

A dashboard and training-related UI have already been explored/built during the project development.

The dashboard is intended to provide project-level visibility into:

* Dataset information
* Model information
* Training information
* Predictions
* System status

The UI should remain consistent with `design.md`.

---

# 11. Architecture History

The project architecture has been documented separately in:

```text
architecture.md
```

Before changing:

* Folder structure
* API flow
* ML pipeline
* Frontend/backend communication
* Dataset pipeline
* Model pipeline

Read `architecture.md` first.

---

# 12. Product Requirements History

Project requirements are documented in:

```text
PRD.md
```

Before adding a major feature:

1. Check whether it exists in PRD.
2. Determine whether it supports the project goal.
3. Avoid adding unnecessary features.
4. Update the PRD if the project's actual scope changes.

---

# 13. Design System History

Visual design decisions are documented in:

```text
design.md
```

This includes:

* Primary colors
* Secondary colors
* Typography
* Fonts
* Component styles
* Overall visual language

Do not introduce arbitrary colors, fonts, spacing, or component styles without checking `design.md`.

---

# 14. AI Rules History

AI behavior and project-specific implementation rules are documented in:

```text
rules.md
```

AI agents must read `rules.md` before making significant project changes.

---

# 15. Task / Development Phase History

Development phases and project tasks are documented in:

```text
task.md
```

Use `task.md` to understand:

* Current phase
* Completed phases
* Pending tasks
* Developm
