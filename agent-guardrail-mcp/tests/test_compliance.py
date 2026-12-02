"""Unit tests for Compliance Ops prescreen, SLA Pareto SQL, Read-Only SQL guard, and report."""

from __future__ import annotations

import sqlite3
import unittest

from src import compliance, db, report, sql_guard


class ComplianceAndSqlGuardTests(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = db.get_connection(":memory:")
        db.init_db(self.conn, seed=True)

    def tearDown(self) -> None:
        self.conn.close()

    def test_batch_prescreen_classifies_all_8_submissions_deterministically(self) -> None:
        res = compliance.run_batch_prescreen(self.conn, persist=True)
        self.assertEqual(res["evaluated_count"], 8)
        by_id = {item["submission_id"]: item for item in res["items"]}

        # Clean HIGH-risk electrical item -> NEVER auto-approved, must go to MANUAL_REVIEW_REQUIRED
        self.assertEqual(by_id["SUB-2026-001"]["decision"], "MANUAL_REVIEW_REQUIRED")
        self.assertEqual(by_id["SUB-2026-001"]["finding_count"], 0)

        # Missing KC cert -> AUTO_REJECT
        self.assertEqual(by_id["SUB-2026-002"]["decision"], "AUTO_REJECT")
        self.assertIn("KC_CERT_MISSING", [f["rule_code"] for f in by_id["SUB-2026-002"]["findings"]])

        # Prohibited medical claims -> AUTO_REJECT
        self.assertEqual(by_id["SUB-2026-004"]["decision"], "AUTO_REJECT")
        self.assertIn("PROHIBITED_MEDICAL_CLAIM", [f["rule_code"] for f in by_id["SUB-2026-004"]["findings"]])

        # Clean LOW-risk living item -> PRESCREEN_PASS
        self.assertEqual(by_id["SUB-2026-006"]["decision"], "PRESCREEN_PASS")

        # Invalid KC format + missing label -> AUTO_REJECT with 2 findings
        self.assertEqual(by_id["SUB-2026-008"]["decision"], "AUTO_REJECT")
        codes_008 = {f["rule_code"] for f in by_id["SUB-2026-008"]["findings"]}
        self.assertEqual(codes_008, {"KC_CERT_FORMAT_INVALID", "LABEL_INFO_INCOMPLETE"})

    def test_sla_bottleneck_and_pareto_analytics(self) -> None:
        compliance.run_batch_prescreen(self.conn, persist=True)
        diag = compliance.diagnose_sla_and_pareto(self.conn)

        self.assertEqual(diag["primary_bottleneck_stage"], "CERT_CHECK")
        self.assertGreater(len(diag["sla_by_stage"]), 0)
        self.assertEqual(diag["sla_by_stage"][0]["bottleneck_rank"], 1)

        pareto = diag["rejection_pareto"]
        self.assertGreater(len(pareto), 0)
        self.assertAlmostEqual(pareto[-1]["cumulative_pareto_pct"], 100.0, places=1)

    def test_sql_guard_blocks_all_mutating_and_stacked_queries(self) -> None:
        sql_guard.assert_read_only_sql("SELECT * FROM orders WHERE order_id = ?")
        sql_guard.assert_read_only_sql("WITH x AS (SELECT 1) SELECT * FROM x;")

        bad_queries = [
            "DROP TABLE orders",
            "DELETE FROM policy_rules",
            "UPDATE orders SET order_status = 'REFUNDED'",
            "INSERT INTO policy_rules VALUES ('x')",
            "SELECT * FROM orders; DROP TABLE orders;",
            "PRAGMA query_only = OFF",
            "   ",
        ]
        for q in bad_queries:
            with self.assertRaises(ValueError, msg=f"Should have blocked: {q}"):
                sql_guard.assert_read_only_sql(q)

    def test_pragma_read_only_guard_prevents_writes_at_engine_level(self) -> None:
        with sql_guard.read_only_guard(self.conn):
            with self.assertRaises(sqlite3.OperationalError):
                self.conn.execute("DELETE FROM orders")
        # After context exit, normal writes resume cleanly
        count = self.conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
        self.assertEqual(count, 5)

    def test_executive_markdown_report_contains_all_sections(self) -> None:
        md = report.build_markdown_report(self.conn)
        self.assertIn("# Daily Compliance Ops & AI Guardrail Report", md)
        self.assertIn("CERT_CHECK", md)
        self.assertIn("PROHIBITED_MEDICAL_CLAIM", md)
        self.assertIn("Human-in-the-Loop Pending Rule Proposals", md)


if __name__ == "__main__":
    unittest.main()
