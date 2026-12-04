@echo off
setlocal
cd /d "%~dp0"

set "HERMES_NODE=%LOCALAPPDATA%\hermes\node"
if exist "%HERMES_NODE%\node.exe" (
    set "PATH=%HERMES_NODE%;%PATH%"
)

for /f "delims=" %%v in ('node -p "process.versions.node.split('.')[0]" 2^>nul') do set "NODE_MAJOR=%%v"
if "%NODE_MAJOR%"=="" (
    echo [ERROR] Node.js tidak ditemukan. Silakan instal Node.js v22+.
    pause
    exit /b 1
)

if %NODE_MAJOR% LSS 22 (
    echo [ERROR] Node.js versi %NODE_MAJOR% terdeteksi, tetapi project ini membutuhkan Node.js v22+ untuk node:sqlite.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Menginstal dependensi npm...
    call npm install
    if errorlevel 1 exit /b 1
)

echo Menjalankan Lampung Tourism Hub (Node.js v%NODE_MAJOR%)...
set "OPEN_BROWSER=1"
call npm run dev
if errorlevel 1 (
    echo.
    echo [ERROR] Server gagal dijalankan. Periksa pesan error di atas.
    pause
    exit /b 1
)
