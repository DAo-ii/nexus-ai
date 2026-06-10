@echo off
chcp 65001 >nul
title NexusAI 测试

echo.
echo ========================================
echo        NexusAI 服务测试
echo ========================================
echo.

echo [1/3] 测试后端服务...
curl -s http://localhost:3001/api/conflict >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 后端服务正常
) else (
    echo       ✗ 后端服务未启动或异常
    echo       请先运行 启动.bat
    pause
    exit /b 1
)

echo [2/3] 测试前端服务...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 前端服务正常
) else (
    echo       ✗ 前端服务未启动或异常
    echo       请先运行 启动.bat
    pause
    exit /b 1
)

echo [3/3] 测试API端点...
echo.
echo       冲突数据API:
curl -s http://localhost:3001/api/conflict | findstr "events" >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo.
echo       新闻数据API:
curl -s http://localhost:3001/api/news | findstr "news" >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo.
echo       市场数据API:
curl -s http://localhost:3001/api/market | findstr "indices" >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo.
echo ========================================
echo           测试完成！
echo ========================================
echo.
echo   如果所有测试都通过，请访问:
echo   http://localhost:3000
echo.
pause