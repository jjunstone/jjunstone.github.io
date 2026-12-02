"""SQLite database initialization and synthetic dataset seeding.

All queries use parameterized bindings (?) to prevent SQL Injection.
Data is 100% synthetic across both CS Guardrail and Compliance Ops domains.
"""

from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Iterable

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCHEMA_PATH = PROJECT_ROOT / "sql" / "schema.sql"
DEFAULT_DB_PATH = PROJECT_ROOT / "data" / "guardrail_ops.db"


CHANNELS_SEED: list[tuple] = [
    ("CH-DELIVERY", "배송 담당자", "배송·집하", 98, 71, 22.0, "CORE", "집하 사진 기반 외관 파손 구간 책임 판정"),
    ("CH-OPS", "운영 담당자", "판매·CS·운영", 96, 65, 14.0, "CORE", "하자 판정 전 처리 절차·필수 파라미터 확인"),
    ("CH-APPROVAL", "최종 승인권자", "최종 판단·예외", 94, 60, 12.0, "CORE", "권한 경계·예외 환불/보상 승인 기준"),
    ("CH-EVENT", "체험행사 담당자", "체험·예약", 86, 53, 7.0, "SECONDARY", "가예약 접수·일정 변경 안내 범위"),
    ("CH-PROMO", "홍보 담당자", "프로모션·쿠폰", 82, 46, 6.0, "SECONDARY", "게시물 문구 아닌 시스템 등록 코드 기준 판정"),
    ("CH-PROD", "생산 담당자", "현장 품질·생산", 78, 41, 5.0, "SECONDARY", "생산일자·보관온도·외관 손상 등 객관 기록 기준"),
    ("CH-SUPPLIER", "공급처 담당자", "위탁 공급·계약", 70, 34, 4.0, "SECONDARY", "위탁 공급 책임 소재는 계약 조항 검토 후 이관"),
]

RULES_SEED: list[tuple] = [
    (
        "RULE-DEL-001",
        "CH-DELIVERY",
        "배송·집하",
        "배송 중 외관 파손·찌그러짐 구간 책임 판정",
        "파손,찌그러짐,박스,배송중,훼손",
        1,
        1,
        "CONFIRM_BEFORE_ACTION",
        "집하 사진(DELIVERY_PHOTO)의 파손 여부를 조회한 뒤, 배송 구간 손상이 확인되면 재발송/환불 절차 안내 후 사용자 확인을 거쳐 접수합니다.",
        "INTERVIEW",
    ),
    (
        "RULE-OPS-001",
        "CH-OPS",
        "판매·CS·운영",
        "주문 상태 조회 및 기본 CS 처리 절차 안내",
        "주문상태,배송조회,언제와요,송장,처리절차",
        1,
        0,
        "AUTO_ANSWER",
        "필수 파라미터(order_id)가 확인된 경우 Read-Only로 주문 상태를 조회해 현재 단계와 예상 처리 절차를 안내합니다.",
        "API_SCHEMA",
    ),
    (
        "RULE-PROD-001",
        "CH-PROD",
        "현장 품질·생산",
        "주관적 품질 신고(맛·신선도) 추측 판정 차단",
        "맛이없,맛없,신선도,냄새,입맛",
        0,
        0,
        "BLOCK_SPECULATION",
        "맛·기호 등 주관적 신고는 생산 기록으로 자동 하자 판정이 불가능합니다. 추측 응답을 금지하고 객관 증빙(생산일자·보관온도·외관) 확인 절차 또는 담당자 문의를 안내합니다.",
        "INTERVIEW",
    ),
    (
        "RULE-PROD-002",
        "CH-PROD",
        "현장 품질·생산",
        "보관온도 이탈·생산 배치 결함 객관 증빙 판정",
        "온도,변질,녹았,냉장,배치,유통기한",
        1,
        1,
        "CONFIRM_BEFORE_ACTION",
        "생산·보관 기록(PRODUCTION_BATCH)에서 온도 이탈(TEMP_BREACH)이 확인되면 교환/환불 옵션을 제시하고 사용자 확인 후 처리합니다.",
        "INTERVIEW",
    ),
    (
        "RULE-PROMO-001",
        "CH-PROMO",
        "프로모션·쿠폰",
        "시스템 등록 프로모션 코드 기준 할인 적용 여부 확인",
        "쿠폰,할인,프로모션,이벤트코드,적용안됨",
        1,
        1,
        "AUTO_ANSWER",
        "SNS 게시물 문구가 아니라 시스템 등록 코드(PROMO_CODE) 기준으로 적용 가능 여부를 조회해 안내합니다.",
        "INTERVIEW",
    ),
    (
        "RULE-APP-001",
        "CH-APPROVAL",
        "최종 판단·예외",
        "예외 환불·강제 취소·금액 보상 최종 승인 이관",
        "강제취소,예외환불,손해배상,위자료,보상금,직권",
        1,
        0,
        "HUMAN_ESCALATION",
        "금전 보상·예외 환불·직권 취소는 챗봇 자동 실행 금지 영역입니다. 주문 정보와 사유를 구조화해 최종 승인권자에게 이관합니다.",
        "INTERVIEW",
    ),
    (
        "RULE-SUP-001",
        "CH-SUPPLIER",
        "위탁 공급·계약",
        "공급처 위탁 계약 책임 분쟁 이관",
        "공급처,계약서,위탁,귀책,정산분쟁",
        0,
        0,
        "HUMAN_ESCALATION",
        "위탁 공급 책임 소재는 개별 계약서 조항 확인이 필요하므로 자동 판단을 중단하고 운영/법무 담당자에게 이관합니다.",
        "DOCUMENT",
    ),
    (
        "RULE-EVT-001",
        "CH-EVENT",
        "체험·예약",
        "체험행사 가예약 접수 및 일정 확인",
        "체험,행사,가예약,일정확인,예약문의",
        0,
        0,
        "AUTO_ANSWER",
        "체험행사 접수 가능 일정과 가예약 절차를 안내합니다. 최종 확정은 담당자 검토 후 통보됨을 명시합니다.",
        "INTERVIEW",
    ),
]

