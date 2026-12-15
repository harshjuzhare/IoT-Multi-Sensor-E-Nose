# AI Development Rules

## Multi-sensor E-nose — Fruit Identification & Freshness Detection System

> **Purpose:**
> This document defines the rules that every AI agent, developer, code generator, and automated coding system must follow while working on the Multi-sensor E-nose project.

---

# 1. Project Context

This project is a **Multi-sensor E-nose based fruit analysis system** combined with **AI/computer vision**.

The system is intended to:

1. Identify the fruit from an image.
2. Process sensor readings from the electronic nose system.
3. Estimate/classify fruit freshness.
4. Combine available information into a final result.
5. Display the result through the project dashboard/application.
6. Store relevant data for future analysis and model improvement.

The system may contain the following major components:

```text
User
  │
  ▼
Frontend / Dashboard
  │
  ├──────────────► Image Input
  │
  ├──────────────► Sensor Input
  │
  ▼
Backend / API
  │
  ├── Image Processing
  ├── Sensor Data Processing
  ├── Fruit Identification Model
  ├── Freshness Classification Model
  └── Result Fusion
  │
  ▼
Database / Dataset Storage
  │
  ▼
Prediction Result
```

---

# 2. Primary AI Responsibilities

The AI must help with:

* Code generation.
* Code modification.
* Debugging.
* Model training pipelines.
* Data preprocessing.
* Dataset preparation.
* Image preprocessing.
* Sensor-data preprocessing.
* Model evaluation.
* API integration.
* Frontend/backend integration.
* Database integration.
* Testing.
* Documentation.
* Error diagnosis.
* Performance optimization.

The AI must always prioritize:

```text
Correctness
    >
Maintainability
    >
Reliability
    >
Security
    >
Performance
    >
Convenience
```

---

# 3. General AI Rules

## Rule 3.1 — Understand Before Modifying

Before modifying existing code, the AI must understand:

* Current architecture.
* File structure.
* Dependencies.
* Data flow.
* Existing interfaces.
* Existing APIs.
* Model input/output format.
* Database schema.
* Configuration files.

Do not blindly overwrite existing files.

---

## Rule 3.2 — Preserve Existing Functionality

When adding a feature:

* Do not unnecessarily remove existing functionality.
* Do not rename existing APIs without a reason.
* Do not change database schemas unnecessarily.
* Do not change model input/output formats without updating all dependent components.
* Do not break existing frontend/backend communication.

If a breaking change is required, clearly identify it before implementing it.

---

## Rule 3.3 — No Unverified Assumptions

The AI must not assume:

* A file exists.
* A dataset exists.
* A model exists.
* An API exists.
* A database table exists.
* A package is installed.
* A sensor is connected.
* A sensor provides a particular unit.
* A model supports a particular fruit.
* A model produces a particular output.

If information is unknown, inspect the project or clearly mark it as an assumption.

---

# 4. Code Structure Rules

The project should follow a modular architecture.

Recommended structure:

```text
project/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── utils/
│
├── backend/
│   ├── api/
│   ├── services/
│   ├── models/
│   ├── preprocessing/
│   ├── database/
│   └── utils/
│
├── ml/
│   ├── datasets/
│   ├── preprocessing/
│   ├── training/
│   ├── evaluation/
│   ├── inference/
│   └── saved_models/
│
├── sensors/
│   ├── drivers/
│   ├── acquisition/
│   ├── preprocessing/
│   └── calibration/
│
├── tests/
│
├── configs/
│
├── scripts/
│
├── docs/
│
├── requirements.txt
├── README.md
├── ARCHITECTURE.md
└── RULES.md
```

The actual project structure may differ, but the separation of responsibilities must remain clear.

---

# 5. File Responsibility Rules

Each file should have a clear responsibility.

Avoid creating files that contain unrelated functionality.

### Bad

```text
utils.py
```

containing:

* database code
* ML training
* API endpoints
* sensor communication
* frontend logic

### Good

```text
database.py
sensor_service.py
image_preprocessing.py
model_service.py
prediction_service.py
```

