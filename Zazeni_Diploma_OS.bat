@echo off
setlocal
title Diploma OS Studio

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo.
  echo   Diploma OS Studio needs Node.js (free, 1-minute install).
  echo   Opening https://nodejs.org ...
  start "" "https://nodejs.org"
  echo.
  echo   After installing Node.js, double-click Zazeni_Diploma_OS.bat again.
  pause
  exit /b 1
)

cd /d "%~dp0studio"

if not exist "dist" (
  echo   Building Studio interface (one-time)...
  call npm install --no-audit --no-fund
  call npm run build
)

REM Starts Studio in the background (or reuses the running instance) and opens the browser
node server\ensure-running.mjs
