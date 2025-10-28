@echo off
REM Quick Start Script for Branch Messaging System
echo ==========================================
echo Branch Messaging System - Quick Start
echo ==========================================
echo.

REM Check if backend dependencies are installed
echo [1/4] Checking backend dependencies...
cd backend
if not exist "node_modules\" (
    echo Installing backend dependencies...
    call npm install
) else (
    echo Backend dependencies already installed.
)
echo.

REM Check if frontend dependencies are installed
echo [2/4] Checking frontend dependencies...
cd ..\frontend
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed.
)
echo.

REM Kill any processes on port 4002 and 3000
echo [3/4] Cleaning up ports...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4002') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /PID %%a /F >nul 2>&1
echo Ports cleaned.
echo.

echo [4/4] Starting servers...
echo.
echo Backend will start on: http://localhost:4002
echo Frontend will start on: http://localhost:3000
echo.
echo ==========================================
echo INSTRUCTIONS:
echo 1. Keep this window open (Backend Server)
echo 2. A new window will open (Frontend Server)
echo 3. Your browser will open automatically
echo ==========================================
echo.

REM Start backend in current window
cd ..\backend
start "Frontend Server" cmd /k "cd ..\frontend && npm start"
echo Starting backend server...
call npm start
