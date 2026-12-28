<#
.SYNOPSIS
    ISO 27001 Windows security baseline normalizer and previous-day configuration drift detector.
.DESCRIPTION
    Compares two normalized baseline JSON snapshots (Previous vs Current) across 5 domains
    (Account, Service, Patch, Log, Security) and isolates:
      - Regressions (PASS -> FAIL): high-priority security drift requiring operator review
      - Recoveries  (FAIL -> PASS): remediated findings
      - ValueChanges: non-status configuration changes (e.g., open port or log size changed)
    Emits SIEM-ready JSON (Logpresso / Sentinel compatible).
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousSnapshot,

    [Parameter(Mandatory = $true)]
    [string]$CurrentSnapshot,

    [Parameter(Mandatory = $false)]
    [string]$ReportOutputPath = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $PreviousSnapshot)) { throw "Previous snapshot not found: $PreviousSnapshot" }
if (-not (Test-Path -LiteralPath $CurrentSnapshot))  { throw "Current snapshot not found: $CurrentSnapshot" }

$prev = Get-Content -LiteralPath $PreviousSnapshot -Raw -Encoding UTF8 | ConvertFrom-Json
$curr = Get-Content -LiteralPath $CurrentSnapshot  -Raw -Encoding UTF8 | ConvertFrom-Json

$prevMap = @{}
foreach ($item in @($prev.checks)) {
    $key = "$($item.host)|$($item.control_id)"
    $prevMap[$key] = $item
}

$currMap = @{}
foreach ($item in @($curr.checks)) {
    $key = "$($item.host)|$($item.control_id)"
    $currMap[$key] = $item
}

$regressions     = New-Object System.Collections.ArrayList
$recoveries      = New-Object System.Collections.ArrayList
$valueDrifts     = New-Object System.Collections.ArrayList
$missingControls = New-Object System.Collections.ArrayList
$unchanged       = 0
$passCount       = 0
$failCount       = 0

foreach ($key in ($currMap.Keys | Sort-Object)) {
    $c = $currMap[$key]
    if ($c.status -eq 'PASS') { $passCount++ } else { $failCount++ }

    if (-not $prevMap.ContainsKey($key)) {
        if ($c.status -eq 'FAIL') {
            [void]$regressions.Add([ordered]@{
                host       = $c.host
                control_id = $c.control_id
                domain     = $c.domain
                title      = $c.title
                drift_type = 'NEW_FAILURE'
                prev_state = 'NONE'
                curr_state = $c.status
                curr_value = $c.observed_value
            })
        }
        continue
    }

    $p = $prevMap[$key]
    if ($p.status -eq 'PASS' -and $c.status -eq 'FAIL') {
        [void]$regressions.Add([ordered]@{
            host       = $c.host
            control_id = $c.control_id
            domain     = $c.domain
            title      = $c.title
            drift_type = 'REGRESSION'
            prev_state = $p.status
            curr_state = $c.status
            prev_value = $p.observed_value
            curr_value = $c.observed_value
        })
    } elseif ($p.status -eq 'FAIL' -and $c.status -eq 'PASS') {
        [void]$recoveries.Add([ordered]@{
            host       = $c.host
            control_id = $c.control_id
            domain     = $c.domain
            title      = $c.title
            drift_type = 'RECOVERY'
            prev_state = $p.status
            curr_state = $c.status
            prev_value = $p.observed_value
            curr_value = $c.observed_value
        })
    } elseif ([string]$p.observed_value -ne [string]$c.observed_value) {
        [void]$valueDrifts.Add([ordered]@{
            host       = $c.host
            control_id = $c.control_id
            domain     = $c.domain
            title      = $c.title
            drift_type = 'VALUE_CHANGE'
            status     = $c.status
            prev_value = $p.observed_value
            curr_value = $c.observed_value
        })
    } else {
        $unchanged++
    }
}

# Detect controls/hosts that disappeared since the previous snapshot (collection outage / agent failure)
foreach ($key in ($prevMap.Keys | Sort-Object)) {
    if (-not $currMap.ContainsKey($key)) {
        $p = $prevMap[$key]
        [void]$missingControls.Add([ordered]@{
            host       = $p.host
            control_id = $p.control_id
            domain     = $p.domain
            title      = $p.title
            drift_type = 'MISSING_CONTROL'
            prev_state = $p.status
            curr_state = 'MISSING'
            prev_value = $p.observed_value
        })
    }
}

$total = $passCount + $failCount
$complianceRate = if ($total -gt 0) { [math]::Round(($passCount / $total) * 100, 1) } else { 0.0 }

$report = [ordered]@{
    generated_at_utc = ([datetime]::UtcNow).ToString('o')
    previous_date    = $prev.snapshot_date
    current_date     = $curr.snapshot_date
    summary          = [ordered]@{
        total_controls   = $total
        pass_count       = $passCount
        fail_count       = $failCount
        compliance_pct   = $complianceRate
        regression_count = $regressions.Count
        recovery_count   = $recoveries.Count
        value_drift_cnt  = $valueDrifts.Count
        missing_count    = $missingControls.Count
        unchanged_count  = $unchanged
        alert_required   = ($regressions.Count -gt 0 -or $missingControls.Count -gt 0)
    }
    regressions      = $regressions
    recoveries       = $recoveries
    value_drifts     = $valueDrifts
    missing_controls = $missingControls
}

if ($ReportOutputPath) {
    $report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $ReportOutputPath -Encoding UTF8
}

$report | ConvertTo-Json -Depth 8
