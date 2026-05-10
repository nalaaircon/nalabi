@echo off
echo =============================
echo NalaBI V2 - Quick Start
echo =============================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

node --version
npm --version
echo.

REM Check if .env exists
if not exist .env (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo [IMPORTANT] Edit .env file with your Supabase credentials!
    echo.
    echo Get your credentials from:
    echo 1. Go to https://supabase.com/dashboard
    echo 2. Settings -^> API
    echo 3. Copy Project URL and anon key
    echo.
    pause
)

REM Install dependencies
echo Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo =============================
echo Setup complete!
echo =============================
echo.
echo Next steps:
echo 1. Make sure .env is configured with Supabase credentials
echo 2. Run database schema in Supabase SQL Editor (supabase-schema.sql)
echo 3. Start development server: npm run dev
echo.
echo For detailed instructions, read SETUP_GUIDE.md
echo.
pause
