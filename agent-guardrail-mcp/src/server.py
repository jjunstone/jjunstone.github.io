"""MCP (Model Context Protocol) Server for Agent Guardrail & Compliance Ops.

Supports:
  - 8 Tools, 3 Resources, 2 Prompts
  - Official `mcp.server.fastmcp.FastMCP` SDK when `mcp>=1.2.0` is installed
  - Built-in zero-dependency JSON-RPC 2.0 stdio transport supporting both
    newline-delimited JSON (MCP 2024-11-05+) and Content-Length framing.
"""

from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from pathlib import Path
from typing import Any, TextIO

from . import db, tools

SERVER_NAME = "agent-guardrail-mcp"
SERVER_VERSION = "2.0.0"
PROTOCOL_VERSION = "2024-11-05"


def handle_jsonrpc_message(
    conn: sqlite3.Connection, message: dict[str, Any]
) -> dict[str, Any] | None:
    """Process a single MCP JSON-RPC 2.0 request and return a response dict (or None)."""
    method = message.get("method")
    msg_id = message.get("id")
    params = message.get("params") or {}

    if msg_id is None and method and method.startswith("notifications/"):
        return None

    try:
        if method == "initialize":
            return _ok(
                msg_id,
                {
                    "protocolVersion": PROTOCOL_VERSION,
                    "capabilities": {
                        "tools": {"listChanged": False},
                        "resources": {"subscribe": False, "listChanged": False},
                        "prompts": {"listChanged": False},
                    },
                    "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
                },
            )

        if method == "ping":
            return _ok(msg_id, {})

        if method == "tools/list":
            return _ok(msg_id, {"tools": tools.TOOL_DEFINITIONS})

        if method == "tools/call":
            tool_name = params.get("name", "")
            tool_args = params.get("arguments") or {}
            payload = tools.dispatch_tool(conn, tool_name, tool_args)
            return _ok(
                msg_id,
                {
                    "content": [
                        {
                            "type": "text",
                            "text": json.dumps(payload, ensure_ascii=False, indent=2),
                        }
                    ],
                    "isError": False,
                },
            )

        if method == "resources/list":
            return _ok(msg_id, {"resources": tools.RESOURCE_DEFINITIONS})

        if method == "resources/read":
            uri = params.get("uri", "")
            mime_type, content = tools.read_resource(conn, uri)
            return _ok(
                msg_id,
                {"contents": [{"uri": uri, "mimeType": mime_type, "text": content}]},
            )

        if method == "prompts/list":
            return _ok(msg_id, {"prompts": tools.PROMPT_DEFINITIONS})

        if method == "prompts/get":
            prompt_name = params.get("name", "")
            prompt_args = params.get("arguments") or {}
            return _ok(msg_id, tools.get_prompt(prompt_name, prompt_args))

        return _err(msg_id, -32601, f"Method not found: {method}")

    except (KeyError, ValueError) as exc:
        if method == "tools/call":
            return _ok(
                msg_id,
                {
                    "content": [{"type": "text", "text": f"Validation error: {exc}"}],
                    "isError": True,
                },
            )
        return _err(msg_id, -32602, str(exc))
    except Exception as exc:  # pragma: no cover
        return _err(msg_id, -32603, f"Internal server error: {exc}")


def _ok(msg_id: Any, result: dict[str, Any]) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": msg_id, "result": result}


def _err(msg_id: Any, code: int, message: str) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": msg_id, "error": {"code": code, "message": message}}


def run_stdio_loop(
    conn: sqlite3.Connection,
    in_stream: TextIO | None = None,
    out_stream: TextIO | None = None,
) -> None:
    """Read JSON-RPC 2.0 messages (supports newline-delimited JSON & Content-Length headers)."""
    reader = in_stream or sys.stdin
    writer = out_stream or sys.stdout

    while True:
        raw_line = reader.readline()
        if not raw_line:
            break
        line = raw_line.strip()
        if not line:
            continue

        framed = False
        if line.lower().startswith("content-length:"):
            framed = True
            length = int(line.split(":", 1)[1].strip())
            # Consume remaining header lines until blank separator line
            while True:
                hdr = reader.readline()
                if not hdr or hdr.strip() == "":
                    break
            body = reader.read(length)
        else:
            body = line

        try:
            message = json.loads(body)
        except json.JSONDecodeError as exc:
            _write_response(writer, _err(None, -32700, f"Parse error: {exc}"), framed)
            continue

        resp = handle_jsonrpc_message(conn, message)
        if resp is not None:
            _write_response(writer, resp, framed)


