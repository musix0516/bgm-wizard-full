@echo off
echo ===============================
echo   启动 BGM Wizard 开发环境...
echo ===============================

:: 切换到项目目录
cd /d C:\Users\Jenson\Downloads\bgm-wizard-full

:: 安装依赖（如果已安装过，可以自动跳过）
echo 正在安装依赖，请稍候...
call npm install

:: 启动开发服务器
echo 正在启动开发服务器...
call npm run dev

pause
