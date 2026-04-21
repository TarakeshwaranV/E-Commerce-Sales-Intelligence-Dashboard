# Quick Start Script for React Dashboard
# This script starts both the backend and frontend in split terminals

Write-Host "Starting React Dashboard..." -ForegroundColor Cyan
Write-Host ""

# Start backend server
Write-Host "Starting Backend Server (MongoDB + Express, data-driven)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run server"

# Wait a moment for backend to initialize
Start-Sleep -Seconds 2

# Start React dev server
Write-Host "Starting React Dev Server (Vite)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"

Write-Host ""
Write-Host "Both servers are starting in separate windows!" -ForegroundColor Green
Write-Host "" 
Write-Host "Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "React App: http://localhost:5173" -ForegroundColor White
Write-Host "" 
Write-Host "Waiting for frontend to be available..." -ForegroundColor Yellow
$deadline = (Get-Date).AddSeconds(90)
$opened = $false
while ((Get-Date) -lt $deadline -and -not $opened) {
  try {
    $res = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    $opened = $true
    Start-Process "http://localhost:5173"
    Write-Host "Opened http://localhost:5173 in your default browser." -ForegroundColor Green
  } catch {
    Start-Sleep -Seconds 1
  }
}

Write-Host "" 
Write-Host "Press any key to exit this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
