"""Read-Only SQL Safety Guard for AI/MCP query execution boundaries.

Ensures inspection and analytics helpers can never execute mutating DDL/DML
statements even if untrusted SQL strings were ever passed to a query runner.
"""

from __future__ import annotations

import re
import sqlite3
from contextlib import contextmanager
from typing import Iterator

FORBIDDEN_SQL_TOKENS = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE|TRUNCATE|CREATE|ATTACH|DETACH|VACUUM|REINDEX|PRAGMA)\b",
    re.IGNORECASE,
)


def assert_read_only_sql(sql: str) -> None:
    """Validate that a SQL statement is strictly a single SELECT / WITH read query."""
    cleaned = re.sub(r"--[^\n]*", "", sql).strip()
    cleaned = re.sub(r"/\*.*?\*/", "", cleaned, flags=re.DOTALL).strip()

    if not cleaned:
        raise ValueError("Empty SQL statement is not permitted")

    # Block stacked queries (semicolon followed by another statement)
    stripped_trailing = cleaned.rstrip(";").strip()
    if ";" in stripped_trailing:
        raise ValueError("Multiple stacked SQL statements are blocked")

    if not re.match(r"^(SELECT|WITH)\b", stripped_trailing, re.IGNORECASE):
        raise ValueError("Only SELECT / WITH read-only queries are allowed")

    match = FORBIDDEN_SQL_TOKENS.search(stripped_trailing)
    if match:
        raise ValueError(f"Mutating SQL keyword blocked: {match.group(1).upper()}")


@contextmanager
def read_only_guard(conn: sqlite3.Connection) -> Iterator[sqlite3.Connection]:
    """Temporarily enforce SQLite PRAGMA query_only = ON for read-only tool scopes."""
    prev = conn.execute("PRAGMA query_only").fetchone()[0]
    conn.execute("PRAGMA query_only = ON")
    try:
        yield conn
    finally:
        conn.execute(f"PRAGMA query_only = {int(prev)}")
