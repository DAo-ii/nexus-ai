@echo off
chcp 65001 >nul
title NexusAI Launcher

echo.
echo ========================================
echo        NexusAI Smart Launcher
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

:: Define ports
set BACKEND_PORT=3001
set FRONTEND_PORT=3000

:: Check if ports are in use
echo Checking ports...
netstat -ano | findstr ":%BACKEND_PORT%" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo [WARNING] Port %BACKEND_PORT% is in use, stopping process...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%BACKEND_PORT%" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 /nobreak >nul
)

netstat -ano | findstr ":%FRONTEND_PORT%" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo [WARNING] Port %FRONTEND_PORT% is in use, stopping process...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%FRONTEND_PORT%" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 /nobreak >nul
)

echo [OK] Ports available
echo.

:: Start backend
echo Starting backend server on port %BACKEND_PORT%...
cd /d "%~dp0server"
start "NexusAI-Backend" cmd /k "title NexusAI-Backend - Port %BACKEND_PORT% && node index.js"

:: Wait for backend to start
echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

:: Verify backend is running
netstat -ano | findstr ":%BACKEND_PORT%" | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo [ERROR] Backend failed to start!
    pause
    exit /b 1
)
echo [OK] Backend started on port %BACKEND_PORT%

:: Start frontend
echo Starting frontend server on port %FRONTEND_PORT%...
cd /d "%~dp0"
start "NexusAI-Frontend" cmd /k "title NexusAI-Frontend - Port %FRONTEND_PORT% && npm run dev"

:: Wait for frontend to start
echo Waiting for frontend to start...
timeout /t 8 /nobreak >nul

:: Verify frontend is running
netstat -ano | findstr ":%FRONTEND_PORT%" | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo [WARNING] Frontend may be on different port, checking...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr "LISTENING" ^| findstr "vite"') do (
        echo [INFO] Frontend found on port %%a
        set FRONTEND_PORT=%%a
    )
)
echo [OK] Frontend started on port %FRONTEND_PORT%

:: Open browser
echo.
echo Opening browser...
start http://localhost:%FRONTEND_PORT%

echo.
echo ========================================
echo   Services started successfully!
echo.
echo   Frontend: http://localhost:%FRONTEND_PORT%
echo   Backend:  http://localhost:%BACKEND_PORT%
echo.
echo   Close the command windows to stop services
echo ========================================
echo.

pause
