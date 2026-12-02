"""Compliance Ops Automated 1st-Pass Pre-Screening & SLA Bottleneck Diagnostics.

Implements deterministic regulatory checks (KC certification, prohibited claims,
mandatory label completeness) paired with SQL CTE/Window Pareto & SLA analytics.
"""

from __future__ import annotations

import re
import sqlite3
from typing import Any

from .sql_guard import read_only_guard

KC_REQUIRED_CATEGORIES = {"ELECTRICAL", "KIDS"}
KC_CERT_PATTERN = re.compile(r"^[A-Z]{2}\d{3,6}[A-Z0-9]*-\d{4,6}$")
PROHIBITED_CLAIM_PATTERNS = [
    ("질병 예방", "식품/일반상품의 질병 예방 효능 표방 금지"),
    ("암 치료", "의약품 오인 유도 표현 금지"),
    ("100% 완치", "객관적 근거 없는 100% 완치 과장광고 금지"),
    ("기적의", "소비자 오인 유발 과장 표현 금지"),
]


def evaluate_submission_row(row: sqlite3.Row) -> tuple[str, list[dict[str, str]]]:
    """Deterministically evaluate a single product submission row.

    Returns (recommended_status, findings).
    High-risk regulatory categories NEVER receive automatic final approval.
    """
    findings: list[dict[str, str]] = []
    category = row["category"]
    kc_no = (row["kc_cert_no"] or "").strip()
    copy_text = row["marketing_copy"] or ""

    # Rule 1: KC certification required for regulated categories
    if category in KC_REQUIRED_CATEGORIES:
        if not kc_no:
            findings.append(
                {
                    "rule_code": "KC_CERT_MISSING",
                    "severity": "CRITICAL",
                    "detail": f"{category} 카테고리는 KC 인증번호가 필수이나 미입력 상태입니다.",
                }
            )
        elif not KC_CERT_PATTERN.match(kc_no):
            findings.append(
                {
                    "rule_code": "KC_CERT_FORMAT_INVALID",
                    "severity": "CRITICAL",
                    "detail": f"KC 인증번호 형식 오류: '{kc_no}' (표준 형식 불일치)",
                }
            )

    # Rule 2: Prohibited exaggerated / medical claim detection
    for phrase, reason in PROHIBITED_CLAIM_PATTERNS:
        if phrase in copy_text:
            findings.append(
                {
                    "rule_code": "PROHIBITED_MEDICAL_CLAIM",
                    "severity": "CRITICAL",
                    "detail": f"금지 문구 '{phrase}' 감지 — {reason}",
                }
            )

    # Rule 3: Mandatory label completeness
    if row["label_complete"] == 0:
        findings.append(
            {
                "rule_code": "LABEL_INFO_INCOMPLETE",
                "severity": "MAJOR",
                "detail": "법정 필수 표시사항(제조원·성분·주의사항 등) 누락",
            }
        )

    # Decision routing
    has_critical = any(f["severity"] == "CRITICAL" for f in findings)
    if has_critical or findings:
        return "AUTO_REJECT", findings

    # High-risk items that pass automated checks still require human specialist sign-off
    if row["risk_level"] == "HIGH":
        return "MANUAL_REVIEW_REQUIRED", findings

    return "PRESCREEN_PASS", findings


def run_batch_prescreen(
    conn: sqlite3.Connection,
    category: str | None = None,
    persist: bool = True,
) -> dict[str, Any]:
    """Run automated 1st-pass compliance pre-screening across pending submissions."""
    params: list[Any] = []
    where = ""
    if category and category.strip():
        where = "WHERE category = ?"
        params.append(category.strip().upper())

    rows = conn.execute(
        f"""
        SELECT submission_id, sku_code, product_name, category, risk_level,
               kc_cert_no, label_complete, marketing_copy, review_stage,
               stage_wait_minutes, sla_target_minutes, current_status
        FROM product_submissions
        {where}
        ORDER BY submission_id
        """,
        params,
    ).fetchall()

    results: list[dict[str, Any]] = []
    counts = {"PRESCREEN_PASS": 0, "AUTO_REJECT": 0, "MANUAL_REVIEW_REQUIRED": 0}

    for row in rows:
        status, findings = evaluate_submission_row(row)
        counts[status] += 1
        results.append(
            {
                "submission_id": row["submission_id"],
                "sku_code": row["sku_code"],
                "product_name": row["product_name"],
                "category": row["category"],
                "risk_level": row["risk_level"],
                "decision": status,
                "finding_count": len(findings),
                "findings": findings,
            }
        )

        if persist:
            conn.execute(
                "UPDATE product_submissions SET current_status = ? WHERE submission_id = ?",
                (status, row["submission_id"]),
            )
            conn.execute(
                "DELETE FROM compliance_findings WHERE submission_id = ?",
                (row["submission_id"],),
            )
            for f in findings:
                conn.execute(
                    """
                    INSERT INTO compliance_findings (submission_id, rule_code, severity, detail)
                    VALUES (?, ?, ?, ?)
                    """,
                    (row["submission_id"], f["rule_code"], f["severity"], f["detail"]),
                )

    if persist:
        conn.commit()

    return {
        "evaluated_count": len(results),
        "summary": counts,
        "automation_deflection_rate_pct": round(
            100.0 * (counts["PRESCREEN_PASS"] + counts["AUTO_REJECT"]) / len(results), 1
        )
        if results
        else 0.0,
        "items": results,
    }


def diagnose_sla_and_pareto(conn: sqlite3.Connection) -> dict[str, Any]:
    """Identify SLA bottleneck stages and Pareto root-cause findings via Read-Only SQL."""
    with read_only_guard(conn):
        stage_rows = conn.execute(
            """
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
            ORDER BY bottleneck_rank
            """
        ).fetchall()

        pareto_rows = conn.execute(
            """
            WITH rule_counts AS (
                SELECT rule_code, severity, COUNT(*) AS finding_count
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
            ORDER BY r.finding_count DESC, r.rule_code
            """
        ).fetchall()

    stages = [dict(r) for r in stage_rows]
    pareto = [dict(r) for r in pareto_rows]
    top_bottleneck = stages[0]["review_stage"] if stages else None

    return {
        "primary_bottleneck_stage": top_bottleneck,
        "sla_by_stage": stages,
        "rejection_pareto": pareto,
    }