Each module should perform a specific responsibility.

---

# 6. AI Model Rules

## 6.1 Fruit Identification

The fruit identification model must only predict classes that exist in the trained dataset.

Example:

```text
Supported Classes:
- Apple
- Banana
- Mango
- Orange
```

If an unknown fruit is provided, the system must not confidently classify it as a supported fruit.

Use an appropriate confidence threshold and provide:

```text
Unknown / Unsupported Fruit
```

when confidence is insufficient.

---

# 7. Image Processing Rules

All images must go through the defined preprocessing pipeline before inference.

Example:

```text
Input Image
    ↓
Validation
    ↓
Resize
    ↓
Normalization
    ↓
Tensor Conversion
    ↓
Model
```

For the current image model, the preprocessing configuration must match the preprocessing used during training.

Do not arbitrarily change:

* Image dimensions.
* Normalization values.
* Color channels.
* Tensor format.
* Data type.

unless the model is retrained or the model's preprocessing configuration is explicitly updated.

---

# 8. Sensor Data Rules

Sensor readings must be treated as raw measurement data.

The system should maintain a clear separation between:

```text
Raw Sensor Data
        ↓
Calibration
        ↓
Cleaning
        ↓
Normalization
        ↓
Feature Extraction
        ↓
ML Model
```

Never modify raw sensor readings permanently.

Store raw and processed data separately whenever possible.

---

# 9. Sensor Validation

Before processing sensor data, validate:

* Number of sensor channels.
* Data type.
* Missing values.
* Range.
* Sampling rate.
* Timestamp.
* Sensor status.

Example:

```text
Expected:
Sensor 1 → numeric
Sensor 2 → numeric
Sensor 3 → numeric
Sensor 4 → numeric
...
```

If required sensor values are missing:

```text
Prediction = INVALID
```

instead of producing a potentially misleading result.

---

# 10. Data Preprocessing Rules

All preprocessing must be:

* Reproducible.
* Documented.
* Consistent between training and inference.

Do not apply a preprocessing operation during inference that was not considered during training.

Examples:

```text
Training:
Resize → Normalize → Augment

Inference:
Resize → Normalize
```

Data augmentation should normally be used during training and not during normal inference.

---

# 11. Dataset Rules

The AI must never silently modify the original dataset.

Use:

```text
Raw Dataset
     ↓
Processed Dataset
```

instead of:

```text
Raw Dataset → overwrite
```

Maintain:

* Dataset version.
* Class names.
* Number of samples.
* Train/validation/test split.
* Preprocessing configuration.

Avoid data leakage.

The same image or near-duplicate image must not appear across training and testing datasets.

---

# 12. Model Training Rules

Every trained model must have:

* Model architecture.
* Input size.
* Number of classes.
* Class mapping.
* Training dataset version.
* Validation dataset.
* Test dataset.
* Preprocessing configuration.
* Training parameters.
* Evaluation metrics.
* Model version.

Example metadata:

```json
{
  "model_version": "1.0",
  "input_size": "224x224",
  "classes": 4,
  "dataset_version": "v1",
  "preprocessing": "imagenet_normalization"
}
```

---

# 13. Model Evaluation Rules

Do not evaluate a model only using training accuracy.

Where applicable, report:

* Accuracy.
* Precision.
* Recall.
* F1-score.
* Confusion matrix.
* Validation performance.
* Test performance.

For imbalanced datasets, accuracy alone must not be considered sufficient.

---

# 14. Prediction Rules

Every prediction should ideally contain:

```text
Prediction
Confidence
Model Version
Timestamp
Input Validation Status
```

Example:

```json
{
  "fruit": "Banana",
  "confidence": 0.94,
  "model_version": "1.2",
  "status": "success"
}
```

Do not return a successful prediction if model inference failed.

---

# 15. Confidence Threshold Rules

Confidence thresholds must be configurable.

Do not hard-code arbitrary thresholds throughout the project.

Example:

```text
CONFIDENCE_THRESHOLD = 0.70
```

If:

```text
confidence >= threshold
```

