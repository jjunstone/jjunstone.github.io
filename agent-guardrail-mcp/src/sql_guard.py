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
SINGLE_QUOTED_LITERAL_RE = re.compile(r"'(?:''|[^'])*'")


def assert_read_only_sql(sql: str) -> None:
    """Validate that a SQL statement is strictly a single SELECT / WITH read query."""
    # Strip SQL comments first, then mask single-quoted string literals so valid
    # search values like '%update%' or 'delete requested' do not trigger false positives.
    no_comments = re.sub(r"--[^\n]*", "", sql)
    no_comments = re.sub(r"/\*.*?\*/", "", no_comments, flags=re.DOTALL).strip()

    if not no_comments:
        raise ValueError("Empty SQL statement is not permitted")

    masked = SINGLE_QUOTED_LITERAL_RE.sub("''", no_comments).strip()
    stripped_trailing = masked.rstrip(";").strip()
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