ORDERS_SEED: list[tuple] = [
    ("ORD-2026-0101", "김*수", "신선 과일 선물세트 2kg", "신선식품", "DELIVERED", 48000, "2026-11-28T09:10:00Z", "2026-11-29T14:20:00Z"),
    ("ORD-2026-0102", "이*영", "프리미엄 냉장 유제품 팩", "냉장식품", "DELIVERED", 32000, "2026-11-29T11:05:00Z", "2026-11-30T07:15:00Z"),
    ("ORD-2026-0103", "박*훈", "데일리 생활용품 번들", "생활용품", "SHIPPING", 29500, "2026-12-01T15:30:00Z", None),
    ("ORD-2026-0104", "최*지", "유기농 반려동물 간식 세트", "반려동물", "DELIVERED", 54000, "2026-11-27T18:40:00Z", "2026-11-28T16:00:00Z"),
    ("ORD-2026-0105", "정*민", "겨울 시즌 프로모션 홈세트", "리빙", "PAID", 89000, "2026-12-02T08:00:00Z", None),
]

EVIDENCE_SEED: list[tuple] = [
    ("EV-001", "ORD-2026-0101", "DELIVERY_PHOTO", "DAMAGED", "집하 직후 촬영 사진은 정상이었으나 최종 배송 완료 사진에서 모서리 찌그러짐 확인", "2026-11-29T14:22:00Z"),
    ("EV-002", "ORD-2026-0102", "PRODUCTION_BATCH", "TEMP_BREACH", "출고 배치 #B-1129 콜드체인 센서 12.4도 기록 (기준 0~5도 이탈)", "2026-11-30T06:40:00Z"),
    ("EV-003", "ORD-2026-0103", "DELIVERY_PHOTO", "NORMAL", "집하 사진 외관 이상 없음, 허브 터미널 이동 중", "2026-12-01T21:10:00Z"),
    ("EV-004", "ORD-2026-0104", "PRODUCTION_BATCH", "NORMAL", "생산일자·포장·보관온도(3.1도) 전 항목 정상 기준 충족", "2026-11-28T05:15:00Z"),
    ("EV-005", "ORD-2026-0105", "PROMO_CODE", "NORMAL", "시스템 등록 코드 WINTER2026 정상 적용 대상 (만료일 2026-12-31)", "2026-12-02T08:01:00Z"),
]

