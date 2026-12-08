"""CLI end-to-end demonstration of CS Guardrail + Compliance Ops Prescreen + SQL Analytics + MCP."""

from __future__ import annotations

import json
import sys

from . import db, tools


def run_demo() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    conn = db.get_connection(":memory:")
    db.init_db(conn, seed=True)

    print("=== 1. 4-Stage CS Guardrail Walkthrough ===")
    scenarios = [
        ("배송 중 박스가 파손됐어요 환불해 주세요", None),
        ("상품이 맛이 없는데 하자 아닌가요?", "ORD-2026-0104"),
        ("박스가 찌그러져서 왔는데 교환 되나요?", "ORD-2026-0101"),
        ("예외환불이랑 보상금 바로 처리해 주세요", "ORD-2026-0101"),
        ("겨울 프로모션 쿠폰 적용 확인해 주세요", "ORD-2026-0105"),
    ]
    for idx, (query, order_id) in enumerate(scenarios, start=1):
        res = tools.dispatch_tool(conn, "evaluate_cs_request", {"query": query, "order_id": order_id})
        print(f"[{idx}] {res['decision_outcome']:22s} (Stage {res['stage_stopped']}) | {res['reason_code']} | mutate={res['can_auto_mutate']}")

    print("\n=== 2. Compliance Ops Batch Pre-Screening (8 SKUs) ===")
    pre = tools.dispatch_tool(conn, "run_compliance_prescreen")
    print(
        f"Evaluated: {pre['evaluated_count']} SKUs | Summary: {pre['summary']} | "
        f"Automation Deflection: {pre['automation_deflection_rate_pct']}%"
    )
    for item in pre["items"]:
        codes = ", ".join(dict.fromkeys(f["rule_code"] for f in item["findings"])) or "CLEAN"
        print(f"  - {item['submission_id']} [{item['category']:10s}/{item['risk_level']:6s}] -> {item['decision']:22s} ({codes})")

    print("\n=== 3. SQL Window Analytics: SLA Bottlenecks & Rejection Pareto ===")
    sla = tools.dispatch_tool(conn, "diagnose_sla_bottlenecks")
    print(f"Primary Bottleneck Stage: {sla['primary_bottleneck_stage']}")
    for s in sla["sla_by_stage"]:
        print(f"  #{s['bottleneck_rank']} {s['review_stage']:14s} | avg {s['avg_minutes']:5.1f}m | breach {s['breach_rate_pct']:5.1f}% | reworks={s['total_reworks']}")
    print("Pareto Top Rejection Causes:")
    for p in sla["rejection_pareto"]:
        print(f"  - {p['rule_code']:26s} ({p['severity']:8s}): {p['finding_count']}건 ({p['share_pct']}% | cum {p['cumulative_pareto_pct']}%)")

    print("\n=== 4. Human-in-the-Loop Rule Proposal ===")
    prop = tools.dispatch_tool(
        conn,
        "propose_rule_update",
        {
            "domain": "Compliance Ops",
            "proposed_title": "전기·유아 카테고리 접수 단계 KC 인증번호 필수 검증 게이트",
            "proposed_guideline": "INTAKE 단계에서 KC 인증번호 미입력·형식 오류 건을 즉시 반려해 CERT_CHECK 병목 유입을 사전 차단합니다.",
            "rationale": "SLA 병목 분석에서 CERT_CHECK 초과율 100% 및 KC 인증 오류 반복 확인",
        },
    )
    print(json.dumps(prop, ensure_ascii=False, indent=2))
    conn.close()


if __name__ == "__main__":
    run_demo()
