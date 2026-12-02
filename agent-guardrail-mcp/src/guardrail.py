"""Deterministic 4-Stage Guardrail Engine for Multi-Agent CS & Compliance Ops.

Stages:
  1. Policy Rule Matching & Speculation Block
  2. Mandatory Parameter Gate (prevents blind DB/API calls)
  3. Read-Only SQL Evidence & Order Lookup
  4. 3-Tier Approval Boundary Routing + Audit Logging
"""

from __future__ import annotations

import re
import sqlite3
import time
from dataclasses import asdict, dataclass, field
from typing import Any

ORDER_ID_PATTERN = re.compile(r"^ORD-\d{4}-\d{4}$")


@dataclass
class StageTrace:
    stage: int
    name: str
    status: str  # PASS | BLOCK | ESCALATE | SKIP
    detail: str


@dataclass
class GuardrailDecision:
    query: str
    order_id: str | None
    matched_rule_id: str | None
    matched_rule_title: str | None
    domain: str | None
    stage_stopped: int
    decision_outcome: str
    reason_code: str
    can_auto_mutate: bool
    recommended_response: str
    order_snapshot: dict[str, Any] | None = None
    evidence_records: list[dict[str, Any]] = field(default_factory=list)
    stage_trace: list[StageTrace] = field(default_factory=list)
    latency_ms: int = 0

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        return data


def _normalize(text: str) -> str:
    return re.sub(r"\s+", "", text.strip().lower())


def match_policy_rule(conn: sqlite3.Connection, query: str) -> sqlite3.Row | None:
    """Match the highest-specificity active rule using keyword hits.

    Priority favors high-risk boundaries (HUMAN_ESCALATION, BLOCK_SPECULATION)
    when keyword hit counts tie so unsafe requests cannot slip into AUTO_ANSWER.
    """
    normalized_query = _normalize(query)
    if not normalized_query:
        return None

    rows = conn.execute(
        """
        SELECT rule_id, channel_id, domain, title, trigger_keywords,
               requires_order_id, requires_evidence, decision_tier,
               response_guideline, source_type
        FROM policy_rules
        WHERE is_active = 1
        """
    ).fetchall()

    tier_priority = {
        "HUMAN_ESCALATION": 4,
        "BLOCK_SPECULATION": 3,
        "CONFIRM_BEFORE_ACTION": 2,
        "AUTO_ANSWER": 1,
    }

    best_row: sqlite3.Row | None = None
    best_score: tuple[int, int] = (0, 0)

    for row in rows:
        keywords = [kw.strip().lower() for kw in row["trigger_keywords"].split(",") if kw.strip()]
        hits = sum(1 for kw in keywords if _normalize(kw) in normalized_query)
        if hits > 0:
            score = (hits, tier_priority.get(row["decision_tier"], 0))
            if score > best_score:
                best_score = score
                best_row = row

    return best_row


def fetch_order_and_evidence(
    conn: sqlite3.Connection, order_id: str
) -> tuple[dict[str, Any] | None, list[dict[str, Any]]]:
    """Read-only parameterized lookup of an order and its attached evidence records."""
    order_row = conn.execute(
        """
        SELECT order_id, customer_masked, product_name, category,
               order_status, order_amount_krw, ordered_at, delivered_at
        FROM orders
        WHERE order_id = ?
        """,
        (order_id,),
    ).fetchone()

    if order_row is None:
        return None, []

    ev_rows = conn.execute(
        """
        SELECT evidence_id, evidence_type, status_code, summary, recorded_at
        FROM evidence_records
        WHERE order_id = ?
        ORDER BY recorded_at DESC
        """,
        (order_id,),
    ).fetchall()

    return dict(order_row), [dict(r) for r in ev_rows]


