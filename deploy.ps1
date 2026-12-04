param(
    [string]$TargetHost = "root@192.168.0.2"
)

$ErrorActionPreference = "Stop"
$ThemeRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$TmpStage = Join-Path $env:TEMP ("nebula-stage-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $TmpStage -Force | Out-Null

function ConvertTo-UnixFile {
    param([string]$RelPath)
    $src = Join-Path $ThemeRoot $RelPath
    $dst = Join-Path $TmpStage $RelPath
    $dstDir = Split-Path -Parent $dst
    if (-not (Test-Path $dstDir)) {
        New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
    }
    $text = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)
    $lfText = $text -replace "`r`n", "`n" -replace "`r", "`n"
    [System.IO.File]::WriteAllText($dst, $lfText, (New-Object System.Text.UTF8Encoding($false)))
    return $dst
}

try {
    Write-Host "[1/4] Preparing LF-normalized staging files..."
    $fHeader = ConvertTo-UnixFile "lua\luci\view\themes\nebula\header.htm"
    $fFooter = ConvertTo-UnixFile "lua\luci\view\themes\nebula\footer.htm"
    $fSysauth = ConvertTo-UnixFile "lua\luci\view\themes\nebula\sysauth.htm"
    $fMenuJs = ConvertTo-UnixFile "www\luci-static\resources\menu-nebula.js"
    $fCss = ConvertTo-UnixFile "www\luci-static\nebula\css\nebula.css"
    $fJs = ConvertTo-UnixFile "www\luci-static\nebula\js\nebula.js"
    $fIcon = ConvertTo-UnixFile "www\luci-static\nebula\favicon.svg"

    Write-Host "[2/4] Creating directories on $TargetHost..."
    ssh -o BatchMode=yes -o ConnectTimeout=5 $TargetHost "mkdir -p /usr/lib/lua/luci/view/themes/nebula /www/luci-static/nebula/css /www/luci-static/nebula/js /www/luci-static/resources && rm -f /usr/lib/lua/luci/view/themes/nebula/C:*"
    if ($LASTEXITCODE -ne 0) { throw "SSH mkdir failed" }

    Write-Host "[3/4] Uploading theme files (legacy SCP -O with explicit filenames)..."
    Push-Location $TmpStage
    try {
        scp -O -o BatchMode=yes "lua\luci\view\themes\nebula\header.htm" "${TargetHost}:/usr/lib/lua/luci/view/themes/nebula/header.htm"
        if ($LASTEXITCODE -ne 0) { throw "SCP header.htm failed" }

        scp -O -o BatchMode=yes "lua\luci\view\themes\nebula\footer.htm" "${TargetHost}:/usr/lib/lua/luci/view/themes/nebula/footer.htm"
        if ($LASTEXITCODE -ne 0) { throw "SCP footer.htm failed" }

        scp -O -o BatchMode=yes "lua\luci\view\themes\nebula\sysauth.htm" "${TargetHost}:/usr/lib/lua/luci/view/themes/nebula/sysauth.htm"
        if ($LASTEXITCODE -ne 0) { throw "SCP sysauth.htm failed" }

        scp -O -o BatchMode=yes "www\luci-static\resources\menu-nebula.js" "${TargetHost}:/www/luci-static/resources/menu-nebula.js"
        if ($LASTEXITCODE -ne 0) { throw "SCP menu-nebula.js failed" }

        scp -O -o BatchMode=yes "www\luci-static\nebula\css\nebula.css" "${TargetHost}:/www/luci-static/nebula/css/nebula.css"
        if ($LASTEXITCODE -ne 0) { throw "SCP nebula.css failed" }

        scp -O -o BatchMode=yes "www\luci-static\nebula\js\nebula.js" "${TargetHost}:/www/luci-static/nebula/js/nebula.js"
        if ($LASTEXITCODE -ne 0) { throw "SCP nebula.js failed" }

        scp -O -o BatchMode=yes "www\luci-static\nebula\favicon.svg" "${TargetHost}:/www/luci-static/nebula/favicon.svg"
        if ($LASTEXITCODE -ne 0) { throw "SCP favicon.svg failed" }
    }
    finally {
        Pop-Location
    }

    Write-Host "[4/4] Registering and activating Nebula in UCI..."
    $remoteCmd = @'
chmod 644 /usr/lib/lua/luci/view/themes/nebula/*.htm /www/luci-static/resources/menu-nebula.js /www/luci-static/nebula/favicon.svg /www/luci-static/nebula/css/nebula.css /www/luci-static/nebula/js/nebula.js
uci set luci.themes.Nebula='/luci-static/nebula'
uci set luci.main.mediaurlbase='/luci-static/nebula'
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/*
'@
    $remoteCmdLf = $remoteCmd -replace "`r`n", "`n"
    ssh -o BatchMode=yes -o ConnectTimeout=5 $TargetHost $remoteCmdLf
    if ($LASTEXITCODE -ne 0) { throw "UCI registration failed" }

    Write-Host "Nebula theme deployed and activated on $TargetHost (Argon preserved)."
}
finally {
    if (Test-Path $TmpStage) {
        Remove-Item -Path $TmpStage -Recurse -Force -ErrorAction SilentlyContinue
    }
}