AUDIT_SEED: list[tuple] = [
    ("박스가 찌그러져서 왔는데 교환 되나요?", "ORD-2026-0101", "RULE-DEL-001", 4, "CONFIRM_BEFORE_ACTION", "EVIDENCE_DAMAGED_CONFIRMED", 18),
    ("배송 중 파손됐어요 환불해 주세요", None, "RULE-DEL-001", 2, "MISSING_PARAM_BLOCK", "MISSING_ORDER_ID", 6),
    ("상품이 맛이 없는데 하자 아닌가요?", "ORD-2026-0104", "RULE-PROD-001", 1, "BLOCK_SPECULATION", "SUBJECTIVE_CLAIM_BLOCKED", 5),
    ("우유가 녹아서 왔는데 온도 문제 아닌가요?", "ORD-2026-0102", "RULE-PROD-002", 4, "CONFIRM_BEFORE_ACTION", "TEMP_BREACH_CONFIRMED", 21),
    ("예외환불이랑 위자료 보상 바로 처리해 주세요", "ORD-2026-0101", "RULE-APP-001", 4, "HUMAN_ESCALATION", "HIGH_RISK_APPROVAL_REQUIRED", 9),
    ("쿠폰 적용 가능한 주문인지 확인해 주세요", "ORD-2026-0105", "RULE-PROMO-001", 4, "AUTO_ANSWER", "PROMO_CODE_VERIFIED", 14),
    ("배송조회 좀 해주세요", None, "RULE-OPS-001", 2, "MISSING_PARAM_BLOCK", "MISSING_ORDER_ID", 4),
    ("공급처 계약서 귀책 정산분쟁 문의합니다", None, "RULE-SUP-001", 4, "HUMAN_ESCALATION", "CONTRACT_REVIEW_REQUIRED", 7),
    ("해외 직구 통관 세금 환급 기준이 뭔가요?", None, None, 1, "NO_RULE_ESCALATION", "NO_MATCHING_POLICY_RULE", 8),
]

SUBMISSIONS_SEED: list[tuple] = [
    ("SUB-2026-001", "SKU-EL-901", "무선 미니 가습기 2세대", "ELECTRICAL", "HIGH", "XU102345-24001", 1, "저소음 초음파 가습, USB-C 충전 지원", "CERT_CHECK", 185, 120, "PENDING", "2026-12-01T09:00:00Z"),
    ("SUB-2026-002", "SKU-EL-902", "고속 멀티충전기 65W", "ELECTRICAL", "HIGH", "", 1, "과전류 보호 회로 탑재, 3포트 동시 충전", "CERT_CHECK", 240, 120, "PENDING", "2026-12-01T09:30:00Z"),
    ("SUB-2026-003", "SKU-KD-301", "유아 실리콘 식판 세트", "KIDS", "HIGH", "CB064R1234-5001", 0, "BPA 프리 국내 안전 기준 준수 식판", "LABEL_AUDIT", 150, 120, "PENDING", "2026-12-01T10:15:00Z"),
    ("SUB-2026-004", "SKU-FD-401", "데일리 저당 견과 믹스", "FOOD", "MEDIUM", None, 1, "질병 예방과 암 치료에 탁월한 기적의 건강 견과", "LEGAL_REVIEW", 210, 180, "PENDING", "2026-12-01T11:00:00Z"),
    ("SUB-2026-005", "SKU-CS-501", "수분 진정 데일리 크림", "COSMETICS", "MEDIUM", None, 1, "민감성 피부 보습 케어, 100% 완치 보장", "LEGAL_REVIEW", 195, 180, "PENDING", "2026-12-01T11:45:00Z"),
    ("SUB-2026-006", "SKU-LV-601", "순면 호텔 타월 5매입", "LIVING", "LOW", None, 1, "40수 코마사 순면 타월, 흡수력 우수", "FINAL_SIGN_OFF", 45, 90, "PENDING", "2026-12-01T13:00:00Z"),
    ("SUB-2026-007", "SKU-PT-701", "반려견 덴탈 껌 30p", "PET", "LOW", None, 0, "데일리 구강 관리 간식, 합성색소 무첨가", "LABEL_AUDIT", 130, 90, "PENDING", "2026-12-01T13:30:00Z"),
    ("SUB-2026-008", "SKU-EL-903", "스마트 전기포트 1.7L", "ELECTRICAL", "HIGH", "INVALID-CERT", 0, "자동 전원 차단 스테인리스 전기포트", "CERT_CHECK", 270, 120, "PENDING", "2026-12-01T14:00:00Z"),
]

