@echo off
REM Batch script to kill processes using specific ports
REM Usage: kill-port.bat 3001 3002

echo Killing processes on ports %*

for %%p in (%*) do (
    echo Checking port %%p...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%%p.*LISTENING"') do (
        echo   Found process %%a on port %%p
        taskkill /F /PID %%a >nul 2>&1
        if errorlevel 1 (
            echo   Failed to kill process %%a
        ) else (
            echo   Killed process %%a
        )
    )
)

echo Done!
pause