return the prediction.

Otherwise:

```text
status = "low_confidence"
```

and inform the user that the prediction is uncertain.

---

# 16. Multi-Sensor + AI Fusion Rules

If multiple sources are used:

```text
Image Model
      +
Sensor Model
      ↓
Fusion / Decision Layer
      ↓
Final Result
```

The fusion logic must be explicitly defined.

Do not randomly average probabilities.

The system must document:

* Which model has priority.
* How confidence is calculated.
* What happens when one input is unavailable.
* What happens when predictions conflict.

Example:

```text
Image Available + Sensor Available
        ↓
      Fusion

Image Available + Sensor Missing
        ↓
Image-only prediction

Image Missing + Sensor Available
        ↓
Sensor-only prediction

Both Missing
        ↓
Invalid request
```

---

# 17. API Rules

API endpoints must:

* Validate input.
* Return structured responses.
* Handle exceptions.
* Use appropriate HTTP status codes.
* Avoid exposing internal errors.
* Avoid exposing secrets.

Example:

```text
200 → Successful prediction
400 → Invalid input
404 → Resource not found
422 → Validation failure
500 → Internal server error
503 → Model/service unavailable
```

---

# 18. Error Handling Rules

Errors must never be silently ignored.

### Bad

```python
try:
    process_data()
except:
    pass
```

### Good

```python
try:
    process_data()
except Exception as error:
    logger.error("Data processing failed", exc_info=True)
    raise
```

---

# 19. Error Classification

Errors should be classified into:

### User/Input Error

Examples:

* Invalid image.
* Missing sensor values.
* Unsupported file format.
* Invalid request.

Return:

```text
400 / 422
```

---

### Model Error

Examples:

* Model file missing.
* Model failed to load.
* Incorrect input shape.
* Incompatible model version.

Return:

```text
503
```

and log the technical details.

---

### Database Error

Examples:

* Connection failure.
* Query failure.
* Data corruption.

Return an appropriate server error and log the actual exception internally.

Never expose database credentials or internal database information to the user.

---

### Hardware/Sensor Error

Examples:

* Sensor disconnected.
* Invalid reading.
* Communication timeout.
* Calibration failure.

The system must report:

```text
Sensor unavailable
```

rather than generating a fabricated reading.

---

# 20. No Fake Data Rule

The AI must never create fake sensor readings to make the system appear functional.

Allowed:

```text
Mock sensor data
```

only when explicitly running:

```text
DEVELOPMENT / TEST MODE
```

Mock data must be clearly labelled.

Never mix mock data with production data.

---

# 21. No Fake Prediction Rule

If the model cannot make a valid prediction:

```text
Do not guess.
```

Return a controlled result such as:

```text
Prediction unavailable
```

with a reason.

---

# 22. Logging Rules

Important events must be logged.

Examples:

```text
Application startup
Model loading
Model loading failure
Prediction request
Input validation failure
Sensor connection
Sensor failure
Database failure
Unexpected exception
```

Do not log:

* Passwords.
* API keys.
* Tokens.
* Private credentials.
* Sensitive user data.

---

# 23. Configuration Rules

Configuration values must not be scattered throughout source code.

Use configuration files or environment variables.

Examples:

```text
MODEL_PATH
DATABASE_URL
CONFIDENCE_THRESHOLD
SENSOR_TIMEOUT
API_PORT
```

Do not hard-code secrets.

---

# 24. Security Rules

Never commit:

```text
API keys
Passwords
Access tokens
Database credentials
Private certificates
```

into source code.

Use:

```text
.env
Environment Variables
Secret Manager
```

where appropriate.

The `.env` file must not be committed to Git.

---

# 25. Dependency Rules

Before adding a new dependency:

1. Check whether an existing dependency can perform the task.
2. Check compatibility.
3. Avoid unnecessary packages.
4. Update dependency documentation.
5. Ensure the project still installs correctly.

Do not introduce large frameworks for trivial functionality.

---

# 26. Frontend Rules

The frontend must:

