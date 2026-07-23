@echo off
echo ========================================================
echo Starting Shree Hari Krishi Seva Kendra System...
echo ========================================================

:: Start Flask Backend
start "Flask Backend Server" cmd /k "echo Starting Flask Backend... && .\venv\Scripts\python backend\app.py"

:: Start React Frontend
start "Vite React Frontend" cmd /k "echo Starting React Frontend... && cd frontend && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo Once they are ready:
echo 👉 Open http://localhost:5173 in your web browser.
echo 👉 Log in using admin / admin123
echo.
pause
