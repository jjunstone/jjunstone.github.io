"""SQL-based operational analytics for bottleneck and guardrail diagnosis."""

from __future__ import annotations

import sqlite3
from typing import Any


def channel_efficiency_report(conn: sqlite3.Connection) -> dict[str, Any]:
    """Analyze 7 stakeholder interview channels using CTE + Window Functions."""
    rows = conn.execute(
        """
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
        ORDER BY efficiency_rank
        """
    ).fetchall()

    channels = [dict(r) for r in rows]
    total_q = sum(c["questions_asked"] for c in channels)
    total_valid = sum(c["valid_rules_found"] for c in channels)
    total_kb = round(sum(c["kb_share_pct"] for c in channels), 1)
    core_kb = round(sum(c["kb_share_pct"] for c in channels if c["priority_tier"] == "CORE"), 1)

    return {
        "summary": {
            "channel_count": len(channels),
            "total_questions_asked": total_q,
            "total_valid_rules": total_valid,
            "overall_hit_rate_pct": round(100.0 * total_valid / total_q, 1) if total_q else 0.0,
            "interview_kb_share_pct": total_kb,
            "core_3_channel_kb_share_pct": core_kb,
        },
        "channels": channels,
    }


def guardrail_audit_report(conn: sqlite3.Connection) -> dict[str, Any]:
    """Summarize guardrail outcomes and surface top recurring failure/block patterns."""
    outcome_rows = conn.execute(
        """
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
        ORDER BY request_count DESC, d.stage_stopped ASC
        """
    ).fetchall()

    pattern_rows = conn.execute(
        """
        SELECT
            d.reason_code,
            COALESCE(r.domain, 'UNMAPPED') AS domain,
            COUNT(*) AS occurrence_count,
            SUM(CASE WHEN d.decision_outcome IN ('HUMAN_ESCALATION', 'NO_RULE_ESCALATION') THEN 1 ELSE 0 END) AS escalation_count,
            SUM(CASE WHEN d.decision_outcome IN ('MISSING_PARAM_BLOCK', 'BLOCK_SPECULATION') THEN 1 ELSE 0 END) AS blocked_count
        FROM decision_audit_log d
        LEFT JOIN policy_rules r ON r.rule_id = d.matched_rule_id
        GROUP BY d.reason_code, COALESCE(r.domain, 'UNMAPPED')
        ORDER BY occurrence_count DESC, escalation_count DESC
        """
    ).fetchall()

    total_logged = sum(r["request_count"] for r in outcome_rows)
    return {
        "total_logged_decisions": total_logged,
        "outcomes_by_stage": [dict(r) for r in outcome_rows],
        "top_reason_patterns": [dict(r) for r in pattern_rows],
    }


def search_rules(
    conn: sqlite3.Connection,
    keyword: str | None = None,
    domain: str | None = None,
) -> list[dict[str, Any]]:
    """Parameterized search over active policy rules."""
    clauses = ["is_active = 1"]
    params: list[Any] = []

    if domain and domain.strip():
        clauses.append("domain LIKE ?")
        params.append(f"%{domain.strip()}%")

    if keyword and keyword.strip():
        like = f"%{keyword.strip()}%"
        clauses.append("(title LIKE ? OR trigger_keywords LIKE ? OR response_guideline LIKE ?)")
        params.extend([like, like, like])

    sql = f"""
        SELECT rule_id, channel_id, domain, title, trigger_keywords,
               requires_order_id, requires_evidence, decision_tier,
               response_guideline, source_type
        FROM policy_rules
        WHERE {' AND '.join(clauses)}
        ORDER BY rule_id
    """
    return [dict(r) for r in conn.execute(sql, params).fetchall()]


def create_rule_proposal(
    conn: sqlite3.Connection,
    domain: str,
    proposed_title: str,
    proposed_guideline: str,
    rationale: str,
    requested_by: str = "mcp-agent",
) -> dict[str, Any]:
    """Queue a rule change for human review (NEVER mutates policy_rules directly)."""
    if not domain.strip() or not proposed_title.strip() or not proposed_guideline.strip():
        raise ValueError("domain, proposed_title, and proposed_guideline must be non-empty")

    cur = conn.execute(
        """
        INSERT INTO rule_change_proposals
            (domain, proposed_title, proposed_guideline, rationale, requested_by, status)
        VALUES (?, ?, ?, ?, ?, 'PENDING_APPROVAL')
        """,
        (
            domain.strip(),
            proposed_title.strip(),
            proposed_guideline.strip(),
            rationale.strip(),
            requested_by.strip() or "mcp-agent",
        ),
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM rule_change_proposals WHERE proposal_id = ?",
        (cur.lastrowid,),
    ).fetchone()
    return dict(row)


def list_pending_proposals(conn: sqlite3.Connection) -> list[dict[str, Any]]:
    """Return all rule proposals awaiting human approval."""
    rows = conn.execute(
        """
        SELECT proposal_id, domain, proposed_title, proposed_guideline,
               rationale, requested_by, status, created_at
        FROM rule_change_proposals
        WHERE status = 'PENDING_APPROVAL'
        ORDER BY proposal_id DESC
        """
    ).fetchall()
    return [dict(r) for r in rows]
