# PowerShell script to kill processes using specific ports
# Usage: .\kill-port.ps1 3001 3002

param(
    [Parameter(Mandatory=$true)]
    [int[]]$Ports
)

foreach ($port in $Ports) {
    Write-Host "Checking port $port..." -ForegroundColor Yellow
    
    $connections = netstat -ano | Select-String ":$port.*LISTENING"
    
    if ($connections) {
        foreach ($connection in $connections) {
            $parts = $connection.ToString().Split() | Where-Object { $_ -ne '' }
            $pid = $parts[-1]
            
            if ($pid -match '^\d+$') {
                Write-Host "  Found process $pid on port $port" -ForegroundColor Cyan
                try {
                    Stop-Process -Id $pid -Force -ErrorAction Stop
                    Write-Host "  ✅ Killed process $pid" -ForegroundColor Green
                } catch {
                    Write-Host "  ❌ Failed to kill process $pid: $_" -ForegroundColor Red
                }
            }
        }
    } else {
        Write-Host "  No process found on port $port" -ForegroundColor Gray
    }
}

Write-Host "`nDone!" -ForegroundColor Green

