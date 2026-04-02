"""
retrain.py — Retrain all models locally (fixes sklearn version issues)
Run this ONCE: python retrain.py
"""
import pandas as pd, numpy as np, joblib, os, warnings
warnings.filterwarnings('ignore')

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC

BASE = os.path.dirname(os.path.abspath(__file__))

# ── Load data ──────────────────────────────────────────────────────────────
df = pd.read_csv(os.path.join(BASE, 'pima_diabetes.csv'))
features = [c for c in df.columns if c != 'Outcome']
X = df[features].replace(0, np.nan).values
y = df['Outcome'].values

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)

pre = [('imputer', SimpleImputer(strategy='median')),
       ('scaler',  StandardScaler())]

models = {
    'logistic_regression': Pipeline(pre + [
        ('clf', LogisticRegression(C=1.0, max_iter=1000, random_state=42))
    ]),
    'random_forest': Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('clf', RandomForestClassifier(n_estimators=200, max_depth=8,
                                       min_samples_split=5, random_state=42))
    ]),
    'svm': Pipeline(pre + [
        ('clf', SVC(C=1.0, kernel='rbf', probability=True, random_state=42))
    ]),
    'gradient_boosting': Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('clf', GradientBoostingClassifier(n_estimators=150, learning_rate=0.1,
                                            max_depth=4, random_state=42))
    ]),
}

print("\n  Retraining models for your sklearn version...\n")
for name, pipe in models.items():
    pipe.fit(X_train, y_train)
    acc = pipe.score(X_test, y_test)
    path = os.path.join(BASE, f'{name}.pkl')
    joblib.dump(pipe, path)
    print(f"  ✔  {name:<25} accuracy: {acc:.4f}  →  saved")

print("\n  ✅ Done! Now run: python app.py\n")
