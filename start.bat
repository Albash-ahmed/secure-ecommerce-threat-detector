@echo off
echo ========================================
echo SecureShop Platform - Windows Startup
echo ========================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Install Python 3.8+
    pause
    exit /b 1
)

REM Check Node
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Install Node.js 14+
    pause
    exit /b 1
)

echo Starting Backend...
cd /d "%~dp0backend"
start cmd /k "pip install -r requirements.txt && python app.py"

timeout /t 3 /nobreak >nul

echo Starting Frontend...
cd /d "%~dp0frontend"
start cmd /k "npm install && npm start"

echo.
echo ========================================
echo Platform Starting!
echo ========================================
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Admin: admin / Admin@123
echo User:  user / User@456
echo.
echo Close both terminal windows to stop
pause
