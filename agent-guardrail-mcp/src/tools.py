"""MCP Tool (8), Resource (3), and Prompt (2) registry."""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from . import analytics, compliance, db, guardrail
from .sql_guard import read_only_guard

ANALYTICS_SQL_PATH = db.PROJECT_ROOT / "sql" / "analytics.sql"

TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "evaluate_cs_request",
        "description": (
            "고객/운영 문의를 4단계 순차 가드레일(규칙 매칭 → 필수 파라미터 검증 → "
            "Read-Only SQL 증빙 조회 → 3단계 승인 경계 라우팅)로 판정하고 감사 로그를 기록합니다."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "사용자 또는 운영 문의 텍스트"},
                "order_id": {
                    "type": ["string", "null"],
                    "description": "선택 주문번호 (형식: ORD-YYYY-NNNN)",
                },
            },
            "required": ["query"],
        },
    },
    {
        "name": "search_policy_rules",
        "description": "7개 이해관계자 인터뷰에서 통합된 공식 업무 규칙(policy_rules)을 키워드/도메인으로 조회합니다.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "keyword": {"type": "string", "description": "검색 키워드"},
                "domain": {"type": "string", "description": "도메인 필터 (예: 배송, 품질, 프로모션)"},
            },
        },
    },
    {
        "name": "inspect_order_evidence",
        "description": "특정 주문번호의 주문 원장과 현장 증빙(배송 사진·생산 배치·프로모션 코드)을 Read-Only SQL로 조회합니다.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "order_id": {"type": "string", "description": "주문번호 (예: ORD-2026-0101)"},
            },
            "required": ["order_id"],
        },
    },
    {
        "name": "analyze_channel_bottlenecks",
        "description": "SQL CTE 및 Window Function으로 7개 인터뷰 채널의 유효 발굴률, KB 기여 비중, 우선순위를 분석합니다.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "analyze_guardrail_audit",
        "description": "가드레일 감사 로그(decision_audit_log)를 집계해 단계별 차단 비율과 반복 오류 패턴 TOP을 진단합니다.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "run_compliance_prescreen",
        "description": (
            "상품 등록·검수 대기 건에 대해 결정론적 1차 자동 검수(KC 인증 형식·금지어/과장광고·"
            "필수 표시사항)를 실행하고 Pass / Auto-Reject / Manual Review로 자동 분기합니다."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "category": {
                    "type": ["string", "null"],
                    "description": "선택 카테고리 필터 (ELECTRICAL, KIDS, FOOD, COSMETICS, LIVING, PET)",
                }
            },
        },
    },
    {
        "name": "diagnose_sla_bottlenecks",
        "description": "Read-Only SQL Window Function으로 검수 단계별 SLA 초과 병목과 반복 반려 사유 Pareto(누적 점유율)를 진단합니다.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "propose_rule_update",
        "description": (
            "신규 또는 보완이 필요한 업무 규칙을 승인 대기 큐(rule_change_proposals)에 등록합니다. "
            "Human-in-the-loop 원칙에 따라 공식 policy_rules는 직접 수정하지 않습니다."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "domain": {"type": "string", "description": "업무 도메인"},
                "proposed_title": {"type": "string", "description": "제안 규칙 제목"},
                "proposed_guideline": {"type": "string", "description": "제안 응답/처리 지침"},
                "rationale": {"type": "string", "description": "제안 근거 (반복 오류 패턴 등)"},
            },
            "required": ["domain", "proposed_title", "proposed_guideline", "rationale"],
        },
    },
]

RESOURCE_DEFINITIONS: list[dict[str, Any]] = [
    {
        "uri": "guardrail://schema/ddl",
        "name": "SQLite Normalized Schema (9 Tables)",
        "description": "전체 9개 정규화 테이블 DDL, FK 및 CHECK 제약조건",
        "mimeType": "text/plain",
    },
    {
        "uri": "guardrail://policy/rules",
        "name": "Active Policy Rules JSON",
        "description": "현재 활성화된 공식 업무 규칙 마스터 목록 (Read-Only)",
        "mimeType": "application/json",
    },
    {
        "uri": "guardrail://analytics/sql",
        "name": "Analytical SQL Playbook (CTE & Window Functions)",
        "description": "채널 효율·SLA 병목·반려 Pareto 분석용 검증 SQL 쿼리 모음",
        "mimeType": "text/plain",
    },
]

PROMPT_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "daily_compliance_ops_brief",
        "description": "일일 Compliance Ops 1차 검수 결과, SLA 최우선 병목, 가드레일 차단 추이를 종합 요약하는 운영 브리핑 프롬프트",
        "arguments": [
            {"name": "focus_category", "description": "집중 점검할 상품 카테고리 (선택)", "required": False}
        ],
    },
    {
        "name": "investigate_rejection_spike",
        "description": "특정 반려 사유 급증 원인을 Pareto SQL로 진단하고 Human-in-the-loop 규칙 개선안을 제안하는 프롬프트",
        "arguments": [
            {"name": "rule_code", "description": "집중 분석할 적발 규칙 코드 (예: KC_CERT_MISSING)", "required": True}
        ],
    },
]


