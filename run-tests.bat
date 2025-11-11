@echo off
echo ========================================
echo OHAS Notification System - Test Runner
echo ========================================
echo.

echo [1/2] Running Backend Tests...
echo.
cd backend
call npm test
echo.

echo [2/2] Backend Tests Complete!
echo.
echo ========================================
echo CHECK THE RESULTS ABOVE
echo Backend Coverage should be 86%%+
echo All 39 tests should PASS
echo ========================================
echo.

pause
