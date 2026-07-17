# PowerShell script to update the Gemini model in .env file
# Usage: .\update-model.ps1 [model-name]
# Example: .\update-model.ps1 gemini-1.5-pro

param(
    [Parameter(Mandatory=$false)]
    [string]$Model = "gemini-2.0-flash"
)

$envFile = ".env"

Write-Host "Updating Gemini model to: $Model" -ForegroundColor Yellow

if (Test-Path $envFile) {
    $content = Get-Content $envFile -Raw
    
    if ($content -match "GOOGLE_MODEL=") {
        $content = $content -replace "GOOGLE_MODEL=.*", "GOOGLE_MODEL=$Model"
        Set-Content -Path $envFile -Value $content -NoNewline
        Write-Host "✅ Updated GOOGLE_MODEL to $Model" -ForegroundColor Green
    } else {
        Add-Content -Path $envFile -Value "`nGOOGLE_MODEL=$Model"
        Write-Host "✅ Added GOOGLE_MODEL=$Model" -ForegroundColor Green
    }
} else {
    Write-Host "❌ .env file not found!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Model updated successfully!" -ForegroundColor Green
Write-Host "📝 Please restart your backend server for changes to take effect" -ForegroundColor Cyan

