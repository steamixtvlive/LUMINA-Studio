@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Node.js 22.12 veya sonrasi gerekli.
 pause
 exit /b 1
)
if not exist "dist\studio.html" (
 if not exist "node_modules\vite" call npm.cmd ci
 call npm.cmd run build
 if errorlevel 1 exit /b 1
)
node.exe server.mjs
if errorlevel 1 pause

