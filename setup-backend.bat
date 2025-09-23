@echo off
echo ========================================
echo Guide Me Careers - Backend Setup
echo ========================================
echo.

echo [1/4] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo [2/4] Creating environment file...
if not exist .env (
    copy env.example .env
    echo Created .env file from template
) else (
    echo .env file already exists
)

echo.
echo [3/4] Initializing database...
call npm run init-db
if %errorlevel% neq 0 (
    echo ERROR: Failed to initialize database
    echo Make sure XAMPP MySQL is running
    pause
    exit /b 1
)

echo.
echo [4/4] Starting backend server...
echo Backend server will start on http://localhost:3001
echo Press Ctrl+C to stop the server
echo.
call npm run dev
