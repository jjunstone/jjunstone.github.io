-- agent-guardrail-mcp : Analytical SQL Queries (CTEs · Window Functions · Pareto · SLA Bottlenecks)

-- [QUERY 1] 7개 이해관계자 채널별 인터뷰 효율 · 누적 비중 · 우선순위 랭킹
WITH channel_metrics AS (
    SELECT
        channel_id,
        channel_name,
        domain,
        priority_tier,
        questions_asked,
        valid_rules_found,
        ROUND(100.0 * valid_rules_found / NULLIF(questions_asked, 0), 1) AS hit_rate_pct,
        kb_share_pct
    FROM stakeholder_channels
)
SELECT
    RANK() OVER (ORDER BY hit_rate_pct DESC, kb_share_pct DESC) AS efficiency_rank,
    channel_id,
    channel_name,
    domain,
    priority_tier,
    questions_asked,
    valid_rules_found,
    hit_rate_pct,
    kb_share_pct,
    ROUND(SUM(kb_share_pct) OVER (ORDER BY kb_share_pct DESC, channel_id), 1) AS cumulative_kb_pct
FROM channel_metrics
ORDER BY efficiency_rank;


-- [QUERY 2] 가드레일 판정 결과 분포 및 단계별 차단/에스컬레이션 비율
WITH totals AS (
    SELECT COUNT(*) AS total_count FROM decision_audit_log
)
SELECT
    d.decision_outcome,
    d.stage_stopped,
    COUNT(*) AS request_count,
    ROUND(100.0 * COUNT(*) / NULLIF(t.total_count, 0), 1) AS share_pct,
    ROUND(AVG(d.latency_ms), 1) AS avg_latency_ms
FROM decision_audit_log d
CROSS JOIN totals t
GROUP BY d.decision_outcome, d.stage_stopped
ORDER BY request_count DESC, d.stage_stopped ASC;


-- [QUERY 3] 컴플라이언스 검수 단계별 SLA 병목 진단 (평균 소요시간 · SLA 초과율 · 재작업률)
WITH stage_stats AS (
    SELECT
        review_stage,
        COUNT(*) AS case_count,
        ROUND(AVG(duration_minutes), 1) AS avg_minutes,
        MAX(duration_minutes) AS max_minutes,
        SUM(sla_breached) AS breach_count,
        ROUND(100.0 * SUM(sla_breached) / NULLIF(COUNT(*), 0), 1) AS breach_rate_pct,
        SUM(rework_count) AS total_reworks
    FROM review_sla_logs
    GROUP BY review_stage
)
SELECT
    RANK() OVER (ORDER BY breach_rate_pct DESC, avg_minutes DESC) AS bottleneck_rank,
    review_stage,
    case_count,
    avg_minutes,
    max_minutes,
    breach_count,
    breach_rate_pct,
    total_reworks
FROM stage_stats
ORDER BY bottleneck_rank;


-- [QUERY 4] 컴플라이언스 반복 적발 패턴 Pareto 분석 (누적 점유율 80% 원인 식별)
WITH rule_counts AS (
    SELECT
        rule_code,
        severity,
        COUNT(*) AS finding_count
    FROM compliance_findings
    GROUP BY rule_code, severity
),
totals AS (
    SELECT SUM(finding_count) AS grand_total FROM rule_counts
)
SELECT
    r.rule_code,
    r.severity,
    r.finding_count,
    ROUND(100.0 * r.finding_count / NULLIF(t.grand_total, 0), 1) AS share_pct,
    ROUND(
        100.0 * SUM(r.finding_count) OVER (ORDER BY r.finding_count DESC, r.rule_code)
        / NULLIF(t.grand_total, 0),
        1
    ) AS cumulative_pareto_pct
FROM rule_counts r
CROSS JOIN totals t
ORDER BY r.finding_count DESC, r.rule_code;
