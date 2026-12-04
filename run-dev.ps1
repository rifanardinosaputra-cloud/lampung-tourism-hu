$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$hermesNode = Join-Path $env:LOCALAPPDATA "hermes\node"
if (Test-Path (Join-Path $hermesNode "node.exe")) {
    $env:PATH = "$hermesNode;$env:PATH"
}

$nodeMajor = [int](& node -p "process.versions.node.split('.')[0]")
if ($nodeMajor -lt 22) {
    Write-Error "Node.js v22+ dibutuhkan untuk modul node:sqlite (terdeteksi v$nodeMajor)."
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Menginstal dependensi npm..."
    npm install
}

Write-Host "Menjalankan Lampung Tourism Hub (Node.js v$nodeMajor)..."
$env:OPEN_BROWSER = "1"
npm run dev