def _write_response(writer: TextIO, payload: dict[str, Any], framed: bool) -> None:
    encoded = json.dumps(payload, ensure_ascii=False)
    if framed:
        byte_len = len(encoded.encode("utf-8"))
        writer.write(f"Content-Length: {byte_len}\r\n\r\n{encoded}")
    else:
        writer.write(encoded + "\n")
    writer.flush()


def try_run_fastmcp(db_path: Path | str) -> bool:
    """Use the official `mcp.server.fastmcp.FastMCP` SDK when installed."""
    try:
        from mcp.server.fastmcp import FastMCP  # type: ignore
    except ImportError:
        return False

    conn = db.get_connection(db_path)
    db.init_db(conn, seed=True)
    mcp = FastMCP(SERVER_NAME)

    @mcp.tool()
    def evaluate_cs_request(query: str, order_id: str | None = None) -> str:
        """4단계 순차 가드레일로 CS/운영 문의를 판정하고 감사 로그를 기록합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "evaluate_cs_request", {"query": query, "order_id": order_id}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def search_policy_rules(keyword: str | None = None, domain: str | None = None) -> str:
        """공식 업무 규칙(policy_rules)을 키워드/도메인으로 조회합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "search_policy_rules", {"keyword": keyword, "domain": domain}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def inspect_order_evidence(order_id: str) -> str:
        """주문 원장과 현장 증빙을 Read-Only SQL로 조회합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "inspect_order_evidence", {"order_id": order_id}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def analyze_channel_bottlenecks() -> str:
        """7개 이해관계자 채널의 발굴 효율 및 KB 비중을 SQL CTE/Window로 분석합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "analyze_channel_bottlenecks", {}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def analyze_guardrail_audit() -> str:
        """가드레일 감사 로그를 집계해 단계별 차단율과 반복 오류 패턴을 진단합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "analyze_guardrail_audit", {}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def run_compliance_prescreen(category: str | None = None) -> str:
        """상품 등록 건의 1차 컴플라이언스 자동 검수(KC 인증·금지어·표시사항)를 실행합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "run_compliance_prescreen", {"category": category}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def diagnose_sla_bottlenecks() -> str:
        """검수 단계별 SLA 초과 병목과 반려 사유 Pareto 누적 점유율을 SQL로 진단합니다."""
        return json.dumps(
            tools.dispatch_tool(conn, "diagnose_sla_bottlenecks", {}),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.tool()
    def propose_rule_update(domain: str, proposed_title: str, proposed_guideline: str, rationale: str) -> str:
        """신규/보완 규칙을 승인 대기 큐에 등록합니다 (공식 규칙 직접 변경 불가)."""
        return json.dumps(
            tools.dispatch_tool(
                conn,
                "propose_rule_update",
                {
                    "domain": domain,
                    "proposed_title": proposed_title,
                    "proposed_guideline": proposed_guideline,
                    "rationale": rationale,
                },
            ),
            ensure_ascii=False,
            indent=2,
        )

    @mcp.resource("guardrail://schema/ddl")
    def schema_ddl() -> str:
        return tools.read_resource(conn, "guardrail://schema/ddl")[1]

    @mcp.resource("guardrail://policy/rules")
    def policy_rules_resource() -> str:
        return tools.read_resource(conn, "guardrail://policy/rules")[1]

    @mcp.resource("guardrail://analytics/sql")
    def analytics_sql_resource() -> str:
        return tools.read_resource(conn, "guardrail://analytics/sql")[1]

    @mcp.prompt()
    def daily_compliance_ops_brief(focus_category: str = "") -> str:
        return tools.get_prompt("daily_compliance_ops_brief", {"focus_category": focus_category})["messages"][0]["content"]["text"]

    @mcp.prompt()
    def investigate_rejection_spike(rule_code: str) -> str:
        return tools.get_prompt("investigate_rejection_spike", {"rule_code": rule_code})["messages"][0]["content"]["text"]

    mcp.run()
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Run agent-guardrail-mcp MCP server.")
    parser.add_argument("--db", default=str(db.DEFAULT_DB_PATH), help="Path to SQLite database file")
    parser.add_argument("--stdio", action="store_true", help="Use built-in zero-dependency JSON-RPC 2.0 stdio transport")
    args = parser.parse_args()

    if not args.stdio and try_run_fastmcp(args.db):
        return

    conn = db.get_connection(args.db)
    db.init_db(conn, seed=True)
    try:
        run_stdio_loop(conn)
    finally:
        conn.close()


if __name__ == "__main__":
    main()
