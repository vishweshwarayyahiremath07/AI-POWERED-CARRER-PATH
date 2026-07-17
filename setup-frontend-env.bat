@echo off
REM Batch script to setup frontend environment variables

set ENV_FILE=.env
set BACKEND_URL=http://localhost:3001

echo Setting up frontend environment...

if exist %ENV_FILE% (
    echo .env file already exists
    findstr /C:"VITE_BACKEND_URL" %ENV_FILE% >nul
    if errorlevel 1 (
        echo VITE_BACKEND_URL=%BACKEND_URL%>> %ENV_FILE%
        echo Added VITE_BACKEND_URL to .env
    ) else (
        echo VITE_BACKEND_URL already exists in .env
        echo Please update it manually if needed
    )
) else (
    echo Creating .env file...
    (
        echo # Frontend Environment Variables
        echo # Backend API URL
        echo VITE_BACKEND_URL=%BACKEND_URL%
    ) > %ENV_FILE%
    echo Created .env file with VITE_BACKEND_URL=%BACKEND_URL%
)

echo.
echo Frontend environment setup complete!
echo Make sure to restart your frontend server (npm run dev) after this change
pause

