@echo off
setlocal
title Diploma OS Studio

echo.
echo   Diploma OS Studio
echo   -----------------

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo.
  echo   Node.js is required (free, 1-minute install).
  echo   Opening https://nodejs.org ...
  start "" "https://nodejs.org"
  echo.
  echo   After installing Node.js, double-click Zazeni_Diploma_OS.bat again.
  pause
  exit /b 1
)

cd /d "%~dp0studio"

if not exist "node_modules" (
  echo   First-time setup: installing local packages...
  if exist "dist" (
    call npm install --omit=dev --no-audit --no-fund
  ) else (
    call npm install --no-audit --no-fund
    call npm run build
  )
) else if not exist "dist" (
  echo   Building Studio interface...
  call npm run build
)

echo   Starting local Studio (close this window to stop)...
set DIPLOMA_OS_OPEN=1
node server\index.mjs
pause