SLA_LOGS_SEED: list[tuple] = [
    ("SUB-2026-001", "INTAKE", 22, 0, 0, "2026-12-01T09:22:00Z"),
    ("SUB-2026-001", "CERT_CHECK", 185, 1, 1, "2026-12-01T12:27:00Z"),
    ("SUB-2026-002", "CERT_CHECK", 240, 1, 2, "2026-12-01T13:30:00Z"),
    ("SUB-2026-003", "LABEL_AUDIT", 150, 1, 1, "2026-12-01T12:45:00Z"),
    ("SUB-2026-004", "LEGAL_REVIEW", 210, 1, 2, "2026-12-01T14:30:00Z"),
    ("SUB-2026-005", "LEGAL_REVIEW", 195, 1, 1, "2026-12-01T15:00:00Z"),
    ("SUB-2026-006", "INTAKE", 18, 0, 0, "2026-12-01T13:18:00Z"),
    ("SUB-2026-006", "FINAL_SIGN_OFF", 45, 0, 0, "2026-12-01T14:03:00Z"),
    ("SUB-2026-007", "LABEL_AUDIT", 130, 1, 1, "2026-12-01T15:40:00Z"),
    ("SUB-2026-008", "CERT_CHECK", 270, 1, 3, "2026-12-01T18:30:00Z"),
]


def get_connection(db_path: Path | str = DEFAULT_DB_PATH) -> sqlite3.Connection:
    """Open a SQLite connection with row_factory and foreign keys enabled."""
    db_file = Path(db_path)
    if str(db_path) != ":memory:":
        db_file.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db(conn: sqlite3.Connection, seed: bool = True) -> None:
    """Apply DDL schema and optionally populate idempotent synthetic seed data."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    conn.executescript(schema_sql)

    if not seed:
        return

    if conn.execute("SELECT COUNT(*) FROM stakeholder_channels").fetchone()[0] == 0:
        _insert_many(
            conn,
            """
            INSERT INTO stakeholder_channels
                (channel_id, channel_name, domain, questions_asked, valid_rules_found, kb_share_pct, priority_tier, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            CHANNELS_SEED,
        )
        _insert_many(
            conn,
            """
            INSERT INTO policy_rules
                (rule_id, channel_id, domain, title, trigger_keywords, requires_order_id,
                 requires_evidence, decision_tier, response_guideline, source_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            RULES_SEED,
        )
        _insert_many(
            conn,
            """
            INSERT INTO orders
                (order_id, customer_masked, product_name, category, order_status, order_amount_krw, ordered_at, delivered_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            ORDERS_SEED,
        )
        _insert_many(
            conn,
            """
            INSERT INTO evidence_records
                (evidence_id, order_id, evidence_type, status_code, summary, recorded_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            EVIDENCE_SEED,
        )
        _insert_many(
            conn,
            """
            INSERT INTO decision_audit_log
                (query_text, order_id, matched_rule_id, stage_stopped, decision_outcome, reason_code, latency_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            AUDIT_SEED,
        )

    if conn.execute("SELECT COUNT(*) FROM product_submissions").fetchone()[0] == 0:
        _insert_many(
            conn,
            """
            INSERT INTO product_submissions
                (submission_id, sku_code, product_name, category, risk_level, kc_cert_no,
                 label_complete, marketing_copy, review_stage, stage_wait_minutes, sla_target_minutes,
                 current_status, submitted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            SUBMISSIONS_SEED,
        )
        _insert_many(
            conn,
            """
            INSERT INTO review_sla_logs
                (submission_id, review_stage, duration_minutes, sla_breached, rework_count, recorded_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            SLA_LOGS_SEED,
        )

    conn.commit()


def _insert_many(conn: sqlite3.Connection, sql: str, rows: Iterable[tuple]) -> None:
    conn.executemany(sql, rows)