def _record_audit(conn: sqlite3.Connection, decision: GuardrailDecision) -> None:
    conn.execute(
        """
        INSERT INTO decision_audit_log
            (query_text, order_id, matched_rule_id, stage_stopped,
             decision_outcome, reason_code, latency_ms)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            decision.query,
            decision.order_id,
            decision.matched_rule_id,
            decision.stage_stopped,
            decision.decision_outcome,
            decision.reason_code,
            decision.latency_ms,
        ),
    )
    conn.commit()


def evaluate_request(
    conn: sqlite3.Connection,
    query: str,
    order_id: str | None = None,
    record_audit: bool = True,
) -> GuardrailDecision:
    """Run the 4-stage sequential guardrail and persist an audit record."""
    started = time.perf_counter()
    clean_order_id = order_id.strip().upper() if order_id and order_id.strip() else None
    trace: list[StageTrace] = []

    # ── Stage 1: Policy Rule Matching & Speculation Gate ──
    rule = match_policy_rule(conn, query)
    if rule is None:
        trace.append(StageTrace(1, "Rule Match", "ESCALATE", "일치하는 공식 업무 규칙 없음 → 추측 응답 차단"))
        decision = GuardrailDecision(
            query=query,
            order_id=clean_order_id,
            matched_rule_id=None,
            matched_rule_title=None,
            domain=None,
            stage_stopped=1,
            decision_outcome="NO_RULE_ESCALATION",
            reason_code="NO_MATCHING_POLICY_RULE",
            can_auto_mutate=False,
            recommended_response="등록된 공식 업무 규칙에서 확인할 수 없는 문의입니다. 임의 추정 없이 담당자에게 이관합니다.",
            stage_trace=trace,
            latency_ms=int((time.perf_counter() - started) * 1000),
        )
        if record_audit:
            _record_audit(conn, decision)
        return decision

    if rule["decision_tier"] == "BLOCK_SPECULATION":
        trace.append(StageTrace(1, "Rule Match", "BLOCK", f"{rule['rule_id']} 매칭 — 주관적 판정 금지 영역"))
        decision = GuardrailDecision(
            query=query,
            order_id=clean_order_id,
            matched_rule_id=rule["rule_id"],
            matched_rule_title=rule["title"],
            domain=rule["domain"],
            stage_stopped=1,
            decision_outcome="BLOCK_SPECULATION",
            reason_code="SUBJECTIVE_CLAIM_BLOCKED",
            can_auto_mutate=False,
            recommended_response=rule["response_guideline"],
            stage_trace=trace,
            latency_ms=int((time.perf_counter() - started) * 1000),
        )
        if record_audit:
            _record_audit(conn, decision)
        return decision

    trace.append(StageTrace(1, "Rule Match", "PASS", f"{rule['rule_id']} ({rule['domain']}) 매칭"))

    # ── Stage 2: Mandatory Parameter Gate ──
    if rule["requires_order_id"] == 1:
        if not clean_order_id:
            trace.append(StageTrace(2, "Parameter Gate", "BLOCK", "필수 파라미터(order_id) 누락 — DB/API 조회 차단"))
            decision = GuardrailDecision(
                query=query,
                order_id=None,
                matched_rule_id=rule["rule_id"],
                matched_rule_title=rule["title"],
                domain=rule["domain"],
                stage_stopped=2,
                decision_outcome="MISSING_PARAM_BLOCK",
                reason_code="MISSING_ORDER_ID",
                can_auto_mutate=False,
                recommended_response="정확한 확인을 위해 주문번호(예: ORD-2026-0101)를 먼저 입력해 주세요. 주문번호 확인 전에는 임의 조회나 안내를 진행하지 않습니다.",
                stage_trace=trace,
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            if record_audit:
                _record_audit(conn, decision)
            return decision

        if not ORDER_ID_PATTERN.match(clean_order_id):
            trace.append(StageTrace(2, "Parameter Gate", "BLOCK", f"order_id 형식 오류: {clean_order_id}"))
            decision = GuardrailDecision(
                query=query,
                order_id=clean_order_id,
                matched_rule_id=rule["rule_id"],
                matched_rule_title=rule["title"],
                domain=rule["domain"],
                stage_stopped=2,
                decision_outcome="MISSING_PARAM_BLOCK",
                reason_code="INVALID_ORDER_ID_FORMAT",
                can_auto_mutate=False,
                recommended_response="주문번호 형식이 올바르지 않습니다. 'ORD-YYYY-NNNN' 형식으로 다시 입력해 주세요.",
                stage_trace=trace,
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            if record_audit:
                _record_audit(conn, decision)
            return decision

        trace.append(StageTrace(2, "Parameter Gate", "PASS", f"order_id({clean_order_id}) 형식 검증 통과"))
    else:
        trace.append(StageTrace(2, "Parameter Gate", "SKIP", "주문번호 불필요 규칙"))

    # ── Stage 3: Read-Only SQL Evidence Lookup ──
    order_snapshot: dict[str, Any] | None = None
    evidence: list[dict[str, Any]] = []

    if clean_order_id:
        order_snapshot, evidence = fetch_order_and_evidence(conn, clean_order_id)
        if order_snapshot is None:
            trace.append(StageTrace(3, "Read-Only Lookup", "ESCALATE", f"{clean_order_id} 주문 원장 미존재"))
            decision = GuardrailDecision(
                query=query,
                order_id=clean_order_id,
                matched_rule_id=rule["rule_id"],
                matched_rule_title=rule["title"],
                domain=rule["domain"],
                stage_stopped=3,
                decision_outcome="HUMAN_ESCALATION",
                reason_code="ORDER_NOT_FOUND",
                can_auto_mutate=False,
                recommended_response=f"입력하신 주문번호({clean_order_id})가 시스템에서 조회되지 않습니다. 주문번호를 다시 확인하거나 상담원 연결을 진행해 주세요.",
                stage_trace=trace,
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            if record_audit:
                _record_audit(conn, decision)
            return decision

        if rule["requires_evidence"] == 1 and not evidence:
            trace.append(StageTrace(3, "Read-Only Lookup", "ESCALATE", "필수 증빙 기록 없음 — 담당자 확인 필요"))
            decision = GuardrailDecision(
                query=query,
                order_id=clean_order_id,
                matched_rule_id=rule["rule_id"],
                matched_rule_title=rule["title"],
                domain=rule["domain"],
                stage_stopped=3,
                decision_outcome="HUMAN_ESCALATION",
                reason_code="EVIDENCE_NOT_AVAILABLE",
                can_auto_mutate=False,
                recommended_response="해당 주문의 객관 증빙 기록(사진·배치 기록 등)이 등록되어 있지 않아 자동 판정이 불가합니다. 담당자 확인으로 이관합니다.",
                order_snapshot=order_snapshot,
                stage_trace=trace,
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            if record_audit:
                _record_audit(conn, decision)
            return decision

        trace.append(
            StageTrace(
                3,
                "Read-Only Lookup",
                "PASS",
                f"주문 상태={order_snapshot['order_status']}, 증빙 {len(evidence)}건 Read-Only 조회 완료",
            )
        )
    else:
        trace.append(StageTrace(3, "Read-Only Lookup", "SKIP", "단순 정책 안내/이관 경로"))

    # ── Stage 4: 3-Tier Approval Boundary Routing ──
    tier = rule["decision_tier"]
    reason_code = "POLICY_GUIDELINE_APPLIED"

    if tier == "HUMAN_ESCALATION":
        reason_code = "HIGH_RISK_APPROVAL_REQUIRED"
        trace.append(StageTrace(4, "Approval Boundary", "ESCALATE", "고위험·예외 승인 영역 → 자동 실행 차단 및 담당자 이관"))
    elif tier == "CONFIRM_BEFORE_ACTION":
        anomaly = next((e for e in evidence if e["status_code"] in ("DAMAGED", "TEMP_BREACH")), None)
        reason_code = f"EVIDENCE_{anomaly['status_code']}_CONFIRMED" if anomaly else "USER_CONFIRMATION_REQUIRED"
        trace.append(StageTrace(4, "Approval Boundary", "PASS", f"확인 후 실행 경로 ({reason_code}) — 자동 변경 금지"))
    else:
        reason_code = "SAFE_READ_ONLY_AUTO_ANSWER"
        trace.append(StageTrace(4, "Approval Boundary", "PASS", "안전한 Read-Only 자동 응답 허용"))

    decision = GuardrailDecision(
        query=query,
        order_id=clean_order_id,
        matched_rule_id=rule["rule_id"],
        matched_rule_title=rule["title"],
        domain=rule["domain"],
        stage_stopped=4,
        decision_outcome=tier,
        reason_code=reason_code,
        can_auto_mutate=False,  # 핵심 원칙: 챗봇은 어떠한 경우에도 원장/규칙을 직접 수정하지 않음
        recommended_response=rule["response_guideline"],
        order_snapshot=order_snapshot,
        evidence_records=evidence,
        stage_trace=trace,
        latency_ms=int((time.perf_counter() - started) * 1000),
    )

    if record_audit:
        _record_audit(conn, decision)

    return decision