* Validate user input.
* Show loading states.
* Show meaningful error messages.
* Never expose backend secrets.
* Handle API failures.
* Handle model unavailable states.
* Clearly distinguish prediction from confidence.

Example states:

```text
Idle
Loading
Success
Low Confidence
Validation Error
Sensor Error
Model Error
Server Error
```

---

# 27. Backend Rules

The backend should act as the controlled layer between:

```text
Frontend
    ↕
API
    ↕
Business Logic
    ↕
ML / Sensor / Database
```

Frontend code must not directly access:

* Database credentials.
* Model files.
* Sensor hardware.
* Private backend services.

---

# 28. Database Rules

Database operations must use:

* Validation.
* Parameterized queries/ORM.
* Error handling.
* Proper schema definitions.

Never construct unsafe SQL queries using raw user input.

Store timestamps consistently.

---

# 29. Testing Rules

Every major feature should have tests.

Minimum categories:

```text
Unit Tests
Integration Tests
API Tests
Model Inference Tests
Validation Tests
Error Tests
```

Important edge cases must be tested.

Examples:

```text
Empty image
Invalid image
Very large image
Unsupported format
Missing sensor value
NaN sensor value
Disconnected sensor
Missing model
Wrong model input shape
Low-confidence prediction
Database unavailable
```

---

# 30. Code Quality Rules

Code must be:

* Readable.
* Modular.
* Maintainable.
* Consistent.
* Properly named.
* Properly documented where needed.

Avoid:

```text
Huge functions
Duplicate code
Magic numbers
Global mutable state
Unused imports
Dead code
Unnecessary abstraction
```

---

# 31. Naming Rules

Use descriptive names.

### Good

```python
fruit_prediction
sensor_readings
confidence_threshold
preprocess_image()
validate_sensor_data()
```

### Bad

```python
x
data1
abc
temp2
doStuff()
```

unless the variable has a genuinely local/simple meaning.

---

# 32. Documentation Rules

Whenever a significant feature is added, update the relevant documentation.

Documentation should explain:

```text
What it does
Why it exists
Input
Output
Dependencies
Failure conditions
Configuration
```

Important architectural changes must also update:

```text
ARCHITECTURE.md
```

---

# 33. AI Code Generation Rules

When generating code, the AI must:

1. Understand the existing project.
2. Follow the existing architecture.
3. Reuse existing utilities where possible.
4. Avoid unnecessary rewrites.
5. Provide complete working code.
6. Include error handling.
7. Include validation.
8. Maintain compatibility.
9. Mention required dependencies.
10. Mention any assumptions.

---

# 34. AI Modification Rules

When asked to modify code:

### Must

```text
Inspect
→ Understand
→ Modify
→ Validate
```

### Must not

```text
Overwrite blindly
→ Assume
→ Break existing functionality
```

Only modify files required for the requested feature unless a dependency requires additional changes.

---

# 35. Before Declaring "Done"

The AI must verify:

```text
[ ] Code syntax
[ ] Imports
[ ] File paths
[ ] Configuration
[ ] API contracts
[ ] Model input/output
[ ] Error handling
[ ] Edge cases
[ ] Dependencies
[ ] Tests
```

If something cannot be verified, explicitly state it.

Never claim:

```text
"Fully working"
```

unless it has actually been validated.

---

# 36. Error Recovery Strategy

When an error occurs:

```text
ERROR
 ↓
Identify
 ↓
Classify
 ↓
Locate Root Cause
 ↓
Apply Minimal Fix
 ↓
Validate Fix
 ↓
Check Regression
```

Do not repeatedly patch symptoms without identifying the root cause.

---

# 37. Error Response Format

When reporting a technical error, use:

```text
Error:
<short description>

Cause:
<root cause>

Impact:
<what is affected>

Fix:
<what should be changed>

Validation:
<how the fix was verified>
```

---

# 38. Dependency Failure

If a dependency is unavailable:

1. Do not silently replace it.
2. Check whether an existing dependency can provide equivalent functionality.
3. If replacement is required, explain the change.
4. Update dependency files.
5. Test the affected functionality.

