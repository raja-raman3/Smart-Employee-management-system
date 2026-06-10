@echo off
setlocal enabledelayedexpansion
echo ==========================================
echo    SMART HR PROJECT - SIMPLE START
echo ==========================================

pushd "%~dp0"

echo [1/3] Cleaning up previous runs on ports 8001 and 3001...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8001 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1

echo [2/3] Starting Backend (FastAPI) on Port 8001...
start "Smart HR Backend" cmd /k "cd backend && .\venv\Scripts\python.exe -m uvicorn main:app --port 8001"

echo [3/3] Starting Frontend (Next.js) on Port 3001...
start "Smart HR Frontend" cmd /k "cd frontend && npm.cmd run dev -- --port 3001"

echo.
echo ==========================================
echo    ALL SERVERS ARE STARTING UP!
echo ==========================================
echo.
echo 1. Backend: http://127.0.0.1:8001/docs (API Docs)
echo 2. Frontend: http://localhost:3001
echo.
echo Credentials (for sign-in):
echo - Email: alice.smith5@smarthr.io
echo - Password: password123
echo.
echo Leave this window open, or close it after servers start.
echo ==========================================
echo.

pause
popd
