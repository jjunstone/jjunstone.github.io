# Daily Compliance Ops & AI Guardrail Report

- Generated: `2026-12-02 22:51 UTC`
- Data Scope: 100% Synthetic Operational Dataset (SQLite 9-Table Schema)

## 1. Executive KPI Summary

| 영역 | 핵심 지표 | 수치 |
|---|---|---|
| Compliance 1차 자동 검수 | 자동 분기율 (Pass + Auto-Reject) | **87.5%** (8건 대상) |
| SLA 최우선 병목 구간 | 최다 SLA 초과 단계 | **CERT_CHECK** |
| 7채널 인터뷰 KB 효율 | 전체 질문 / KB 비중 | **604문 / 70.0%** |
| AI 가드레일 감사 로그 | 누적 판정 건수 | **9건** (자동 원장 변경 0건) |

## 2. Compliance Ops SLA Bottleneck Diagnosis (SQL Window Rank)

| Rank | Review Stage | Cases | Avg (min) | Max (min) | SLA Breach Rate | Reworks |
|---:|---|---:|---:|---:|---:|---:|
| 1 | `CERT_CHECK` | 3 | 231.7 | 270 | **100.0%** | 6 |
| 2 | `LEGAL_REVIEW` | 2 | 202.5 | 210 | **100.0%** | 3 |
| 3 | `LABEL_AUDIT` | 2 | 140.0 | 150 | **100.0%** | 2 |
| 4 | `FINAL_SIGN_OFF` | 1 | 45.0 | 45 | **0.0%** | 0 |
| 5 | `INTAKE` | 2 | 20.0 | 22 | **0.0%** | 0 |

## 3. Rejection Root-Cause Pareto Breakdown

| Rule Code | Severity | Findings | Share (%) | Cumulative Pareto (%) |
|---|---|---:|---:|---:|
| `PROHIBITED_MEDICAL_CLAIM` | CRITICAL | 4 | 44.4% | **44.4%** |
| `LABEL_INFO_INCOMPLETE` | MAJOR | 3 | 33.3% | **77.8%** |
| `KC_CERT_FORMAT_INVALID` | CRITICAL | 1 | 11.1% | **88.9%** |
| `KC_CERT_MISSING` | CRITICAL | 1 | 11.1% | **100.0%** |

## 4. 4-Stage Guardrail Outcome Distribution

| Decision Outcome | Stage Stopped | Count | Share (%) | Avg Latency (ms) |
|---|---:|---:|---:|---:|
| `MISSING_PARAM_BLOCK` | Stage 2 | 2 | 22.2% | 5.0 |
| `HUMAN_ESCALATION` | Stage 4 | 2 | 22.2% | 8.0 |
| `CONFIRM_BEFORE_ACTION` | Stage 4 | 2 | 22.2% | 19.5 |
| `NO_RULE_ESCALATION` | Stage 1 | 1 | 11.1% | 8.0 |
| `BLOCK_SPECULATION` | Stage 1 | 1 | 11.1% | 5.0 |
| `AUTO_ANSWER` | Stage 4 | 1 | 11.1% | 14.0 |

## 5. Human-in-the-Loop Pending Rule Proposals

현재 승인 대기 중인 규칙 제안: **0건** (공식 `policy_rules`는 승인 전까지 자동 변경되지 않음)
