# agent-guardrail-mcp

**Python · SQL · MCP(Model Context Protocol)** 기반 **결정론적 가드레일 엔진 & Compliance Ops 자동 검수 · SLA 병목 진단 서버** (`v2.0`)

포트폴리오의 [AI 에이전트 병렬 오케스트레이션 & 카카오 챗봇 구축기](https://jjunstone.github.io/portfolio/agent-task-retrospective.html)에서 정립한 **7개 이해관계자 인터뷰 KB 통합 · 4단계 순차 판정 · 3단계 승인 경계** 아키텍처를, 실제 실행·검증·CI 테스트까지 통과하는 **Python + 정규화 SQLite 9-Table + MCP Server(8 Tools · 3 Resources · 2 Prompts)**로 구현한 레포지토리입니다.

> 모든 주문·증빙·상품 검수·SLA 데이터는 특정 기업 정보가 전혀 포함되지 않은 **100% 합성(Synthetic) 운영 데이터**입니다.

---

## 핵심 아키텍처

```mermaid
flowchart LR
    A["AI Client (Claude Code / Desktop)"] -->|"MCP JSON-RPC 2.0 (stdio / Content-Length)"| B["src/server.py (FastMCP + Stdlib Fallback)"]
    B --> C["src/tools.py (8 Tools · 3 Resources · 2 Prompts)"]
    C --> D["src/guardrail.py (4-Stage CS Guardrail)"]
    C --> E["src/compliance.py (1st-Pass Prescreen & SLA Pareto)"]
    C --> F["src/analytics.py (7-Channel CTE/Window SQL)"]
    D & E & F -->|"sql_guard.py (PRAGMA query_only + ? Binding)"| G[("SQLite 9-Table Schema")]
    D --> H["decision_audit_log (Immutable Audit)"]
    C -->|"Human-in-the-Loop Only"| I["rule_change_proposals (PENDING_APPROVAL)"]
```

### 왜 이렇게 설계했는가? (AX & 안전 경계 원칙)
1. **AI 추측 및 임의 원장 변경 원천 차단**:
   - CS 가드레일(`src/guardrail.py`)은 `1. 규칙 매칭·추측 차단 → 2. 필수 파라미터 게이트(SQLi 차단) → 3. Read-Only 증빙 조회 → 4. 3단계 승인 경계`를 순차 통과하며, 어떠한 경우에도 `can_auto_mutate: false`를 강제합니다.
   - Compliance 1차 자동 검수(`src/compliance.py`)는 KC 인증번호 형식·금지어/과장광고·법정 표시사항 누락을 결정론적으로 걸러내되, **고위험 카테고리(`HIGH`)는 자동 검수를 통과해도 반드시 `MANUAL_REVIEW_REQUIRED`로 사람 승인 단계에 넘깁니다.**
2. **이중 Read-Only SQL 방어 (`src/sql_guard.py`)**:
   - 조회·분석 MCP 도구는 모두 파라미터 바인딩(`?`) + `PRAGMA query_only = ON` 엔진 레벨 잠금 + 구문 검증(`assert_read_only_sql`)으로 보호됩니다.
3. **Human-in-the-Loop 규칙 거버넌스**:
   - 반복 오류 패턴을 발견해 규칙 보완을 제안할 때도 `propose_rule_update`는 승인 대기 큐(`rule_change_proposals`, `status='PENDING_APPROVAL'`)에만 적재하며 공식 `policy_rules`를 직접 수정하지 않습니다.

---

## 프로젝트 구조

```text
agent-guardrail-mcp/
├── README.md
├── pyproject.toml
├── requirements.txt
├── .mcp.json.example                 # Claude Code / Claude Desktop MCP 연결 설정
├── sql/
│   ├── schema.sql                    # 정규화 9-Table DDL (FK · CHECK · 인덱스 7종)
│   └── analytics.sql                 # CTE · RANK() OVER · 누적 Pareto SUM() OVER 분석 SQL 4종
├── src/
│   ├── db.py                         # SQLite 초기화 및 멱등 합성 데이터 시딩
│   ├── sql_guard.py                  # Read-Only SQL 검증기 + PRAGMA query_only 컨텍스트 매니저
│   ├── guardrail.py                  # 4단계 순차 CS 가드레일 엔진 + 감사 로그
│   ├── compliance.py                 # Compliance Ops 1차 자동 검수(KC·금지어·표시사항) + SLA 병목/Pareto SQL
│   ├── analytics.py                  # 7채널 인터뷰 효율 · 가드레일 감사 집계 · 승인 대기 규칙 제안
│   ├── report.py                     # 일일 운영/컴플라이언스 Markdown 리포트 자동 생성기
│   ├── tools.py                      # MCP 8 Tools · 3 Resources · 2 Prompts 레지스트리
│   ├── server.py                     # MCP Server (FastMCP 우선 + 표준 라이브러리 stdio 폴백)
│   └── demo.py                       # 원클릭 End-to-End CLI 데모
├── reports/
│   └── daily_ops_report.md           # `python -m src.report` 자동 생성 리포트 산출물
└── tests/                            # 20건 자동화 테스트 (GitHub Actions CI 연동)
    ├── test_guardrail.py
    ├── test_compliance.py
    ├── test_analytics.py
    └── test_mcp_protocol.py
```

---

## MCP 인터페이스 명세 (8 Tools · 3 Resources · 2 Prompts)

| 구분 | 이름 | 역할 |
|---|---|---|
| **Tool** | `evaluate_cs_request(query, order_id)` | 4단계 순차 가드레일 판정 + 감사 로그 기록 |
| **Tool** | `search_policy_rules(keyword, domain)` | Read-Only 파라미터 기반 공식 업무 규칙 조회 |
| **Tool** | `inspect_order_evidence(order_id)` | 주문 원장 + 배송 사진·생산 배치·프로모션 코드 조회 |
| **Tool** | `analyze_channel_bottlenecks()` | 7채널 발굴률·누적 KB 비중 SQL Window 분석 |
| **Tool** | `analyze_guardrail_audit()` | 단계별 차단/이관 비율 및 반복 오류 패턴 집계 |
| **Tool** | `run_compliance_prescreen(category)` | KC 인증·금지어·표시사항 1차 자동 검수 & 3분기 라우팅 |
| **Tool** | `diagnose_sla_bottlenecks()` | 검수 단계별 SLA 초과 병목 랭킹 + 반려 사유 Pareto(누적 점유율) SQL |
| **Tool** | `propose_rule_update(...)` | Human-in-the-loop 규칙 변경 제안 큐(`PENDING_APPROVAL`) 등록 |
| **Resource** | `guardrail://schema/ddl` | 9-Table SQLite DDL 전문 |
| **Resource** | `guardrail://policy/rules` | 활성 공식 업무 규칙 JSON |
| **Resource** | `guardrail://analytics/sql` | CTE · Window Function · Pareto 분석 SQL 플레이북 |
| **Prompt** | `daily_compliance_ops_brief` | 일일 Compliance Ops · SLA 병목 · 가드레일 종합 브리핑 템플릿 |
| **Prompt** | `investigate_rejection_spike` | 특정 반려 사유 급증 원인 진단 및 규칙 개선 제안 템플릿 |

---

## 빠른 실행 & 검증 (Python 3.11+ · Zero-Dependency 즉시 실행)

```bash
cd agent-guardrail-mcp

# 1. 전체 단위·컴플라이언스·SQL Guard·MCP 프로토콜 테스트 (20 tests)
python -m unittest discover -s tests -v

# 2. CS 가드레일 + Compliance 1차 자동 검수 + SLA Pareto 데모 실행
python -m src.demo

# 3. 일일 운영/컴플라이언스 Markdown 리포트 자동 생성
python -m src.report

# 4. MCP stdio 서버 실행 (Claude Code / Claude Desktop 연동)
python -m src.server --stdio
```

공식 `mcp` SDK(`FastMCP`) 사용 시:
```bash
pip install -r requirements.txt
python -m src.server
```

### Claude Code / Claude Desktop 연동 (`.mcp.json.example`)
```json
{
  "mcpServers": {
    "agent-guardrail-mcp": {
      "command": "python",
      "args": ["-m", "src.server", "--stdio"],
      "cwd": "./agent-guardrail-mcp"
    }
  }
}
```
