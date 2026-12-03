-- Anonymized MSSQL Audit Logging & Composite Index Operational Standard
-- Mirrors the DB operational governance described in Project id:13.

CREATE TABLE dbo.DmlAuditLog (
    AuditId         BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    TableName       SYSNAME        NOT NULL,
    Operation       VARCHAR(10)    NOT NULL CHECK (Operation IN ('INSERT', 'UPDATE', 'DELETE')),
    RecordKey       NVARCHAR(128)  NOT NULL,
    ActorLogin      SYSNAME        NOT NULL DEFAULT (ORIGINAL_LOGIN()),
    HostName        NVARCHAR(128)  NOT NULL DEFAULT (HOST_NAME()),
    AppName         NVARCHAR(128)  NOT NULL DEFAULT (APP_NAME()),
    ChangedAtUtc    DATETIME2(0)   NOT NULL DEFAULT (SYSUTCDATETIME()),
    BeforeJson      NVARCHAR(MAX)  NULL,
    AfterJson       NVARCHAR(MAX)  NULL
);
GO

CREATE NONCLUSTERED INDEX IX_DmlAuditLog_TableTime
    ON dbo.DmlAuditLog (TableName, ChangedAtUtc DESC)
    INCLUDE (Operation, ActorLogin, RecordKey);
GO

-- Example: Least-privilege Linked Server read-only login template
-- Replaces legacy sysadmin-scoped cross-DB account with scoped db_datareader.
/*
CREATE LOGIN [svc_sync_readonly] WITH PASSWORD = '<MANAGED_SECRET>', CHECK_POLICY = ON;
CREATE USER  [svc_sync_readonly] FOR LOGIN [svc_sync_readonly];
ALTER ROLE   [db_datareader] ADD MEMBER [svc_sync_readonly];
DENY ALTER, INSERT, UPDATE, DELETE, EXECUTE ON SCHEMA::dbo TO [svc_sync_readonly];
*/

-- Example: Parameterized lookup using composite index (avoids Key Lookup / Scan)
-- Target query pattern: recent requests per user filtered by state and window
/*
SELECT RequestId, PolicyCode, State, StartsAtUtc, ExpiresAtUtc
FROM dbo.AccessRequest
WHERE State = @State
  AND ExpiresAtUtc <= @CutoffUtc
ORDER BY ExpiresAtUtc ASC;
*/
