# 🩺 DiabetAI — Diabetes Risk Prediction Web App

A full-stack web application for diabetes risk prediction using 4 trained ML models.

**Author:** Bhagavathy S · B.Tech CSE · Amrita Vishwa Vidyapeetham, Nagercoil

---

## 🚀 Quick Start (Windows)

**Just double-click `run_app.bat`** — it installs dependencies and starts the server automatically.

Then open your browser and go to: **http://localhost:5000**

---

## 🚀 Quick Start (Mac / Linux)

```bash
chmod +x run_app.sh
./run_app.sh
```

Then open: **http://localhost:5000**

---

## 📁 Project Structure

```
diabetes_app/
├── backend/
│   ├── app.py                     # Flask API server
│   ├── pima_diabetes.csv          # Training dataset
│   ├── logistic_regression.pkl    # Trained model
│   ├── random_forest.pkl          # Trained model
│   ├── svm.pkl                    # Trained model
│   └── gradient_boosting.pkl      # Trained model
│
├── frontend/
│   ├── index.html                 # Main UI page
│   ├── css/style.css              # Styling
│   └── js/app.js                  # Frontend logic
│
├── requirements.txt               # Python dependencies
├── run_app.bat                    # Windows one-click launcher
├── run_app.sh                     # Mac/Linux launcher
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `GET /` | GET | Serves the web app UI |
| `POST /api/predict` | POST | Run prediction for a patient |
| `GET /api/stats` | GET | Dataset and model statistics |
| `GET /api/health` | GET | Server health check |

### Example API call

```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "Pregnancies": 6,
    "Glucose": 148,
    "BloodPressure": 72,
    "SkinThickness": 35,
    "Insulin": 0,
    "BMI": 33.6,
    "DiabetesPedigreeFunction": 0.627,
    "Age": 50
  }'
```

---

## 🤖 ML Models

| Model | ROC-AUC | Test Accuracy |
|---|---|---|
| Logistic Regression | 0.9189 | 84.4% |
| Random Forest | 0.8996 | 81.2% |
| SVM (RBF) | 0.8981 | 85.1% |
| Gradient Boosting | 0.8902 | 79.9% |

---

## 🛠 Tech Stack

**Backend:** Python · Flask · scikit-learn · pandas · joblib  
**Frontend:** HTML5 · CSS3 · Vanilla JavaScript · Google Fonts (Syne + DM Sans)

---

## ⚕️ Disclaimer

This application is for **educational purposes only**.  
It is not validated for clinical use. Always consult a licensed medical professional.
