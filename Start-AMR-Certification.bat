@echo off
title AMR L1 Operator Certification Platform
cd /d "%~dp0"
echo =====================================================================
echo   AMR L1 OPERATOR CERTIFICATION - INTERACTIVE E-LEARNING PLATFORM
echo =====================================================================
echo.
if not exist "dist\index.html" (
  echo Building frontend bundle...
  call npm run build
  if errorlevel 1 (
    echo Build failed. Please check Node.js and npm installation.
    pause
    exit /b 1
  )
)
echo Starting unified certification server on http://127.0.0.1:4100 ...
echo Demo Operator: operator@amrl1.local / Operator@123
echo Demo Admin:    admin@amrl1.local    / Admin@123
echo.
start "" "http://127.0.0.1:4100"
node backend/server.js
pause
