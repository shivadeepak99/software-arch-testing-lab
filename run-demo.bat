@echo off
echo ========================================
echo OHAS Notification System - Quick Demo
echo ========================================
echo.
echo This will:
echo 1. Start the backend server
echo 2. Seed demo notifications
echo 3. Open the frontend UI
echo.
echo Press Ctrl+C to stop the servers
echo ========================================
echo.

echo [Step 1] Starting Backend Server...
start "OHAS Backend" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak >nul

echo [Step 2] Seeding Demo Notifications...
node seed-notifications.js

timeout /t 2 /nobreak >nul

echo [Step 3] Starting Frontend...
start "OHAS Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo SERVERS RUNNING:
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo The frontend will open automatically
echo Press any key to stop all servers...
echo ========================================
pause >nul

taskkill /FI "WindowTitle eq OHAS Backend*" /T /F
taskkill /FI "WindowTitle eq OHAS Frontend*" /T /F

echo.
echo All servers stopped!
pause
