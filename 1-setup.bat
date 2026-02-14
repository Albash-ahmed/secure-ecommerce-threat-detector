@echo off
echo ========================================
echo STEP BY STEP SETUP
echo ========================================
echo.

echo Step 1: Installing Backend...
cd /d "%~dp0backend"
echo Current directory: %CD%
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Backend install failed
    pause
    exit /b 1
)
echo Backend installed successfully!
echo.

echo Step 2: Installing Frontend...
cd /d "%~dp0frontend"
echo Current directory: %CD%
call npm install
if errorlevel 1 (
    echo ERROR: Frontend install failed
    pause
    exit /b 1
)
echo Frontend installed successfully!
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Now run: start-servers.bat
echo.
pause
