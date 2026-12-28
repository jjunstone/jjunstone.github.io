<#
.SYNOPSIS
    Idempotent AD-group SSOT access synchronization engine (anonymized production pattern).
.DESCRIPTION
    Processes access grant requests across a 5-state lifecycle:
    REQUESTED -> APPROVED -> APPLIED -> REVOKED (plus REJECTED / FAILED_RETRY).
    Supports dual cadence:
      -Mode Apply          : Short-interval sync for APPROVED grants.
      -Mode RevokeExpired  : Nightly sweep for APPLIED grants past ExpiresAtUtc.
    Uses -Provider Mock for local/CI verification without a live Domain Controller,
    or -Provider ActiveDirectory for production environments with RSAT ActiveDirectory module.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$InputPath,

    [Parameter(Mandatory = $false)]
    [ValidateSet('Apply', 'RevokeExpired', 'All')]
    [string]$Mode = 'All',

    [Parameter(Mandatory = $false)]
    [ValidateSet('Mock', 'ActiveDirectory')]
    [string]$Provider = 'Mock',

    [Parameter(Mandatory = $false)]
    [string]$StateOutputPath = '',

    [Parameter(Mandatory = $false)]
    [datetime]$ReferenceUtc = ([datetime]::UtcNow),

    [Parameter(Mandatory = $false)]
    [int]$MaxRetries = 3,

    [Parameter(Mandatory = $false)]
    [string]$SimulateFailUser = '',

    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Get-GroupMembers {
    param([string]$GroupName, [hashtable]$MockGroups)
    if ($Provider -eq 'Mock') {
        if (-not $MockGroups.ContainsKey($GroupName)) {
            $MockGroups[$GroupName] = New-Object System.Collections.Generic.HashSet[string]([System.StringComparer]::OrdinalIgnoreCase)
        }
        return ,$MockGroups[$GroupName]
    }
    $members = Get-ADGroupMember -Identity $GroupName -ErrorAction Stop | Select-Object -ExpandProperty SamAccountName
    $set = New-Object System.Collections.Generic.HashSet[string]([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($m in $members) { [void]$set.Add([string]$m) }
    return ,$set
}

function Add-GroupMemberSafe {
    param([string]$GroupName, [string]$UserId, [hashtable]$MockGroups)
    if ($SimulateFailUser -and ($UserId -eq $SimulateFailUser)) {
        throw "Simulated transient AD directory error for user '$UserId'"
    }
    if ($DryRun) { return }
    if ($Provider -eq 'Mock') {
        $set = Get-GroupMembers -GroupName $GroupName -MockGroups $MockGroups
        [void]$set.Add($UserId)
        return
    }
    Add-ADGroupMember -Identity $GroupName -Members $UserId -ErrorAction Stop
}

function Remove-GroupMemberSafe {
    param([string]$GroupName, [string]$UserId, [hashtable]$MockGroups)
    if ($SimulateFailUser -and ($UserId -eq $SimulateFailUser)) {
        throw "Simulated transient AD directory error for user '$UserId'"
    }
    if ($DryRun) { return }
    if ($Provider -eq 'Mock') {
        $set = Get-GroupMembers -GroupName $GroupName -MockGroups $MockGroups
        [void]$set.Remove($UserId)
        return
    }
    Remove-ADGroupMember -Identity $GroupName -Members $UserId -Confirm:$false -ErrorAction Stop
}

if (-not (Test-Path -LiteralPath $InputPath)) {
    throw "Input file not found: $InputPath"
}

$raw = Get-Content -LiteralPath $InputPath -Raw -Encoding UTF8 | ConvertFrom-Json
$requests = @($raw.requests)
$mockGroups = @{}

if ($raw.PSObject.Properties['initial_ad_groups'] -and $null -ne $raw.initial_ad_groups) {
    foreach ($prop in $raw.initial_ad_groups.PSObject.Properties) {
        $set = New-Object System.Collections.Generic.HashSet[string]([System.StringComparer]::OrdinalIgnoreCase)
        foreach ($u in @($prop.Value)) { [void]$set.Add([string]$u) }
        $mockGroups[$prop.Name] = $set
    }
}

$auditEvents = New-Object System.Collections.ArrayList
$summary = [ordered]@{
    Mode                 = $Mode
    Provider             = $Provider
    DryRun               = [bool]$DryRun
    ReferenceUtc         = $ReferenceUtc.ToString('o')
    Applied              = 0
    SkippedIdempotent    = 0
    SkippedActiveOverlap = 0
    Revoked              = 0
    SkippedNotEligible   = 0
    Failed               = 0
}

function Test-HasOtherActiveGrant {
    param(
        [object[]]$AllRequests,
        [string]$ExcludeRequestId,
        [string]$UserId,
        [string]$GroupName,
        [datetime]$NowUtc
    )
    foreach ($other in $AllRequests) {
        if ([string]$other.request_id -eq $ExcludeRequestId) { continue }
        if (-not [string]::Equals([string]$other.user_id, $UserId, [System.StringComparison]::OrdinalIgnoreCase)) { continue }
        if (-not [string]::Equals([string]$other.target_ad_group, $GroupName, [System.StringComparison]::OrdinalIgnoreCase)) { continue }
        if ([string]$other.state -ne 'APPLIED') { continue }
        $otherExp = [datetime]::Parse([string]$other.expires_at_utc, $null, [System.Globalization.DateTimeStyles]::RoundtripKind)
        if ($otherExp -gt $NowUtc) {
            return $true
        }
    }
    return $false
}

foreach ($req in $requests) {
    $reqId   = [string]$req.request_id
    $userId  = [string]$req.user_id
    $group   = [string]$req.target_ad_group
    $state   = [string]$req.state
    $retries = if ($req.PSObject.Properties['retry_count']) { [int]$req.retry_count } else { 0 }
    $expUtc  = [datetime]::Parse([string]$req.expires_at_utc, $null, [System.Globalization.DateTimeStyles]::RoundtripKind)

    # Phase 1: Apply APPROVED (or retryable FAILED_RETRY) grants
    if (($Mode -eq 'Apply' -or $Mode -eq 'All') -and ($state -eq 'APPROVED' -or ($state -eq 'FAILED_RETRY' -and $retries -lt $MaxRetries))) {
        if ($expUtc -le $ReferenceUtc) {
            # Guard: do not grant already-expired requests
            if (-not $DryRun) { $req.state = 'REVOKED' }
            $summary.SkippedNotEligible++
            [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'EXPIRED_BEFORE_APPLY'; from = $state; to = 'REVOKED' })
            continue
        }

        try {
            $members = Get-GroupMembers -GroupName $group -MockGroups $mockGroups
            if ($members.Contains($userId)) {
                if (-not $DryRun) { $req.state = 'APPLIED' }
                $summary.SkippedIdempotent++
                [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'NOOP_ALREADY_MEMBER'; from = $state; to = 'APPLIED' })
            } else {
                Add-GroupMemberSafe -GroupName $group -UserId $userId -MockGroups $mockGroups
                if (-not $DryRun) { $req.state = 'APPLIED' }
                $summary.Applied++
                [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'ADD_AD_MEMBER'; from = $state; to = 'APPLIED' })
            }
        } catch {
            $retries++
            $nextState = if ($retries -ge $MaxRetries) { 'DEAD_LETTER' } else { 'FAILED_RETRY' }
            if (-not $DryRun) {
                if (-not $req.PSObject.Properties['retry_count']) {
                    $req | Add-Member -NotePropertyName retry_count -NotePropertyValue $retries
                } else {
                    $req.retry_count = $retries
                }
                $req.state = $nextState
            }
            $summary.Failed++
            [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'ERROR'; from = $state; to = $nextState; error = $_.Exception.Message })
        }
        continue
    }

    # Phase 2: Revoke expired APPLIED grants (overlap-safe: preserve membership if another active grant exists)
    if (($Mode -eq 'RevokeExpired' -or $Mode -eq 'All') -and $state -eq 'APPLIED') {
        if ($expUtc -le $ReferenceUtc) {
            try {
                if (Test-HasOtherActiveGrant -AllRequests $requests -ExcludeRequestId $reqId -UserId $userId -GroupName $group -NowUtc $ReferenceUtc) {
                    if (-not $DryRun) { $req.state = 'REVOKED' }
                    $summary.SkippedActiveOverlap++
                    [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'SKIP_ACTIVE_OVERLAP'; from = 'APPLIED'; to = 'REVOKED' })
                } else {
                    $members = Get-GroupMembers -GroupName $group -MockGroups $mockGroups
                    if ($members.Contains($userId)) {
                        Remove-GroupMemberSafe -GroupName $group -UserId $userId -MockGroups $mockGroups
                        if (-not $DryRun) { $req.state = 'REVOKED' }
                        $summary.Revoked++
                        [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'REMOVE_AD_MEMBER'; from = 'APPLIED'; to = 'REVOKED' })
                    } else {
                        if (-not $DryRun) { $req.state = 'REVOKED' }
                        $summary.SkippedIdempotent++
                        [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'NOOP_ALREADY_REMOVED'; from = 'APPLIED'; to = 'REVOKED' })
                    }
                }
            } catch {
                $summary.Failed++
                [void]$auditEvents.Add([ordered]@{ request_id = $reqId; user_id = $userId; group = $group; action = 'REVOKE_ERROR'; from = 'APPLIED'; to = 'APPLIED'; error = $_.Exception.Message })
            }
        } else {
            $summary.SkippedNotEligible++
        }
        continue
    }

    $summary.SkippedNotEligible++
}

$groupSnapshot = [ordered]@{}
foreach ($k in ($mockGroups.Keys | Sort-Object)) {
    $groupSnapshot[$k] = @($mockGroups[$k] | Sort-Object)
}

$output = [ordered]@{
    summary      = $summary
    audit_events = $auditEvents
    requests     = $requests
    ad_groups    = $groupSnapshot
}

if ($StateOutputPath) {
    $output | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $StateOutputPath -Encoding UTF8
}

$output | ConvertTo-Json -Depth 8
