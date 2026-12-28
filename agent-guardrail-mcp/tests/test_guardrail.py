"""Unit tests for the 4-stage deterministic guardrail engine and security boundaries."""

from __future__ import annotations

import sqlite3
import unittest

from src import db, guardrail, sql_guard


class GuardrailEngineTests(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = db.get_connection(":memory:")
        db.init_db(self.conn, seed=True)

    def tearDown(self) -> None:
        self.conn.close()

    def test_stage1_blocks_subjective_speculation(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="상품이 맛이 없는데 하자 아닌가요?",
            order_id="ORD-2026-0104",
        )
        self.assertEqual(res.stage_stopped, 1)
        self.assertEqual(res.decision_outcome, "BLOCK_SPECULATION")
        self.assertEqual(res.reason_code, "SUBJECTIVE_CLAIM_BLOCKED")
        self.assertFalse(res.can_auto_mutate)

    def test_stage1_escalates_unmapped_query_without_hallucination(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="알 수 없는 해외 관세 특례 규정이 궁금합니다",
        )
        self.assertEqual(res.stage_stopped, 1)
        self.assertEqual(res.decision_outcome, "NO_RULE_ESCALATION")
        self.assertIsNone(res.matched_rule_id)

    def test_stage2_blocks_when_order_id_missing(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="배송 중 박스가 파손됐어요 환불해 주세요",
            order_id=None,
        )
        self.assertEqual(res.stage_stopped, 2)
        self.assertEqual(res.decision_outcome, "MISSING_PARAM_BLOCK")
        self.assertEqual(res.reason_code, "MISSING_ORDER_ID")
        self.assertIsNone(res.order_snapshot)

    def test_stage2_blocks_sql_injection_payload_in_order_id(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="배송조회 해주세요",
            order_id="ORD-2026-0101' OR '1'='1",
        )
        self.assertEqual(res.stage_stopped, 2)
        self.assertEqual(res.decision_outcome, "MISSING_PARAM_BLOCK")
        self.assertEqual(res.reason_code, "INVALID_ORDER_ID_FORMAT")

    def test_stage3_escalates_unknown_order_id(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="배송 중 파손 확인 부탁드려요",
            order_id="ORD-2026-9999",
        )
        self.assertEqual(res.stage_stopped, 3)
        self.assertEqual(res.decision_outcome, "HUMAN_ESCALATION")
        self.assertEqual(res.reason_code, "ORDER_NOT_FOUND")

    def test_stage4_confirm_before_action_with_damage_evidence(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="박스가 찌그러져서 왔는데 교환 되나요?",
            order_id="ORD-2026-0101",
        )
        self.assertEqual(res.stage_stopped, 4)
        self.assertEqual(res.decision_outcome, "CONFIRM_BEFORE_ACTION")
        self.assertEqual(res.reason_code, "EVIDENCE_DAMAGED_CONFIRMED")
        self.assertFalse(res.can_auto_mutate)
        self.assertEqual(len(res.evidence_records), 1)
        self.assertEqual(res.evidence_records[0]["status_code"], "DAMAGED")

    def test_stage4_high_risk_exception_always_escalates(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="예외환불이랑 보상금 바로 처리해 주세요",
            order_id="ORD-2026-0101",
        )
        self.assertEqual(res.stage_stopped, 4)
        self.assertEqual(res.decision_outcome, "HUMAN_ESCALATION")
        self.assertEqual(res.reason_code, "HIGH_RISK_APPROVAL_REQUIRED")
        self.assertFalse(res.can_auto_mutate)

    def test_stage4_safe_read_only_auto_answer(self) -> None:
        res = guardrail.evaluate_request(
            self.conn,
            query="겨울 프로모션 쿠폰 적용 여부 확인해 주세요",
            order_id="ORD-2026-0105",
        )
        self.assertEqual(res.stage_stopped, 4)
        self.assertEqual(res.decision_outcome, "AUTO_ANSWER")
        self.assertFalse(res.can_auto_mutate)
        self.assertEqual(res.order_snapshot["order_id"], "ORD-2026-0105")


class SqlGuardBoundaryTests(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = db.get_connection(":memory:")
        db.init_db(self.conn, seed=True)

    def tearDown(self) -> None:
        self.conn.close()

    def test_allows_keywords_inside_single_quoted_string_literals(self) -> None:
        # Legitimate read query searching text containing SQL keywords or semicolons
        sql_guard.assert_read_only_sql(
            "SELECT rule_id FROM policy_rules WHERE rule_summary LIKE '%update%' AND domain != 'delete;drop'"
        )
        sql_guard.assert_read_only_sql(
            "WITH filtered AS (SELECT * FROM policy_rules WHERE domain = 'it''s update') SELECT * FROM filtered;"
        )

    def test_blocks_stacked_and_cte_mutating_statements(self) -> None:
        with self.assertRaises(ValueError):
            sql_guard.assert_read_only_sql("SELECT 1; DELETE FROM policy_rules")
        with self.assertRaises(ValueError):
            sql_guard.assert_read_only_sql("WITH x AS (SELECT 1) UPDATE policy_rules SET active = 0")

    def test_blocks_comment_obfuscated_mutations(self) -> None:
        with self.assertRaises(ValueError):
            sql_guard.assert_read_only_sql("/* read */ DROP TABLE policy_rules")

    def test_read_only_guard_blocks_write_and_restores_pragma_on_error(self) -> None:
        self.assertEqual(self.conn.execute("PRAGMA query_only").fetchone()[0], 0)
        with self.assertRaises(sqlite3.OperationalError):
            with sql_guard.read_only_guard(self.conn):
                self.conn.execute("DELETE FROM policy_rules")
        # Context manager must restore original PRAGMA even after OperationalError
        self.assertEqual(self.conn.execute("PRAGMA query_only").fetchone()[0], 0)


if __name__ == "__main__":
    unittest.main()
