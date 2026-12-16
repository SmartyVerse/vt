# Downloads the files that were not in use_asset.zip and points index.html at them.
# Run (from this folder):  powershell -ExecutionPolicy Bypass -File .\fetch_missing_assets.ps1
$ErrorActionPreference = "Continue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$idx  = Join-Path $root "index.html"
$html = [IO.File]::ReadAllText($idx, [Text.Encoding]::UTF8)

$urls = [regex]::Matches($html, 'https://myinvitations\.io/wp-content/uploads/[^"''\)\s&<>]+') |
        ForEach-Object { $_.Value } | Sort-Object -Unique

New-Item -ItemType Directory -Force -Path (Join-Path $root "assets\remote") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $root "assets\fonts")  | Out-Null

$ok = 0; $total = 0
foreach ($u in $urls) {
    $total++
    $name = [Uri]::UnescapeDataString($u.Substring($u.LastIndexOf('/') + 1))
    $rel  = "assets/remote/$name"
    try {
        Invoke-WebRequest -Uri $u -OutFile (Join-Path $root ($rel -replace '/', '\')) -UserAgent "Mozilla/5.0"
        $html = $html.Replace($u, $rel); $ok++; Write-Host "ok   $rel"
    } catch { Write-Host "FAIL $u" }
}
foreach ($f in "Poppins-Regular","Poppins-Medium","Poppins-SemiBold","Poppins-Bold") {
    $total++
    try {
        Invoke-WebRequest -Uri "https://myinvitations.io/wp-content/themes/my-invitations/fonts/$f.woff2" `
            -OutFile (Join-Path $root "assets\fonts\$f.woff2") -UserAgent "Mozilla/5.0"
        $ok++; Write-Host "ok   assets/fonts/$f.woff2"
    } catch { Write-Host "FAIL font $f" }
}
[IO.File]::WriteAllText($idx, $html, (New-Object Text.UTF8Encoding($false)))
Write-Host "$ok/$total downloaded; index.html updated."
