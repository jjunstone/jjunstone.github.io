# jjunstone.github.io

[![infra-and-iac CI](https://github.com/jjunstone/jjunstone.github.io/actions/workflows/infra-and-iac-ci.yml/badge.svg)](https://github.com/jjunstone/jjunstone.github.io/actions/workflows/infra-and-iac-ci.yml)
[![agent-guardrail-mcp CI](https://github.com/jjunstone/jjunstone.github.io/actions/workflows/agent-guardrail-ci.yml/badge.svg)](https://github.com/jjunstone/jjunstone.github.io/actions/workflows/agent-guardrail-ci.yml)

인프라·데이터베이스·운영 자동화 엔지니어 **이준석**의 포트폴리오 및 실행 검증 코드 저장소입니다.  
Live Site: https://jjunstone.github.io

---

## Repository Structure

```text
jjunstone.github.io/
├── index.html                  # 메인 진입 페이지
├── career.html                 # 경력 타임라인 · 기술 스택(실무/Lab 구분)
├── assets/
│   └── header.css              # 전 페이지 공통 상단 헤더 스타일
├── portfolio/                  # 웹 포트폴리오 페이지 모음
│   ├── projects.html           # 실무 관리문서 12건 (AD · 로그 파이프라인 · MSSQL · 자동화 등)
│   ├── lab.html                # Personal Lab (프로토타입 5건 · 실행 코드 3종 연결)
│   ├── notes.html              # SSD Archive (GitHub Issues API 연동 기술 리딩 노트)
│   ├── agent-task-retrospective.html
│   ├── k8s-cicd-sim.html
│   ├── technology-map.html
│   ├── journey.html
│   └── it-team-sim.html
├── architecture-platform/      # 데이터 아키텍처 6단계 학습 노트 (journey.html 연계)
├── etc/                        # 정적 자산 (아키텍처 SVG 16종 · A4 이력서 HTML · 아이콘)
│   ├── Images/                 # 프로젝트 아키텍처 다이어그램 SVG 및 OG 이미지
│   └── files/resume.html       # A4 인쇄/PDF용 경력기술서 · 이력서
│
├── infra-automation-kit/       # [실행 코드] 실무 패턴 익명화 PowerShell(AD SSOT · ISO Drift) · MSSQL DDL · 테스트 15건
├── cloud-iac-baseline/         # [실행 코드] AzureRM Terraform 모듈(Diagnostic Settings) · OPA 7종 정책 게이트 · 9 Rego + 5 Python 테스트
├── agent-guardrail-mcp/        # [실행 코드] Python · SQLite 9-Table · Read-Only SQL Guard · MCP 서버 · 테스트 24건
└── .github/workflows/          # GitHub Actions 자동 검증 워크플로우 (PowerShell · Terraform · OPA · Python)
```

---

## Executable Packages & Local Verification

각 실행 패키지는 민감 정보 없는 합성/익명화 데이터로 구성되어 있으며, 별도 클라우드·AD 환경 없이 로컬에서 바로 검증할 수 있습니다.

| 패키지 | 주요 내용 | 검증 범위 |
|---|---|---|
| [`infra-automation-kit/`](./infra-automation-kit/README.md) | AD 5-State 멱등성·연장 중복 회수 방지, ISO 27001 Drift·수집 누락 탐지, MSSQL 3-Table·Audit DDL | PowerShell 테스트 15건 (`windows-latest` CI) |
| [`cloud-iac-baseline/`](./cloud-iac-baseline/README.md) | AzureRM 네트워크·보안·Diagnostic Settings Terraform 모듈, NSG 우회·공용 접근·태그 차단 OPA 7종 게이트 | `terraform validate` · `opa test` (9건) · `conftest` · Python 5건 (`ubuntu-latest` CI) |
| [`agent-guardrail-mcp/`](./agent-guardrail-mcp/README.md) | 4단계 CS 가드레일, 리터럴 마스킹 + `PRAGMA query_only` 이중 SQL 방어, Compliance 1차 검수·Pareto SQL | Python/MCP 테스트 24건 (`ubuntu-latest` CI) |

```bash
# 1. PowerShell 인프라 자동화 테스트 (15 tests)
powershell -NoProfile -ExecutionPolicy Bypass -File ./infra-automation-kit/tests/Run-InfraTests.ps1

# 2. IaC · OPA 기준선 무결성 테스트
python -m unittest discover -s cloud-iac-baseline/tests -v

# 3. MCP 가드레일 · SQL 방어 테스트 (24 tests)
cd agent-guardrail-mcp && python -m unittest discover -s tests -v
```
