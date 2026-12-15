# IoT Enabled Multi-Sensor Electronic Nose with Explainable AI

### Sustainable Fruit Safety Monitoring System

An IoT-based smart fruit monitoring system that combines multiple gas and environmental sensors with Artificial Intelligence to analyze fruit quality, estimate ripeness, and support sustainable fruit safety monitoring.

---

## Project Overview

The IoT Enabled Multi-Sensor Electronic Nose is designed to monitor fruit quality using multiple sensors and AI-based analysis.

The system collects environmental and gas sensor readings and uses machine learning and image-based analysis to assess fruit ripeness and quality.

A web-based dashboard provides monitoring, analytics, and visualization of the collected information.

## Key Features

- Multi-sensor data acquisition.
- IoT-based monitoring using ESP32.
- Gas and environmental parameter monitoring.
- AI-based fruit classification.
- Image preprocessing and prediction.
- Explainable AI integration.
- Real-time monitoring dashboard.
- Fruit ripeness assessment.
- Data visualization and analytics.

## Technologies Used

### Hardware
- ESP32
- BME680
- MQ-3
- MQ-135
- TCS3200

### Machine Learning
- Python
- PyTorch
- NumPy
- OpenCV
- Image Preprocessing

### Backend
- Python
- FastAPI / Flask (as implemented)
- REST API

### Frontend
- React
- TypeScript
- Vite
- CSS

### Tools
- Visual Studio Code
- Git
- GitHub

## Project Architecture

```text
       Fruit Sample
            |
            v
    Multi-Sensor System
            |
            v
      ESP32 Controller
            |
            v
      Data Collection
            |
            v
       Backend API
            |
       +----+----+
       |         |
       v         v
   ML Model   Sensor Data
       |         |
       +----+----+
            |
            v
      AI Analysis
            |
            v
      Web Dashboard
            |
            v
   Fruit Quality Monitoring
```

## Repository Structure

```text
IoT-Multi-Sensor-E-Nose/
│
├── DOCUMENTS/       # Project documentation
├── ML/              # Machine learning scripts
├── backend/         # Backend API and model
├── frontend/        # React dashboard
├── README.md
└── .gitignore
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/harshjuzhare/IoT-Multi-Sensor-E-Nose.git

cd IoT-Multi-Sensor-E-Nose
```

### 2. Backend Setup

```bash
cd backend

pip install -r requirements.txt
```

Run backend using the configured entry point:

```bash
python app.py
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

### 4. Machine Learning Setup

Install the required Python libraries according to the ML scripts and run the appropriate training or prediction script.

## Applications

- Fruit ripeness monitoring.
- Post-harvest fruit quality assessment.
- Food quality monitoring.
- Cold storage monitoring.
- Agricultural quality management.
- Food supply chain monitoring.

## Future Scope

- Integration with additional gas sensors.
- Improved real-time IoT communication.
- Expansion to more fruit varieties.
- Improved AI model accuracy.
- Cloud-based monitoring and analytics.
- Mobile application integration.

## Contributors

**Harsh Juzhare**

B.Tech Engineering Student

Project: IoT Enabled Multi-Sensor Electronic Nose with Explainable AI for Sustainable Fruit Safety Monitoring

---

## License

Add an appropriate open-source license after deciding how you want others to use and distribute this project.