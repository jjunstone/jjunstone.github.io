"""End-to-end tests for the MCP JSON-RPC 2.0 stdio protocol (Tools, Resources, Prompts, Framing)."""

from __future__ import annotations

import io
import json
import unittest

from src import db, server


class McpStdioProtocolTests(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = db.get_connection(":memory:")
        db.init_db(self.conn, seed=True)

    def tearDown(self) -> None:
        self.conn.close()

    def _run_newline_session(self, requests: list[dict]) -> list[dict]:
        in_buf = io.StringIO("\n".join(json.dumps(r, ensure_ascii=False) for r in requests) + "\n")
        out_buf = io.StringIO()
        server.run_stdio_loop(self.conn, in_stream=in_buf, out_stream=out_buf)
        lines = [ln for ln in out_buf.getvalue().splitlines() if ln.strip()]
        return [json.loads(ln) for ln in lines]

    def test_full_mcp_surface_tools_resources_and_prompts(self) -> None:
        responses = self._run_newline_session(
            [
                {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
                {"jsonrpc": "2.0", "method": "notifications/initialized"},
                {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
                {
                    "jsonrpc": "2.0",
                    "id": 3,
                    "method": "tools/call",
                    "params": {
                        "name": "evaluate_cs_request",
                        "arguments": {"query": "박스가 찌그러져서 왔어요", "order_id": "ORD-2026-0101"},
                    },
                },
                {
                    "jsonrpc": "2.0",
                    "id": 4,
                    "method": "tools/call",
                    "params": {"name": "run_compliance_prescreen", "arguments": {}},
                },
                {
                    "jsonrpc": "2.0",
                    "id": 5,
                    "method": "tools/call",
                    "params": {"name": "diagnose_sla_bottlenecks", "arguments": {}},
                },
                {"jsonrpc": "2.0", "id": 6, "method": "resources/list", "params": {}},
                {
                    "jsonrpc": "2.0",
                    "id": 7,
                    "method": "resources/read",
                    "params": {"uri": "guardrail://analytics/sql"},
                },
                {"jsonrpc": "2.0", "id": 8, "method": "prompts/list", "params": {}},
                {
                    "jsonrpc": "2.0",
                    "id": 9,
                    "method": "prompts/get",
                    "params": {
                        "name": "daily_compliance_ops_brief",
                        "arguments": {"focus_category": "ELECTRICAL"},
                    },
                },
            ]
        )

        self.assertEqual(len(responses), 9)

        init_res = responses[0]["result"]
        self.assertEqual(init_res["serverInfo"]["version"], "2.0.0")
        self.assertIn("prompts", init_res["capabilities"])

        tool_names = [t["name"] for t in responses[1]["result"]["tools"]]
        self.assertEqual(len(tool_names), 8)
        self.assertIn("run_compliance_prescreen", tool_names)
        self.assertIn("diagnose_sla_bottlenecks", tool_names)

        cs_payload = json.loads(responses[2]["result"]["content"][0]["text"])
        self.assertEqual(cs_payload["decision_outcome"], "CONFIRM_BEFORE_ACTION")
        self.assertFalse(cs_payload["can_auto_mutate"])

        pre_payload = json.loads(responses[3]["result"]["content"][0]["text"])
        self.assertEqual(pre_payload["evaluated_count"], 8)

        sla_payload = json.loads(responses[4]["result"]["content"][0]["text"])
        self.assertEqual(sla_payload["primary_bottleneck_stage"], "CERT_CHECK")

        self.assertEqual(len(responses[5]["result"]["resources"]), 3)
        self.assertIn("RANK() OVER", responses[6]["result"]["contents"][0]["text"])

        prompts = responses[7]["result"]["prompts"]
        self.assertEqual(len(prompts), 2)
        prompt_text = responses[8]["result"]["messages"][0]["content"]["text"]
        self.assertIn("ELECTRICAL", prompt_text)

    def test_content_length_framed_transport(self) -> None:
        req = json.dumps({"jsonrpc": "2.0", "id": 77, "method": "ping", "params": {}})
        framed_in = f"Content-Length: {len(req.encode('utf-8'))}\r\n\r\n{req}"
        out_buf = io.StringIO()
        server.run_stdio_loop(self.conn, in_stream=io.StringIO(framed_in), out_stream=out_buf)
        raw_out = out_buf.getvalue()
        self.assertTrue(raw_out.startswith("Content-Length:"))
        body = raw_out.split("\r\n\r\n", 1)[1]
        self.assertEqual(json.loads(body)["id"], 77)

    def test_unknown_method_and_invalid_tool_input(self) -> None:
        responses = self._run_newline_session(
            [
                {"jsonrpc": "2.0", "id": 10, "method": "nonexistent/method"},
                {
                    "jsonrpc": "2.0",
                    "id": 11,
                    "method": "tools/call",
                    "params": {
                        "name": "inspect_order_evidence",
                        "arguments": {"order_id": "BAD-FORMAT"},
                    },
                },
            ]
        )
        self.assertEqual(responses[0]["error"]["code"], -32601)
        self.assertTrue(responses[1]["result"]["isError"])


if __name__ == "__main__":
    unittest.main()
