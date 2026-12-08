<#
.SYNOPSIS
    Self-contained automated verification suite for infra-automation-kit.
    Compatible with Windows PowerShell 5.1 and PowerShell 7+.
#>
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$kitRoot = Split-Path -Parent $PSScriptRoot
$adScript  = Join-Path $kitRoot 'scripts\Invoke-AdAccessSync.ps1'
$isoScript = Join-Path $kitRoot 'scripts\Invoke-IsoBaselineAudit.ps1'
$sampleReq = Join-Path $kitRoot 'samples\access_requests.json'
$prevSnap  = Join-Path $kitRoot 'samples\baseline_prev.json'
$currSnap  = Join-Path $kitRoot 'samples\baseline_curr.json'
$sql3Table = Join-Path $kitRoot 'sql\ad_access_3table.sql'
$sqlAudit  = Join-Path $kitRoot 'sql\mssql_audit_and_index.sql'

$passed = 0
$failed = 0

function Assert-True {
    param([bool]$Condition, [string]$Name)
    if ($Condition) {
        Write-Host "[PASS] $Name" -ForegroundColor Green
        $script:passed++
    } else {
        Write-Host "[FAIL] $Name" -ForegroundColor Red
        $script:failed++
    }
}

$refUtc = [datetime]::Parse('2026-12-03T12:00:00Z', $null, [System.Globalization.DateTimeStyles]::RoundtripKind)

# 1. Full Apply + RevokeExpired run
$out1 = (& $adScript -InputPath $sampleReq -Mode All -Provider Mock -ReferenceUtc $refUtc) | ConvertFrom-Json
Assert-True ($out1.summary.Applied -eq 1) "T01: Applies single new APPROVED grant (user.new)"
Assert-True ($out1.summary.SkippedIdempotent -eq 1) "T02: Skips already-member APPROVED grant idempotently (user.already)"
Assert-True ($out1.summary.Revoked -eq 1) "T03: Revokes expired APPLIED grant (user.expired)"
Assert-True ($out1.ad_groups.'GRP-USB-DLP-EXEMPT' -contains 'user.new') "T04: AD group contains newly granted user"
Assert-True (-not ($out1.ad_groups.'GRP-USB-DLP-EXEMPT' -contains 'user.expired')) "T05: Expired user removed from AD group"
Assert-True ($out1.ad_groups.'GRP-FW-ERP-443' -contains 'user.active.fw') "T06: Non-expired APPLIED user remains in AD group"
Assert-True (-not ($out1.ad_groups.'GRP-FW-ERP-443' -contains 'user.pending') -and -not ($out1.ad_groups.'GRP-FW-ERP-443' -contains 'user.rejected')) "T07: REQUESTED and REJECTED requests are never granted"

# 2. Second pass idempotency using state output from pass 1
$tmpState = Join-Path ([System.IO.Path]::GetTempPath()) "infra_kit_state_$([guid]::NewGuid().ToString('N')).json"
try {
    $null = & $adScript -InputPath $sampleReq -Mode All -Provider Mock -ReferenceUtc $refUtc -StateOutputPath $tmpState
    # Normalize output into input format for pass 2
    $s1 = Get-Content -LiteralPath $tmpState -Raw -Encoding UTF8 | ConvertFrom-Json
    $pass2Input = [ordered]@{ initial_ad_groups = $s1.ad_groups; requests = $s1.requests }
    $pass2Input | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $tmpState -Encoding UTF8
    $out2 = (& $adScript -InputPath $tmpState -Mode All -Provider Mock -ReferenceUtc $refUtc) | ConvertFrom-Json
    Assert-True ($out2.summary.Applied -eq 0 -and $out2.summary.Revoked -eq 0) "T08: Second pass is strictly idempotent (0 mutations)"
} finally {
    if (Test-Path -LiteralPath $tmpState) { Remove-Item -LiteralPath $tmpState -Force }
}

# 3. Failure isolation & retry tracking
$outFail = (& $adScript -InputPath $sampleReq -Mode All -Provider Mock -ReferenceUtc $refUtc -SimulateFailUser 'user.new') | ConvertFrom-Json
$failedReq = $outFail.requests | Where-Object { $_.request_id -eq 'REQ-1001' }
Assert-True ($outFail.summary.Failed -eq 1 -and $failedReq.state -eq 'FAILED_RETRY' -and $outFail.summary.Revoked -eq 1) "T09: Transient AD error transitions to FAILED_RETRY without aborting batch"

# 4. ISO 27001 Configuration Drift detection
$drift = (& $isoScript -PreviousSnapshot $prevSnap -CurrentSnapshot $currSnap) | ConvertFrom-Json
Assert-True ($drift.summary.regression_count -eq 1 -and $drift.summary.recovery_count -eq 1 -and $drift.summary.value_drift_cnt -eq 1 -and $drift.summary.alert_required -eq $true) "T10: ISO drift engine isolates 1 regression, 1 recovery, 1 value drift"

# 5. SQL DDL integrity check
$ddl1 = Get-Content -LiteralPath $sql3Table -Raw -Encoding UTF8
$ddl2 = Get-Content -LiteralPath $sqlAudit  -Raw -Encoding UTF8
Assert-True (($ddl1 -match 'CREATE TABLE dbo\.PolicyMaster') -and ($ddl1 -match 'IX_AccessRequest_PendingApply') -and ($ddl2 -match 'CREATE TABLE dbo\.DmlAuditLog')) "T11: SQL DDL defines 3-Table schema, filtered index, and DML audit log"

# 6. DryRun strict immutability check
$outDry = (& $adScript -InputPath $sampleReq -Mode All -Provider Mock -ReferenceUtc $refUtc -DryRun) | ConvertFrom-Json
$dryReq1 = $outDry.requests | Where-Object { $_.request_id -eq 'REQ-1001' }
$dryReq2 = $outDry.requests | Where-Object { $_.request_id -eq 'REQ-1002' }
$dryReq3 = $outDry.requests | Where-Object { $_.request_id -eq 'REQ-1003' }
Assert-True ($dryReq1.state -eq 'APPROVED' -and $dryReq2.state -eq 'APPROVED' -and $dryReq3.state -eq 'APPLIED' -and (-not ($outDry.ad_groups.'GRP-USB-DLP-EXEMPT' -contains 'user.new'))) "T12: DryRun makes zero mutations to request states or AD groups"

Write-Host ""
Write-Host "Summary: $passed passed, $failed failed"
if ($failed -gt 0) { exit 1 }
exit 0
