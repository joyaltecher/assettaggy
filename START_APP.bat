@echo off
setlocal
echo ==================================================
echo        🚀 ASSET TAG PRO - STARTING UP...
echo ==================================================
echo.

:: Get the directory where the script is located
cd /d %~dp0

:: Check if node_modules exists, if not, try to install
if not exist "node_modules\" (
    echo [INFO] First time setup detected. Installing dependencies...
    call npm install
)

:: Start the browser to the local host in 3 seconds
echo [INFO] Launching browser to http://localhost:5173
timeout /t 3 /nobreak > nul
start http://localhost:5173

:: Start the Vite development server
echo [INFO] Starting the development server...
echo [INFO] Press Ctrl+C if you want to stop the app.
echo.
npm run dev

pause
