@echo off
REM 一键推送到 GitHub

REM 配置 Git 用户信息（只需第一次执行，之后会记住）
git config --global user.name "musix0516"
git config --global user.email "musix0516@gmail.com"

REM 初始化仓库（如果已经初始化过，不会有问题）
git init

REM 添加所有文件
git add .

REM 提交
git commit -m "init"

REM 删除旧的远程（如果有）
git remote remove origin 2>nul

REM 添加远程仓库
git remote add origin https://github.com/musix0516/bgm-wizard-full.git

REM 设置分支名为 main
git branch -M main

REM 推送到 GitHub
git push -u origin main

pause