def dispatch_tool(conn: sqlite3.Connection, name: str, arguments: dict[str, Any] | None = None) -> dict[str, Any]:
    """Execute a registered MCP tool by name and return structured JSON data."""
    args = arguments or {}

    if name == "evaluate_cs_request":
        query = str(args.get("query", "")).strip()
        if not query:
            raise ValueError("query is required")
        order_id = args.get("order_id")
        decision = guardrail.evaluate_request(conn, query=query, order_id=order_id)
        return decision.to_dict()

    if name == "search_policy_rules":
        with read_only_guard(conn):
            rules = analytics.search_rules(
                conn,
                keyword=args.get("keyword"),
                domain=args.get("domain"),
            )
        return {"count": len(rules), "rules": rules}

    if name == "inspect_order_evidence":
        order_id = str(args.get("order_id", "")).strip().upper()
        if not guardrail.ORDER_ID_PATTERN.match(order_id):
            raise ValueError("order_id must match format ORD-YYYY-NNNN")
        with read_only_guard(conn):
            order_snapshot, evidence = guardrail.fetch_order_and_evidence(conn, order_id)
        return {
            "found": order_snapshot is not None,
            "order": order_snapshot,
            "evidence_count": len(evidence),
            "evidence": evidence,
        }

    if name == "analyze_channel_bottlenecks":
        with read_only_guard(conn):
            return analytics.channel_efficiency_report(conn)

    if name == "analyze_guardrail_audit":
        with read_only_guard(conn):
            return analytics.guardrail_audit_report(conn)

    if name == "run_compliance_prescreen":
        return compliance.run_batch_prescreen(conn, category=args.get("category"), persist=True)

    if name == "diagnose_sla_bottlenecks":
        # Ensure findings are populated before Pareto SQL if prescreen hasn't run yet
        if conn.execute("SELECT COUNT(*) FROM compliance_findings").fetchone()[0] == 0:
            compliance.run_batch_prescreen(conn, persist=True)
        return compliance.diagnose_sla_and_pareto(conn)

    if name == "propose_rule_update":
        proposal = analytics.create_rule_proposal(
            conn,
            domain=str(args.get("domain", "")),
            proposed_title=str(args.get("proposed_title", "")),
            proposed_guideline=str(args.get("proposed_guideline", "")),
            rationale=str(args.get("rationale", "")),
        )
        return {
            "official_rules_mutated": False,
            "message": "승인 대기 큐(PENDING_APPROVAL)에 등록되었습니다. 담당자 승인 후 공식 규칙에 반영됩니다.",
            "proposal": proposal,
        }

    raise KeyError(f"Unknown tool: {name}")


def read_resource(conn: sqlite3.Connection, uri: str) -> tuple[str, str]:
    """Read an exposed MCP resource, returning (mime_type, content)."""
    if uri == "guardrail://schema/ddl":
        return "text/plain", db.SCHEMA_PATH.read_text(encoding="utf-8")

    if uri == "guardrail://policy/rules":
        with read_only_guard(conn):
            rules = analytics.search_rules(conn)
        return "application/json", json.dumps(rules, ensure_ascii=False, indent=2)

    if uri == "guardrail://analytics/sql":
        return "text/plain", ANALYTICS_SQL_PATH.read_text(encoding="utf-8")

    raise KeyError(f"Unknown resource URI: {uri}")


def get_prompt(name: str, arguments: dict[str, Any] | None = None) -> dict[str, Any]:
    """Render a structured MCP Prompt template."""
    args = arguments or {}

    if name == "daily_compliance_ops_brief":
        focus = args.get("focus_category") or "전체 카테고리"
        return {
            "description": "일일 Compliance Ops 및 가드레일 운영 브리핑",
            "messages": [
                {
                    "role": "user",
                    "content": {
                        "type": "text",
                        "text": (
                            f"[{focus}] 기준으로 다음 순서대로 도구를 실행해 일일 운영 리포트를 작성하세요:\n"
                            "1. `run_compliance_prescreen`으로 1차 자동 검수 분기율 확인\n"
                            "2. `diagnose_sla_bottlenecks`로 최우선 SLA 병목 단계와 반려 Pareto TOP 원인 도출\n"
                            "3. `analyze_guardrail_audit`으로 챗봇 차단·에스컬레이션 비율 요약\n"
                            "※ AI는 분석과 권장 조치만 제시하며, 공식 규칙 변경은 반드시 `propose_rule_update` 승인 큐로만 등록하세요."
                        ),
                    },
                }
            ],
        }

    if name == "investigate_rejection_spike":
        rule_code = str(args.get("rule_code", "")).strip()
        if not rule_code:
            raise ValueError("rule_code argument is required")
        return {
            "description": f"반려 사유({rule_code}) 급증 원인 진단 및 규칙 개선 제안",
            "messages": [
                {
                    "role": "user",
                    "content": {
                        "type": "text",
                        "text": (
                            f"`{rule_code}` 적발 건의 누적 점유율과 SLA 영향을 `diagnose_sla_bottlenecks`로 확인하고,\n"
                            "현장 매뉴얼·가드레일 보완이 필요하다면 `propose_rule_update`를 호출해 승인 대기 큐에 제안하세요."
                        ),
                    },
                }
            ],
        }

    raise KeyError(f"Unknown prompt: {name}")
