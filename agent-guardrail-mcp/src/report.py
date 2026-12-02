"""Executive Markdown & JSON Daily Ops Report Generator."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from pathlib import Path

from . import analytics, compliance, db

DEFAULT_REPORT_PATH = db.PROJECT_ROOT / "reports" / "daily_ops_report.md"


def build_markdown_report(conn) -> str:
    """Generate a ready-to-share executive Markdown report from live SQLite analytics."""
    prescreen = compliance.run_batch_prescreen(conn, persist=True)
    sla = compliance.diagnose_sla_and_pareto(conn)
    channels = analytics.channel_efficiency_report(conn)
    audit = analytics.guardrail_audit_report(conn)
    proposals = analytics.list_pending_proposals(conn)

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        "# Daily Compliance Ops & AI Guardrail Report",
        "",
        f"- Generated: `{now}`",
        f"- Data Scope: 100% Synthetic Operational Dataset (SQLite 9-Table Schema)",
        "",
        "## 1. Executive KPI Summary",
        "",
        "| 영역 | 핵심 지표 | 수치 |",
        "|---|---|---|",
        f"| Compliance 1차 자동 검수 | 자동 분기율 (Pass + Auto-Reject) | **{prescreen['automation_deflection_rate_pct']}%** ({prescreen['evaluated_count']}건 대상) |",
        f"| SLA 최우선 병목 구간 | 최다 SLA 초과 단계 | **{sla['primary_bottleneck_stage']}** |",
        f"| 7채널 인터뷰 KB 효율 | 전체 질문 / KB 비중 | **{channels['summary']['total_questions_asked']}문 / {channels['summary']['interview_kb_share_pct']}%** |",
        f"| AI 가드레일 감사 로그 | 누적 판정 건수 | **{audit['total_logged_decisions']}건** (자동 원장 변경 0건) |",
        "",
        "## 2. Compliance Ops SLA Bottleneck Diagnosis (SQL Window Rank)",
        "",
        "| Rank | Review Stage | Cases | Avg (min) | Max (min) | SLA Breach Rate | Reworks |",
        "|---:|---|---:|---:|---:|---:|---:|",
    ]
    for s in sla["sla_by_stage"]:
        lines.append(
            f"| {s['bottleneck_rank']} | `{s['review_stage']}` | {s['case_count']} | "
            f"{s['avg_minutes']} | {s['max_minutes']} | **{s['breach_rate_pct']}%** | {s['total_reworks']} |"
        )

    lines.extend(
        [
            "",
            "## 3. Rejection Root-Cause Pareto Breakdown",
            "",
            "| Rule Code | Severity | Findings | Share (%) | Cumulative Pareto (%) |",
            "|---|---|---:|---:|---:|",
        ]
    )
    for p in sla["rejection_pareto"]:
        lines.append(
            f"| `{p['rule_code']}` | {p['severity']} | {p['finding_count']} | "
            f"{p['share_pct']}% | **{p['cumulative_pareto_pct']}%** |"
        )

    lines.extend(
        [
            "",
            "## 4. 4-Stage Guardrail Outcome Distribution",
            "",
            "| Decision Outcome | Stage Stopped | Count | Share (%) | Avg Latency (ms) |",
            "|---|---:|---:|---:|---:|",
        ]
    )
    for o in audit["outcomes_by_stage"]:
        lines.append(
            f"| `{o['decision_outcome']}` | Stage {o['stage_stopped']} | {o['request_count']} | "
            f"{o['share_pct']}% | {o['avg_latency_ms']} |"
        )

    lines.extend(
        [
            "",
            "## 5. Human-in-the-Loop Pending Rule Proposals",
            "",
            f"현재 승인 대기 중인 규칙 제안: **{len(proposals)}건** (공식 `policy_rules`는 승인 전까지 자동 변경되지 않음)",
        ]
    )
    for prop in proposals:
        lines.append(f"- `#{prop['proposal_id']}` [{prop['domain']}] **{prop['proposed_title']}** — {prop['rationale']}")

    lines.append("")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate executive daily ops report.")
    parser.add_argument("--out", default=str(DEFAULT_REPORT_PATH), help="Output Markdown path")
    args = parser.parse_args()

    conn = db.get_connection(":memory:")
    db.init_db(conn, seed=True)
    md = build_markdown_report(conn)
    conn.close()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(md, encoding="utf-8")
    print(f"Report generated: {out_path} ({len(md)} bytes)")


if __name__ == "__main__":
    main()
