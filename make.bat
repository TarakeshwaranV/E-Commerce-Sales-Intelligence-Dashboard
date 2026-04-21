@echo off
setlocal

REM make.bat - Start the Sales Intelligence Dashboard (backend + frontend)

REM 1) Install dependencies on first run
if not exist node_modules (
  echo Installing dependencies...
  npm install
)

REM 2) Launch both servers using the existing PowerShell helper
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-dev.ps1"

endlocal
