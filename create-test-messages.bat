@echo off
REM Script to create test messages
echo ==========================================
echo Creating Test Messages
echo ==========================================
echo.
echo This will create 5 sample messages
echo Make sure the backend is running on port 4002
echo.
pause

cd backend
node test-message.js

echo.
echo ==========================================
echo Done! Check the frontend to see messages.
echo Frontend: http://localhost:3000
echo ==========================================
pause
