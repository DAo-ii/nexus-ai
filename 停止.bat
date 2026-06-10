@echo off
chcp 65001 >nul
title NexusAI 停止服务

echo.
echo ========================================
echo        NexusAI 停止所有服务
echo ========================================
echo.

echo 正在停止 NexusAI 相关进程...

:: 停止 Node.js 进程（NexusAI相关）
tasklist /FI "IMAGENAME eq node.exe" /FI "WINDOWTITLE eq NexusAI*" 2>nul | find /i "node.exe" >nul
if %errorlevel% equ 0 (
    echo 找到 NexusAI 进程，正在停止...
    taskkill /F /FI "WINDOWTITLE eq NexusAI*" >nul 2>&1
    echo NexusAI 进程已停止
) else (
    echo 未找到运行中的 NexusAI 进程
)

:: 停止占用 3000 和 3001 端口的进程
echo.
echo 检查端口占用...

:: 停止端口 3000（前端）
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do (
    echo 停止端口 3000 上的进程 (PID: %%a)
    taskkill /F /PID %%a >nul 2>&1
)

:: 停止端口 3001（后端）
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING 2^>nul') do (
    echo 停止端口 3001 上的进程 (PID: %%a)
    taskkill /F /PID %%a >nul 2>&1
)

echo.
echo ========================================
echo           停止完成！
echo ========================================
echo.
echo 所有 NexusAI 服务已停止
echo.
pause