@echo off
chcp 65001 >nul
title NexusAI Stopper

echo.
echo ========================================
echo        NexusAI Service Stopper
echo ========================================
echo.

echo Stopping NexusAI services...

:: Stop backend (port 3001)
echo Stopping backend server...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do (
    echo Killing process %%a on port 3001
    taskkill /F /PID %%a >nul 2>&1
)

:: Stop frontend (port 3000)
echo Stopping frontend server...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo Killing process %%a on port 3000
    taskkill /F /PID %%a >nul 2>&1
)

:: Stop any Node.js processes related to NexusAI
echo Stopping Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

echo.
echo ========================================
echo   All services stopped!
echo ========================================
echo.

pause
