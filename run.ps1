$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$python = Join-Path $projectRoot '.venv\Scripts\python.exe'
$npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source

if (-not (Test-Path $python)) {
  throw 'Python environment not found. Create .venv and install requirements.txt first.'
}
if (-not $npm) {
  throw 'Node.js/npm not found. Install Node.js, then reopen PowerShell.'
}

$backend = Start-Process -FilePath $python -ArgumentList '-m','uvicorn','backend.app.main:app','--host','127.0.0.1','--port','8000' -WorkingDirectory $projectRoot -PassThru -WindowStyle Hidden
$frontend = $null
try {
  $frontend = Start-Process -FilePath $npm -ArgumentList 'run','dev','--','--host','127.0.0.1' -WorkingDirectory (Join-Path $projectRoot 'frontend') -PassThru -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Write-Host 'OPTIMA AI is starting:' -ForegroundColor Green
  Write-Host '  App:     http://127.0.0.1:5173/'
  Write-Host '  API:     http://127.0.0.1:8000/docs'
  Write-Host 'Press Ctrl+C to stop both servers.'
  while (-not $backend.HasExited -and -not $frontend.HasExited) { Start-Sleep -Seconds 1 }
  if ($backend.HasExited) { throw 'Backend stopped. Check whether port 8000 is already in use.' }
  throw 'Frontend stopped. Check whether port 5173 is already in use.'
}
finally {
  if ($frontend -and -not $frontend.HasExited) { Stop-Process -Id $frontend.Id -Force }
  if (-not $backend.HasExited) { Stop-Process -Id $backend.Id -Force }
}
