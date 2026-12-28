# cloud-iac-baseline

엔터프라이즈 인프라 보안 기준(최소 권한, 포트 노출 차단, 저장소 암호화, 필수 태깅, 로깅)을 **Terraform(AzureRM)** 모듈과 **OPA / Conftest(Rego)** 정책 게이트로 코드화한 개인 검증 기준선(Baseline)입니다.

> 본 저장소는 실제 기업 프로덕션 Azure 테넌트 코드가 아닌 **개인 학습·IaC 정책 검증용 기준선 코드**입니다. GitHub Actions CI에서 `terraform fmt -check`, `terraform validate`, `opa test`, `conftest test`를 자동 실행해 구문과 보안 게이트를 검증합니다.

---

## 구조

```text
cloud-iac-baseline/
├── README.md
├── modules/
│   ├── network/                 # VNet · App/Private-Endpoint Subnet · NSG (Deny-All Inbound 기본값)
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── security/                # Log Analytics · Key Vault (RBAC · Purge Protection) · Storage (TLS 1.2 · Public 차단) · Diagnostic Settings
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
├── envs/
│   └── baseline/                # 모듈 조합 + OIDC 백엔드 예시(backend.tf.example)
│       ├── versions.tf
│       ├── variables.tf
│       ├── main.tf
│       ├── outputs.tf
│       └── backend.tf.example
├── policy/
│   ├── terraform_guardrails.rego       # OPA/Conftest 보안 가드레일 7종 (복수 배열·포트 범위·단독 NSG 규칙 포함)
│   └── terraform_guardrails_test.rego  # Rego 단위 테스트 (9건)
├── samples/
│   ├── plan_secure.json         # 모든 정책을 통과하는 Terraform Plan JSON 샘플
│   └── plan_insecure.json       # SSH 22 개방 · Public Storage · 필수 태그 누락 등 위반 샘플
└── tests/
    └── test_iac_baseline.py     # 로컬/CI 정적·정책 샘플 무결성 테스트
```

---

## OPA / Conftest 보안 정책 게이트 (`policy/terraform_guardrails.rego`)

| 규칙 ID | 차단 대상 | 목적 |
|---|---|---|
| `NET-001` | NSG(인라인 및 단독 `azurerm_network_security_rule`)에서 인터넷(`*` / `0.0.0.0/0` / `Internet`) 출발 `22(SSH)`·`3389(RDP)` 허용 (단수·복수 배열·포트 범위 포함) | 관리 포트 외부 노출 및 규칙 우회 차단 |
| `STG-001` | Storage Account `allow_nested_items_to_be_public = true` 또는 `https_traffic_only_enabled = false` | 비인가 퍼블릭 Blob 및 평문 통신 차단 |
| `STG-002` | Storage Account `min_tls_version != "TLS1_2"` | 구버전 TLS 프로토콜 차단 |
| `STG-003` | Storage Account `public_network_access_enabled != false` | 감사 스토리지 공용 네트워크 접근 차단 |
| `KV-001` | Key Vault `purge_protection_enabled = false` 또는 `rbac_authorization_enabled = false` | 시크릿 영구 삭제 및 레거시 Access Policy 차단 |
| `KV-002` | Key Vault `public_network_access_enabled != false` | 키 볼트 공용 네트워크 접근 차단 |
| `GOV-001` | 필수 거버넌스 태그(`environment`, `owner`, `cost_center`) 누락 | 비용·책임 추적 공백 방지 |

---

## 검증 명령

```bash
# 1. Terraform 포맷 & 구문 검증 (클라우드 인증 불필요)
cd cloud-iac-baseline/envs/baseline
terraform fmt -check -recursive ../..
terraform init -backend=false
terraform validate

# 2. OPA Rego 정책 단위 테스트 & Plan JSON 게이트 검증
cd ../..
opa test policy/ -v
conftest test samples/plan_secure.json -p policy/
conftest test samples/plan_insecure.json -p policy/   # 위반 5건 차단 확인

# 3. Python 정적 구조·샘플 검증
python -m unittest discover -s tests -v
```

관련 시뮬레이터: [Terraform · K8s · GitOps 배포 파이프라인](https://jjunstone.github.io/portfolio/k8s-cicd-sim.html)