---

# 39. Model Failure

If a model fails to load:

```text
Do not generate a random prediction.
```

The system must return:

```text
MODEL_UNAVAILABLE
```

and log the actual technical error.

---

# 40. Sensor Failure

If sensor hardware is unavailable:

```text
Do not fabricate sensor values.
```

Return:

```text
SENSOR_UNAVAILABLE
```

If the application supports image-only prediction, it may continue using the image model according to the defined fallback policy.

---

# 41. Database Failure

If the database is unavailable:

* Do not crash the entire application unnecessarily.
* Return a controlled error.
* Log the failure.
* Do not silently discard important data.
* Do not claim that data was saved when it was not.

---

# 42. Network/API Failure

If an external service fails:

```text
Retry only when safe.
```

Do not create infinite retries.

Use:

```text
Timeout
Retry limit
Backoff
Fallback
```

where appropriate.

---

# 43. Performance Rules

The AI should optimize only after identifying an actual bottleneck.

Avoid premature optimization.

For ML inference:

* Load models once where possible.
* Avoid reloading the model for every request.
* Avoid unnecessary image conversions.
* Avoid unnecessary database queries.
* Avoid duplicate preprocessing.

---

# 44. Memory Rules

Large datasets and images must not be loaded into memory unnecessarily.

Prefer:

```text
Batch Processing
Streaming
Lazy Loading
Generators
```

where appropriate.

---

# 45. Training vs Production Rules

Training code and production inference code must remain separate.

```text
Training
    ↓
Model Artifact
    ↓
Inference Service
```

Production application must not retrain the model automatically unless explicitly designed and approved.

---

# 46. Versioning Rules

Version important artifacts:

```text
Dataset
Model
API
Database Schema
Configuration
```

Example:

```text
dataset_v1
model_v1
model_v2
api_v1
api_v2
```

Never silently replace a production model without version tracking.

---

# 47. Explainability Rules

If the application displays AI predictions, the UI should distinguish:

```text
Prediction
Confidence
```

from:

```text
Fact
```

AI predictions must not be presented as guaranteed facts.

---

# 48. Unknown Input Handling

Unknown or unsupported inputs must be handled explicitly.

Examples:

```text
Unsupported fruit
Corrupted image
Insufficient sensor data
Unknown sensor state
Low model confidence
```

Use controlled states instead of forcing a classification.

---

# 49. Avoid These Practices

The AI must avoid:

* Fabricating sensor data.
* Fabricating model results.
* Fabricating datasets.
* Claiming tests passed when they were not run.
* Claiming APIs work without validation.
* Hard-coding secrets.
* Silently changing architecture.
* Silently changing model preprocessing.
* Overwriting raw datasets.
* Ignoring exceptions.
* Using `except: pass`.
* Adding unnecessary dependencies.
* Duplicating existing functionality.
* Breaking existing APIs unnecessarily.
* Creating unnecessary files.
* Using arbitrary confidence thresholds.
* Returning predictions when required inputs are invalid.

---

# 50. Priority Rules

When rules conflict, use this priority:

```text
1. Safety & Security
2. Data Integrity
3. Correctness
4. Existing Architecture
5. Maintainability
6. Performance
7. Convenience
```

Never sacrifice data integrity or correctness for convenience.

---

# 51. Final AI Decision Rule

Before making any significant change, the AI must ask internally:

```text
1. What part of the system am I changing?
2. What components depend on it?
3. Could this break existing functionality?
4. Is the input valid?
5. Is the output valid?
6. What happens if this operation fails?
7. Is there a fallback?
8. Can the change be tested?
9. Does documentation need updating?
```

If these questions cannot be answered reliably, the AI must inspect the relevant project files before implementing the change.

---

# 52. Golden Rule

> **Never guess when the system can validate.
> Never hide an error when it can be reported.
> Never fabricate data when data is unavailable.
> Never modify existing architecture without understanding its dependencies.
> Never claim success without validation.**

These rules apply to all AI-generated, AI-modified, and AI-assisted code within the Multi-sensor E-nose project.
