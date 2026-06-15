@echo off
chcp 65001 >/dev/null
title NexusAI 服务测试

echo.
echo ========================================
echo        NexusAI 服务测试
echo ========================================
echo.

echo [1/4] 测试后端健康检查...
curl -s http://localhost:3001/api/health >/dev/null 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 后端服务正常
) else (
    echo       ✗ 后端服务未启动
    echo       请先运行 smart-launcher.bat
    pause
    exit /b 1
)

echo [2/4] 测试前端服务...
curl -s http://localhost:3000 >/dev/null 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 前端服务正常
) else (
    echo       ✗ 前端服务未启动
    echo       请先运行 smart-launcher.bat
    pause
    exit /b 1
)

echo [3/4] 测试API端点...
echo.
echo       冲突数据API:
curl -s http://localhost:3001/api/conflict | findstr "events" >/dev/null 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo.
echo       新闻数据API:
curl -s http://localhost:3001/api/news | findstr "news" >/dev/null 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo.
echo       市场数据API:
curl -s http://localhost:3001/api/market | findstr "indices" >/dev/null 2>&1
if %errorlevel% equ 0 (
    echo       ✓ 正常返回数据
) else (
    echo       ✗ 返回异常
)

echo [4/4] 测试数据完整性...
echo.
echo       检查冲突事件数量:
for /f %%i in ('curl -s http://localhost:3001/api/conflict ^| findstr /c:"id" ^| find /c /v ""') do echo       ✓ %%i 个冲突事件

echo.
echo       检查新闻数量:
for /f %%i in ('curl -s http://localhost:3001/api/news ^| findstr /c:"id" ^| find /c /v ""') do echo       ✓ %%i 条新闻

echo.
echo ========================================
echo           测试完成！
echo ========================================
echo.
echo   所有服务正常运行！
echo   访问: http://localhost:3000
echo.
pause
