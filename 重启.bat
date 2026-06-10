@echo off
chcp 65001 >nul
title NexusAI 重启服务

echo.
echo ========================================
echo        NexusAI 重启所有服务
echo ========================================
echo.

:: 先停止
echo [1/2] 正在停止现有服务...
call "%~dp0停止.bat"

:: 等待一下
timeout /t 2 /nobreak >nul

:: 再启动
echo [2/2] 正在重新启动服务...
call "%~dp0启动.bat"