@echo off
title NexusAI

echo.
echo ========================================
echo        NexusAI Launcher
echo ========================================
echo.

:: Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not installed!
    echo.
    echo Please install Node.js from https://nodejs.org
    echo.
    pause
    start https://nodejs.org
    exit /b 1
)

echo [OK] Node.js found
echo.

:: Start backend
echo Starting backend server...
cd /d "%~dp0server"
start "NexusAI-Backend" cmd /k "node index.js"

:: Wait
timeout /t 2 /nobreak >nul

:: Start frontend
echo Starting frontend server...
cd /d "%~dp0"
start "NexusAI-Frontend" cmd /k "npm run dev"

:: Wait
echo.
echo Waiting for services to start...
timeout /t 5 /nobreak >nul

:: Open browser
echo.
echo Opening browser...
start http://localhost:3000

echo.
echo ========================================
echo   Services started!
echo.
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:3001
echo.
echo   Close this window to stop services
echo ========================================
echo.

pause