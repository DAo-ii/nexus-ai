@echo off

echo.
echo ========================================
echo        NexusAI Environment Check
echo ========================================
echo.

:: Check Node.js
echo Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo [FAIL] Node.js not found!
    echo.
    echo Please install Node.js:
    echo 1. Go to https://nodejs.org
    echo 2. Download LTS version
    echo 3. Run installer
    echo 4. Restart this script
    echo.
    pause
    start https://nodejs.org
    exit /b 1
) else (
    echo [OK] Node.js found
    node --version
)

:: Check npm
echo.
echo Checking npm...
where npm >nul 2>&1
if errorlevel 1 (
    echo [FAIL] npm not found!
    echo Please reinstall Node.js
    pause
    exit /b 1
) else (
    echo [OK] npm found
    npm --version
)

echo.
echo ========================================
echo All checks passed!
echo ========================================
echo.
pause