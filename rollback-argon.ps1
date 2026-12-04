param(
    [string]$TargetHost = "root@192.168.0.2"
)

$ErrorActionPreference = "Stop"
$cmd = "uci set luci.main.mediaurlbase='/luci-static/argon'; uci commit luci; rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/*"
ssh -o BatchMode=yes -o ConnectTimeout=5 $TargetHost $cmd
if ($LASTEXITCODE -ne 0) { throw "Rollback to Argon failed" }
Write-Host "Rolled back LuCI active theme to Argon on $TargetHost."
