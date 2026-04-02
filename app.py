"""
Diabetes Prediction App — Flask Backend
Author: Bhagavathy S
Run: python app.py
API: http://localhost:5000
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import joblib, os, numpy as np, pandas as pd, warnings
warnings.filterwarnings('ignore')

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))

# ── Load models ────────────────────────────────────────────────────────────
MODELS = {}
MODEL_FILES = {
    'Logistic Regression': 'logistic_regression.pkl',
    'Random Forest':       'random_forest.pkl',
    'SVM':                 'svm.pkl',
    'Gradient Boosting':   'gradient_boosting.pkl',
}
for name, fname in MODEL_FILES.items():
    path = os.path.join(BASE, fname)
    if os.path.exists(path):
        MODELS[name] = joblib.load(path)
        print(f"  ✔ Loaded: {name}")
    else:
        print(f"  ✗ Missing: {fname}")

FEATURES = ['Pregnancies','Glucose','BloodPressure','SkinThickness',
            'Insulin','BMI','DiabetesPedigreeFunction','Age']

NORMAL_RANGES = {
    'Pregnancies':             (0, 17,  'count'),
    'Glucose':                 (70, 140, 'mg/dL'),
    'BloodPressure':           (60, 90,  'mm Hg'),
    'SkinThickness':           (10, 40,  'mm'),
    'Insulin':                 (16, 166, 'mu U/ml'),
    'BMI':                     (18.5, 24.9, 'kg/m²'),
    'DiabetesPedigreeFunction':(0.0, 1.0,  'score'),
    'Age':                     (21, 81,  'years'),
}

MODEL_COLORS = {
    'Logistic Regression': '#3B82F6',
    'Random Forest':       '#10B981',
    'SVM':                 '#8B5CF6',
    'Gradient Boosting':   '#F59E0B',
}

MODEL_AUC = {
    'Logistic Regression': 0.9189,
    'Random Forest':       0.8996,
    'SVM':                 0.8981,
    'Gradient Boosting':   0.8902,
}

# ── Routes ─────────────────────────────────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        patient = {f: float(data.get(f, 0)) for f in FEATURES}
        X = pd.DataFrame([patient])[FEATURES].values

        predictions = []
        risk_scores  = []

        for name, model in MODELS.items():
            label = int(model.predict(X)[0])
            proba = float(model.predict_proba(X)[0][1])
            risk_scores.append(proba)
            predictions.append({
                'model':    name,
                'label':    label,
                'risk':     round(proba * 100, 1),
                'result':   'Diabetic' if label == 1 else 'No Diabetes',
                'color':    MODEL_COLORS[name],
                'auc':      MODEL_AUC[name],
            })

        votes     = sum(1 for p in predictions if p['label'] == 1)
        avg_risk  = round(np.mean(risk_scores) * 100, 1)
        final     = 1 if votes >= 3 else 0
        risk_level = ('High' if avg_risk >= 65 else
                      'Moderate' if avg_risk >= 35 else 'Low')

        # Feature flags
        flags = []
        for feat, val in patient.items():
            lo, hi, unit = NORMAL_RANGES[feat]
            if feat == 'Pregnancies': continue
            if val < lo:
                flags.append({'feature': feat, 'value': val, 'unit': unit,
                               'status': 'low',  'normal': f'{lo}–{hi}'})
            elif val > hi:
                flags.append({'feature': feat, 'value': val, 'unit': unit,
                               'status': 'high', 'normal': f'{lo}–{hi}'})

        return jsonify({
            'success':    True,
            'predictions': predictions,
            'ensemble': {
                'label':      final,
                'votes':      votes,
                'avg_risk':   avg_risk,
                'risk_level': risk_level,
                'verdict':    'Diabetic' if final == 1 else 'No Diabetes',
            },
            'flags': flags,
            'patient': patient,
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400


@app.route('/api/stats', methods=['GET'])
def stats():
    """Dataset & model stats for the dashboard"""
    try:
        df = pd.read_csv(os.path.join(BASE, 'pima_diabetes.csv'))
        return jsonify({
            'total_patients': len(df),
            'diabetic':       int(df['Outcome'].sum()),
            'non_diabetic':   int((df['Outcome'] == 0).sum()),
            'avg_glucose':    round(df['Glucose'].mean(), 1),
            'avg_bmi':        round(df['BMI'].mean(), 1),
            'avg_age':        round(df['Age'].mean(), 1),
            'models': [
                {'name': n, 'auc': a, 'color': MODEL_COLORS[n]}
                for n, a in MODEL_AUC.items()
            ],
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'models_loaded': len(MODELS)})


if __name__ == '__main__':
    print("\n" + "="*45)
    print("  🩺 Diabetes Prediction App — Backend")
    print("="*45)
    print(f"  Models loaded : {len(MODELS)}/4")
    print(f"  Open browser  : http://localhost:5000")
    print("="*45 + "\n")
    app.run(debug=True, port=5000)
