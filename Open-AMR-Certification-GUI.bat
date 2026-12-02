@echo off
setlocal
title AMR L1 Operator Certification GUI - Created by Toshit Kumar
cd /d "%~dp0"

echo =====================================================================
echo   AMR L1 OPERATOR CERTIFICATION - INTERACTIVE E-LEARNING PLATFORM
echo   Created by Toshit Kumar
echo =====================================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js 22+ from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies for first run...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" (
  echo Building production GUI bundle...
  call npm run build
  if errorlevel 1 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
  )
)

:: Check if server is already listening on port 4100
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 'http://127.0.0.1:4100/api/health'; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  echo Starting AMR L1 Certification Server on http://127.0.0.1:4100 ...
  start "AMR L1 Certification Server (Created by Toshit Kumar)" /min cmd /c "cd /d \"%~dp0\" && node backend\server.js"
  timeout /t 2 /nobreak >nul
) else (
  echo Server already running on http://127.0.0.1:4100
)

echo Opening AMR L1 Operator Certification GUI...
echo Demo Operator: operator@amrl1.local / Operator@123
echo Demo Admin:    admin@amrl1.local    / Admin@123

:: Launch directly in standalone App GUI window (Chrome or Edge), fallback to default browser
set "URL=http://127.0.0.1:4100"
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=%URL%
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app=%URL%
) else if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=%URL%
) else if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app=%URL%
) else (
  start "" "%URL%"
)

exit /b 0
