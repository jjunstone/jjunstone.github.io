-- agent-guardrail-mcp : Production-Grade Normalized SQLite Schema (9 Tables)
-- Domains:
--   1) Multi-Agent Stakeholder Interview KB & 4-Stage CS Guardrail
--   2) Compliance Ops Automated Pre-Screening & SLA Bottleneck Diagnosis
--   3) Human-in-the-Loop Rule Governance & Immutable Audit Trail

PRAGMA foreign_keys = ON;

-- 1. 7개 이해관계자 인터뷰 채널 메타 & 발굴 효율
CREATE TABLE IF NOT EXISTS stakeholder_channels (
    channel_id          TEXT PRIMARY KEY,
    channel_name        TEXT NOT NULL,
    domain              TEXT NOT NULL,
    questions_asked     INTEGER NOT NULL CHECK (questions_asked >= 0),
    valid_rules_found   INTEGER NOT NULL CHECK (valid_rules_found >= 0),
    kb_share_pct        REAL NOT NULL CHECK (kb_share_pct >= 0 AND kb_share_pct <= 100),
    priority_tier       TEXT NOT NULL CHECK (priority_tier IN ('CORE', 'SECONDARY')),
    notes               TEXT
);

-- 2. 통합 업무 규칙 마스터 (7개 채널 인터뷰 + 문서 + API 스키마 통합)
CREATE TABLE IF NOT EXISTS policy_rules (
    rule_id             TEXT PRIMARY KEY,
    channel_id          TEXT NOT NULL,
    domain              TEXT NOT NULL,
    title               TEXT NOT NULL,
    trigger_keywords    TEXT NOT NULL,
    requires_order_id   INTEGER NOT NULL DEFAULT 0 CHECK (requires_order_id IN (0, 1)),
    requires_evidence   INTEGER NOT NULL DEFAULT 0 CHECK (requires_evidence IN (0, 1)),
    decision_tier       TEXT NOT NULL CHECK (decision_tier IN ('AUTO_ANSWER', 'CONFIRM_BEFORE_ACTION', 'HUMAN_ESCALATION', 'BLOCK_SPECULATION')),
    response_guideline  TEXT NOT NULL,
    source_type         TEXT NOT NULL CHECK (source_type IN ('INTERVIEW', 'DOCUMENT', 'API_SCHEMA')),
    is_active           INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    FOREIGN KEY (channel_id) REFERENCES stakeholder_channels(channel_id)
);

-- 3. 합성 주문·배송 원장 (Read-Only 조회 전용)
CREATE TABLE IF NOT EXISTS orders (
    order_id            TEXT PRIMARY KEY,
    customer_masked     TEXT NOT NULL,
    product_name        TEXT NOT NULL,
    category            TEXT NOT NULL,
    order_status        TEXT NOT NULL CHECK (order_status IN ('PAID', 'SHIPPING', 'DELIVERED', 'CANCELLED', 'REFUNDED')),
    order_amount_krw    INTEGER NOT NULL CHECK (order_amount_krw >= 0),
    ordered_at          TEXT NOT NULL,
    delivered_at        TEXT
);

