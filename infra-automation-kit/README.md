# infra-automation-kit

사내 인프라·보안 운영에서 검증한 **권한 자동화(AD SSOT 상태머신)**, **Windows ISO 27001 기준선 점검 및 설정 변경(Drift) 탐지**, **MSSQL 3-Table · 감사 로그 패턴**을 민감 정보 없이 일반화·익명화해 실행·테스트 가능하게 정리한 스크립트 모음입니다.

> 본 저장소의 모든 계정명, 그룹명, 서버명, 샘플 스냅샷은 **100% 익명화된 테스트 데이터**입니다. 로컬 및 CI 환경에서는 `-Provider Mock`으로 AD 도메인 컨트롤러 없이 전체 상태 전이와 멱등성을 검증할 수 있습니다.

---

## 구성

```text
infra-automation-kit/
├── README.md
├── scripts/
│   ├── Invoke-AdAccessSync.ps1      # AD SSOT 5-State 상태머신 · 멱등성 반영/만료 회수
│   └── Invoke-IsoBaselineAudit.ps1  # 5대 보안 영역 정규화 점검 + 전일 대비 Drift 탐지
├── sql/
│   ├── ad_access_3table.sql         # PolicyMaster / AccessRequest / UserPolicyGrant DDL + Covering Index
│   └── mssql_audit_and_index.sql    # 메타 컬럼 · DML 감사 트리거 · 복합 인덱스/권한 축소 패턴
├── samples/
│   ├── access_requests.json         # 상태머신 검증용 샘플 요청 데이터
│   ├── baseline_prev.json           # 전일 보안 점검 스냅샷(샘플)
│   └── baseline_curr.json           # 당일 보안 점검 스냅샷(Drift 포함 샘플)
└── tests/
    └── Run-InfraTests.ps1           # Windows PowerShell 5.1 / pwsh 7 호환 자동화 테스트 (15건)
```

---

## 설계 핵심

1. **AD 그룹 단일 축(SSOT) & 멱등성 (`Invoke-AdAccessSync.ps1`)**
   - 상태 모델: `REQUESTED -> APPROVED -> APPLIED -> REVOKED` (반려 `REJECTED`, 실패 재시도 `FAILED_RETRY`)
   - 단주기 반영(`-Mode Apply`)과 야간 만료 회수(`-Mode RevokeExpired`)를 분리해 시작일/종료일이 다른 정책(USB DLP · 방화벽 · 보안 솔루션)을 동일 파이프라인으로 처리합니다.
   - 이미 AD 그룹에 속한 계정을 재적용하지 않으며, 동일 `(사용자, AD 그룹)`에 유효한 연장 요청이 겹쳐 있으면 만료 배치에서 조기 회수를 차단(`SKIP_ACTIVE_OVERLAP`)합니다. 건별 예외가 발생해도 나머지 배치를 중단하지 않고 재시도 카운트와 감사 로그를 남깁니다.
2. **전일 대비 설정 변경 & 수집 누락 탐지 (`Invoke-IsoBaselineAudit.ps1`)**
   - 계정·서비스·패치·로그·보안 5대 영역 점검 결과를 SIEM(Logpresso 등) 적재용 표준 JSON으로 출력합니다.
   - 전일 스냅샷과 당일 스냅샷을 대조해 `PASS -> FAIL`(회귀), `FAIL -> PASS`(개선)뿐 아니라 에이전트 장애 등으로 사라진 항목(`MISSING_CONTROL`)까지 분리 탐지해 알림 누락을 방지합니다.
3. **MSSQL 3-Table 분리 & 최소 권한 (`sql/`)**
   - 신청 이력, 정책 마스터, 사용자-정책 매핑을 분리하고 필터링 복합 인덱스로 단주기 배치 조회 부하를 줄였습니다.

---

## 빠른 실행 및 검증

```powershell
# 1. 전체 자동화 테스트 실행 (Windows PowerShell 5.1 / PowerShell 7)
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra-automation-kit\tests\Run-InfraTests.ps1

# 2. AD 권한 자동화 드라이런 (Mock Provider)
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra-automation-kit\scripts\Invoke-AdAccessSync.ps1 `
  -InputPath .\infra-automation-kit\samples\access_requests.json `
  -Mode Apply -Provider Mock -DryRun

# 3. 전일 대비 ISO 보안 설정 변경(Drift) 비교
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra-automation-kit\scripts\Invoke-IsoBaselineAudit.ps1 `
  -PreviousSnapshot .\infra-automation-kit\samples\baseline_prev.json `
  -CurrentSnapshot .\infra-automation-kit\samples\baseline_curr.json
```

관련 실무 설계 문서:
- [AD 기반 접근권한 자동화](https://jjunstone.github.io/portfolio/projects.html#project-2)
- [Windows 보안점검 자동화](https://jjunstone.github.io/portfolio/projects.html#project-4)
- [MSSQL 운영 표준·성능 개선](https://jjunstone.github.io/portfolio/projects.html#project-13)
