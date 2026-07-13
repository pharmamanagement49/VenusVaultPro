@echo off
title Venus Vault Pro v1.0 - Auto Installer
color 0A
echo ========================================
echo    VENUS VAULT PRO v1.0 INSTALLER
echo    eSSL Vault Alternative for Baddi
echo ========================================
echo.
echo [1/4] Installing Python packages...
cd backend
pip install -r requirements.txt

echo [2/4] Installing Node packages...
cd ..\frontend
call npm install

echo [3/4] Starting Backend Server...
cd ..\backend
start "Venus Backend - Port 5001" cmd /k "python app.py"

echo [4/4] Starting Frontend...
timeout /t 5
cd ..\frontend
start "Venus Frontend - Port 3001" cmd /k "npm start"

echo.
echo ========================================
echo    INSTALL COMPLETE! 
echo ========================================
echo Login: http://localhost:3001
echo Username: admin
echo Password: admin123
echo.
timeout /t 8
start http://localhost:3001
pause