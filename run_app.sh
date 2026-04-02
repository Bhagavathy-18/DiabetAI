#!/bin/bash
echo ""
echo " ========================================="
echo "  DiabetAI - Diabetes Prediction App"
echo " ========================================="
echo ""
echo " [1/2] Installing dependencies..."
pip install -r requirements.txt --quiet
echo " [2/2] Starting backend server..."
echo ""
echo " Open browser at: http://localhost:5000"
echo " Press Ctrl+C to stop."
echo ""
cd backend
python app.py
