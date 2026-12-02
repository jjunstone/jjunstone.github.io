"""Unit tests for SQL CTE/Window analytics and Human-in-the-loop rule proposals."""

from __future__ import annotations

import unittest

from src import analytics, db


class AnalyticsAndGovernanceTests(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = db.get_connection(":memory:")
        db.init_db(self.conn, seed=True)

    def tearDown(self) -> None:
        self.conn.close()

    def test_channel_efficiency_report_matches_604_questions_and_70_pct_kb(self) -> None:
        report = analytics.channel_efficiency_report(self.conn)
        summary = report["summary"]
        self.assertEqual(summary["channel_count"], 7)
        self.assertEqual(summary["total_questions_asked"], 604)
        self.assertAlmostEqual(summary["interview_kb_share_pct"], 70.0, places=1)
        self.assertAlmostEqual(summary["core_3_channel_kb_share_pct"], 48.0, places=1)
        self.assertEqual(report["channels"][0]["channel_id"], "CH-DELIVERY")
        self.assertEqual(report["channels"][0]["efficiency_rank"], 1)

    def test_guardrail_audit_report_aggregates_outcomes_and_patterns(self) -> None:
        audit = analytics.guardrail_audit_report(self.conn)
        self.assertGreaterEqual(audit["total_logged_decisions"], 9)
        reason_codes = {r["reason_code"] for r in audit["top_reason_patterns"]}
        self.assertIn("MISSING_ORDER_ID", reason_codes)
        self.assertIn("SUBJECTIVE_CLAIM_BLOCKED", reason_codes)

    def test_search_rules_is_parameterized_and_safe(self) -> None:
        normal = analytics.search_rules(self.conn, keyword="쿠폰")
        self.assertEqual(len(normal), 1)
        self.assertEqual(normal[0]["rule_id"], "RULE-PROMO-001")

        # SQL injection attempt must return 0 matches and leave policy_rules intact
        sqli = analytics.search_rules(self.conn, keyword="' OR 1=1 --")
        self.assertEqual(len(sqli), 0)
        total_rules = self.conn.execute("SELECT COUNT(*) FROM policy_rules").fetchone()[0]
        self.assertEqual(total_rules, 8)

    def test_propose_rule_update_never_mutates_official_policy_rules(self) -> None:
        before_count = self.conn.execute("SELECT COUNT(*) FROM policy_rules").fetchone()[0]
        proposal = analytics.create_rule_proposal(
            self.conn,
            domain="판매·CS·운영",
            proposed_title="해외 직구 관세 안내 규칙",
            proposed_guideline="관세 환급 문의는 관세청 안내 링크 제공 후 담당자 이관",
            rationale="감사 로그에서 NO_MATCHING_POLICY_RULE 반복 확인",
        )
        after_count = self.conn.execute("SELECT COUNT(*) FROM policy_rules").fetchone()[0]

        self.assertEqual(before_count, after_count)
        self.assertEqual(proposal["status"], "PENDING_APPROVAL")
        pending = analytics.list_pending_proposals(self.conn)
        self.assertEqual(len(pending), 1)


if __name__ == "__main__":
    unittest.main()
