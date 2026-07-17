# PowerShell script to setup frontend environment variables
# This creates/updates the .env file with the backend URL

$envFile = ".env"
$backendUrl = "http://localhost:3001"

Write-Host "Setting up frontend environment..." -ForegroundColor Yellow

if (Test-Path $envFile) {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
    $content = Get-Content $envFile -Raw
    
    if ($content -match "VITE_BACKEND_URL") {
        Write-Host "⚠️  VITE_BACKEND_URL already exists in .env" -ForegroundColor Yellow
        $content = $content -replace "VITE_BACKEND_URL=.*", "VITE_BACKEND_URL=$backendUrl"
        Set-Content -Path $envFile -Value $content -NoNewline
        Write-Host "✅ Updated VITE_BACKEND_URL to $backendUrl" -ForegroundColor Green
    } else {
        Add-Content -Path $envFile -Value "`nVITE_BACKEND_URL=$backendUrl"
        Write-Host "✅ Added VITE_BACKEND_URL to .env" -ForegroundColor Green
    }
} else {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    $envContent = @"
# Frontend Environment Variables
# Backend API URL
VITE_BACKEND_URL=$backendUrl
"@
    Set-Content -Path $envFile -Value $envContent
    Write-Host "✅ Created .env file with VITE_BACKEND_URL=$backendUrl" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Frontend environment setup complete!" -ForegroundColor Green
Write-Host "📝 Make sure to restart your frontend server (npm run dev) after this change" -ForegroundColor Cyan