-- 4. 현장 증빙·품질 기록 (배송 집하 사진 · 생산 배치 기록 · 프로모션 코드)
CREATE TABLE IF NOT EXISTS evidence_records (
    evidence_id         TEXT PRIMARY KEY,
    order_id            TEXT NOT NULL,
    evidence_type       TEXT NOT NULL CHECK (evidence_type IN ('DELIVERY_PHOTO', 'PRODUCTION_BATCH', 'PROMO_CODE', 'CONTRACT_CLAUSE')),
    status_code         TEXT NOT NULL CHECK (status_code IN ('NORMAL', 'DAMAGED', 'TEMP_BREACH', 'UNVERIFIED')),
    summary             TEXT NOT NULL,
    recorded_at         TEXT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- 5. 가드레일 판정 감사 로그 (모든 AI 판정·차단·에스컬레이션 추적)
CREATE TABLE IF NOT EXISTS decision_audit_log (
    log_id              INTEGER PRIMARY KEY AUTOINCREMENT,
    query_text          TEXT NOT NULL,
    order_id            TEXT,
    matched_rule_id     TEXT,
    stage_stopped       INTEGER NOT NULL CHECK (stage_stopped BETWEEN 1 AND 4),
    decision_outcome    TEXT NOT NULL CHECK (decision_outcome IN ('AUTO_ANSWER', 'MISSING_PARAM_BLOCK', 'BLOCK_SPECULATION', 'CONFIRM_BEFORE_ACTION', 'HUMAN_ESCALATION', 'NO_RULE_ESCALATION')),
    reason_code         TEXT NOT NULL,
    latency_ms          INTEGER NOT NULL DEFAULT 0,
    created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (matched_rule_id) REFERENCES policy_rules(rule_id)
);

-- 6. Human-in-the-Loop 규칙 변경 제안 큐 (AI는 공식 policy_rules 직접 수정 불가)
CREATE TABLE IF NOT EXISTS rule_change_proposals (
    proposal_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    domain              TEXT NOT NULL,
    proposed_title      TEXT NOT NULL,
    proposed_guideline  TEXT NOT NULL,
    rationale           TEXT NOT NULL,
    requested_by        TEXT NOT NULL DEFAULT 'mcp-agent',
    status              TEXT NOT NULL DEFAULT 'PENDING_APPROVAL' CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED')),
    created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 7. 컴플라이언스 상품 등록·검수 원장 (Compliance Ops 자동 1차 검수 대상)
CREATE TABLE IF NOT EXISTS product_submissions (
    submission_id       TEXT PRIMARY KEY,
    sku_code            TEXT NOT NULL UNIQUE,
    product_name        TEXT NOT NULL,
    category            TEXT NOT NULL CHECK (category IN ('ELECTRICAL', 'KIDS', 'FOOD', 'COSMETICS', 'LIVING', 'PET')),
    risk_level          TEXT NOT NULL CHECK (risk_level IN ('HIGH', 'MEDIUM', 'LOW')),
    kc_cert_no          TEXT,
    label_complete      INTEGER NOT NULL CHECK (label_complete IN (0, 1)),
    marketing_copy      TEXT NOT NULL,
    review_stage        TEXT NOT NULL CHECK (review_stage IN ('INTAKE', 'CERT_CHECK', 'LABEL_AUDIT', 'LEGAL_REVIEW', 'FINAL_SIGN_OFF')),
    stage_wait_minutes  INTEGER NOT NULL CHECK (stage_wait_minutes >= 0),
    sla_target_minutes  INTEGER NOT NULL CHECK (sla_target_minutes > 0),
    current_status      TEXT NOT NULL CHECK (current_status IN ('PENDING', 'PRESCREEN_PASS', 'AUTO_REJECT', 'MANUAL_REVIEW_REQUIRED')),
    submitted_at        TEXT NOT NULL
);

-- 8. 자동 1차 검수 적발 이력 (반복 반려 패턴 Pareto 분석용)
CREATE TABLE IF NOT EXISTS compliance_findings (
    finding_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id       TEXT NOT NULL,
    rule_code           TEXT NOT NULL,
    severity            TEXT NOT NULL CHECK (severity IN ('CRITICAL', 'MAJOR', 'MINOR')),
    detail              TEXT NOT NULL,
    detected_by         TEXT NOT NULL DEFAULT 'python-prescreen-v1',
    created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (submission_id) REFERENCES product_submissions(submission_id)
);

-- 9. 검수 단계별 SLA 처리 이력 (병목 구간 정량 진단용)
CREATE TABLE IF NOT EXISTS review_sla_logs (
    sla_log_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id       TEXT NOT NULL,
    review_stage        TEXT NOT NULL,
    duration_minutes    INTEGER NOT NULL CHECK (duration_minutes >= 0),
    sla_breached        INTEGER NOT NULL CHECK (sla_breached IN (0, 1)),
    rework_count        INTEGER NOT NULL DEFAULT 0 CHECK (rework_count >= 0),
    recorded_at         TEXT NOT NULL,
    FOREIGN KEY (submission_id) REFERENCES product_submissions(submission_id)
);

CREATE INDEX IF NOT EXISTS idx_policy_rules_domain ON policy_rules(domain, is_active);
CREATE INDEX IF NOT EXISTS idx_evidence_order ON evidence_records(order_id, evidence_type);
CREATE INDEX IF NOT EXISTS idx_audit_outcome_created ON decision_audit_log(decision_outcome, created_at);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON rule_change_proposals(status, created_at);
CREATE INDEX IF NOT EXISTS idx_submissions_stage_status ON product_submissions(review_stage, current_status);
CREATE INDEX IF NOT EXISTS idx_findings_rule ON compliance_findings(rule_code, severity);
CREATE INDEX IF NOT EXISTS idx_sla_stage_breach ON review_sla_logs(review_stage, sla_breached);
