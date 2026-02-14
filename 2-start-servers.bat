@echo off
echo ========================================
echo Starting Servers
echo ========================================
echo.

echo Starting Backend on http://localhost:5000
cd /d "%~dp0backend"
start "Backend Server" cmd /k python app.py

timeout /t 3 /nobreak >nul

echo Starting Frontend on http://localhost:3000
cd /d "%~dp0frontend"
start "Frontend Server" cmd /k npm start

echo.
echo ========================================
echo Servers Starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Login: admin / Admin@123
echo.
echo Close both windows to stop servers
echo.
pause
