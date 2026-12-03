-- Anonymized MSSQL 3-Table schema for AD-Group SSOT Access Automation
-- Mirrors the normalized architecture described in Project INF-SEC-002.

CREATE TABLE dbo.PolicyMaster (
    PolicyCode      VARCHAR(64)    NOT NULL PRIMARY KEY,
    Category        VARCHAR(32)    NOT NULL CHECK (Category IN ('USB_DLP', 'FIREWALL_APP', 'SEC_CONSOLE')),
    TargetAdGroup   NVARCHAR(128)  NOT NULL,
    MaxGrantDays    INT            NOT NULL CHECK (MaxGrantDays BETWEEN 1 AND 365),
    IsActive        BIT            NOT NULL DEFAULT (1),
    Description     NVARCHAR(300)  NULL,
    CreatedAtUtc    DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME()),
    UpdatedAtUtc    DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME())
);
GO

CREATE TABLE dbo.AccessRequest (
    RequestId       BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    PolicyCode      VARCHAR(64)    NOT NULL REFERENCES dbo.PolicyMaster(PolicyCode),
    RequesterId     VARCHAR(64)    NOT NULL,
    TargetUserId    VARCHAR(64)    NOT NULL,
    ApproverId      VARCHAR(64)    NULL,
    State           VARCHAR(20)    NOT NULL
        CHECK (State IN ('REQUESTED', 'APPROVED', 'APPLIED', 'REVOKED', 'REJECTED', 'FAILED_RETRY', 'DEAD_LETTER')),
    StartsAtUtc     DATETIME2(0)   NOT NULL,
    ExpiresAtUtc    DATETIME2(0)   NOT NULL,
    RetryCount      TINYINT        NOT NULL DEFAULT (0),
    Reason          NVARCHAR(400)  NOT NULL,
    CreatedAtUtc    DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME()),
    UpdatedAtUtc    DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT CK_AccessRequest_Window CHECK (ExpiresAtUtc > StartsAtUtc)
);
GO

CREATE TABLE dbo.UserPolicyGrant (
    GrantId         BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    PolicyCode      VARCHAR(64)    NOT NULL REFERENCES dbo.PolicyMaster(PolicyCode),
    TargetUserId    VARCHAR(64)    NOT NULL,
    LastRequestId   BIGINT         NOT NULL REFERENCES dbo.AccessRequest(RequestId),
    EffectiveUntil  DATETIME2(0)   NOT NULL,
    IsActive        BIT            NOT NULL DEFAULT (1),
    SyncedAtUtc     DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT UQ_UserPolicyGrant_Active UNIQUE (PolicyCode, TargetUserId)
);
GO

-- Filtered covering index for short-interval PowerShell apply batch
CREATE NONCLUSTERED INDEX IX_AccessRequest_PendingApply
    ON dbo.AccessRequest (State, StartsAtUtc, ExpiresAtUtc)
    INCLUDE (PolicyCode, TargetUserId, RetryCount)
    WHERE State IN ('APPROVED', 'FAILED_RETRY');
GO

-- Filtered covering index for nightly expiration sweep
CREATE NONCLUSTERED INDEX IX_AccessRequest_ExpiringSweep
    ON dbo.AccessRequest (ExpiresAtUtc)
    INCLUDE (PolicyCode, TargetUserId)
    WHERE State = 'APPLIED';
GO
