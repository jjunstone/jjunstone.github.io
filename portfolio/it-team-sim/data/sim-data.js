/**
 * IT TEAM SIMULATOR — Data Layer
 *
 * 전산보안실 14인 조직(CISO + 5개 팀), 5개 서버 랙 × 4블레이드(20개 운영 서비스),
 * 28개 ITSM 티켓 시나리오(INC 장애·보안 / REQ 요청·변경 / OPS 감사·운영)의 원본 데이터.
 * - RACI 책임 매핑(raci), 설계 흐름 참조(flowRef), 운영 평가 축(axis), 심화 현장 로그(evidence) 포함.
 */
window.ITSimData = (function () {
  'use strict';

  var roster = [
  {
    "id": "ciso",
    "name": "CISO",
    "dept": "총괄",
    "level": "executive",
    "rankLabel": "총괄",
    "badge": "CISO",
    "authority": "전산실 총괄 — 전사 보안/운영 최종 승인",
    "color": "#1c1c1c",
    "shortLabel": "CISO",
    "responsibilities": [
      "전산실 전체 의사결정 최종 승인(DBA, 보안, 네트워크, 서버, 인프라 전 영역)",
      "월간 경영진 보고 및 외부 감사·규제 대응 총괄",
      "팀 간 책임 경계 충돌 시 최종 조정",
      "대형 장애·보안사건 발생 시 경영진 보고 라인 담당",
      "ISO 27001, ISMS-P, 전자금융거래법 등 규정 준수 최종 책임"
    ]
  },
  {
    "id": "dba_lead",
    "name": "DBA팀장",
    "dept": "DBA팀",
    "level": "lead",
    "rankLabel": "팀장",
    "badge": "DB",
    "authority": "DB 운영·백업 최종 승인",
    "color": "#173c78",
    "shortLabel": "DBA팀장",
    "responsibilities": [
      "데이터베이스 운영 및 성능 최적화(가용성 목표 99.9%, OLTP 응답 200ms 이내)",
      "백업/재해복구 관리 및 월간 DR 드릴 검증(RTO/RPO 달성 여부)",
      "DB 접근권한 요청 심의 및 분기별 접근권한 감사",
      "보안 패치 계획 검증 — 트랜잭션 안전성·롤백 가능성 관점",
      "ITSM(변경·문제·요청) 조율 및 외주 서비스데스크 위탁 관리"
    ]
  },
  {
    "id": "db_employee",
    "name": "DB사원",
    "dept": "DBA팀",
    "level": "staff",
    "rankLabel": "사원",
    "badge": "DB",
    "authority": "DB 운영 지원",
    "color": "#173c78",
    "shortLabel": "DB사원",
    "responsibilities": [
      "일일 백업 모니터링 및 실행 검증",
      "DB 헬스체크·알람 대응, 접근 요청 1차 처리",
      "CMDB(구성관리DB) 주담당 — 서버/DB/네트워크/클라우드 자산 정보 등록·유지",
      "쿼리/스키마 점검 지원 및 DBA팀장 보조",
      "장애 시 즉시 DBA팀장 보고 후 진단 정보 수집"
    ]
  },
  {
    "id": "security_lead",
    "name": "보안팀장",
    "dept": "보안팀",
    "level": "lead",
    "rankLabel": "팀장",
    "badge": "보안",
    "authority": "IAM/보안 최종 승인",
    "color": "#b42318",
    "shortLabel": "보안팀장",
    "responsibilities": [
      "IAM/EDR/PAM/DLP/인증서 정책 최종 승인",
      "보안 사건 심각도 판단(Critical/High/Medium/Low) 및 초기 대응 지휘",
      "일일 보안이벤트·실패 로그인·특권계정 활동 모니터링",
      "월간 종합 접근권한 감사 및 보안 교육 실시",
      "외주 SOC 경고 수신 라인 및 솔루션담당자 기술지원 창구"
    ]
  },
  {
    "id": "security_employee",
    "name": "보안사원",
    "dept": "보안팀",
    "level": "staff",
    "rankLabel": "사원",
    "badge": "보안",
    "authority": "보안 운영 실무",
    "color": "#b42318",
    "shortLabel": "보안사원",
    "responsibilities": [
      "SOC 경고 심각도 1차 분류 및 사건 조사 개시",
      "로그 모니터링·보안 이벤트 조사 지원",
      "접근권한 감사 실무, DLP 위반 관련자 통보 및 조사",
      "장애 시 즉시 보안팀장 보고 및 증거 보존",
      "보안팀장 보조 및 1차 대응"
    ]
  },
  {
    "id": "security_support",
    "name": "보안팀 지원인력",
    "dept": "보안팀",
    "level": "support",
    "rankLabel": "지원",
    "badge": "지원",
    "authority": "보안 솔루션 기술 운영",
    "color": "#b42318",
    "shortLabel": "보안지원",
    "responsibilities": [
      "보안 솔루션(IAM/EDR/SIEM/DLP) 기술 운영 및 로그 수집",
      "보안 이벤트 로그 정제·분류, 오탐/실제 위협 판별 지원",
      "휴일·야간 포함 정기 모니터링 및 경보 대응",
      "월간 솔루션 성능 리포트, 라이선스·용량 검토",
      "팀장·사원의 의사결정을 데이터로 지원(Responsible 역할)"
    ]
  },
  {
    "id": "network_manager",
    "name": "네트워크과장",
    "dept": "네트워크팀",
    "level": "lead",
    "rankLabel": "과장",
    "badge": "네트",
    "authority": "방화벽/VPN/DNS 최종 승인",
    "color": "#b54708",
    "shortLabel": "네트과장",
    "responsibilities": [
      "방화벽/VPN/DNS 정책 최종 승인 및 방화벽 예외 규칙 기술 검토",
      "네트워크 장애 초동 대응 지휘(로그 확인 → 연결성 검사 → DDoS 여부 판단)",
      "일일 네트워크 가용성·대역폭·방화벽 히트 현황 모니터링",
      "주간 방화벽 규칙 감사, 월간 종합 네트워크 감사",
      "보안팀과의 교차 조사 판단(무단 접근 시 트래픽 패턴 분석)"
    ]
  },
  {
    "id": "network_employee",
    "name": "네트워크사원",
    "dept": "네트워크팀",
    "level": "staff",
    "rankLabel": "사원",
    "badge": "네트",
    "authority": "네트워크 운영 지원",
    "color": "#b54708",
    "shortLabel": "네트사원",
    "responsibilities": [
      "네트워크 장비/회선 모니터링 및 1차 알람 대응",
      "방화벽 규칙 구현(과장 지시에 따른 실행)",
      "DNS 레코드 추가·수정 및 IP 주소 할당(IPAM)",
      "VPN 계정 생성·활성화 및 접속 지원",
      "장애 시 즉시 네트워크과장 호출 후 진단 정보 수집"
    ]
  },
  {
    "id": "server_manager",
    "name": "서버과장",
    "dept": "서버팀",
    "level": "lead",
    "rankLabel": "과장",
    "badge": "서버",
    "authority": "서버/클라우드/자산 최종 승인",
    "color": "#0f6656",
    "shortLabel": "서버과장",
    "responsibilities": [
      "서버 인프라 운영 및 성능 관리(가용성·CPU/메모리·디스크 사용률 모니터링)",
      "보안 패치 계획·테스트·배포 승인(Critical 72시간, High 2주 이내 적용)",
      "클라우드/SaaS 승인 권한(부), IT 자산 승인 권한(부)",
      "퇴사자 자산 회수 확인 및 서버팀 체크리스트 관리",
      "장애 시 리소스 확인 → 변경사항 검토 → 재시작 시도 → DBA팀장 호출"
    ]
  },
  {
    "id": "server_employee",
    "name": "서버사원",
    "dept": "서버팀",
    "level": "staff",
    "rankLabel": "사원",
    "badge": "서버",
    "authority": "서버 운영 지원",
    "color": "#0f6656",
    "shortLabel": "서버사원",
    "responsibilities": [
      "프로덕션 서버 패치 적용 실행(서버과장 승인 후)",
      "서버 가용성·헬스 상태 일일 점검",
      "정기 유지보수 시간 작업 수행 및 기능 검증 지원",
      "서버과장과 매일 협업, 장애 시 1차 조치",
      "서버 로그 수집 및 이상 징후 보고"
    ]
  },
  {
    "id": "infra_devops_manager",
    "name": "인프라/DevOps과장",
    "dept": "인프라/DevOps팀",
    "level": "lead",
    "rankLabel": "과장",
    "badge": "인프",
    "authority": "K8s/CI-CD 최종 승인",
    "color": "#6b4fbb",
    "shortLabel": "DevOps과장",
    "responsibilities": [
      "Kubernetes 클러스터 운영 및 CI/CD 파이프라인 최종 승인",
      "배포 장애 대응 지휘 및 롤백/재배포 의사결정",
      "컨테이너 보안·컴플라이언스(이미지 취약점 스캔) 관리",
      "클라우드 비용 최적화 검토 및 월간 백업·복구 테스트",
      "개발팀-인프라팀 협력 조정, ISMS-P/ISO 27001 컴플라이언스 검증"
    ]
  },
  {
    "id": "infra_employee_1",
    "name": "인프라관리사원1",
    "dept": "인프라/DevOps팀",
    "level": "staff",
    "rankLabel": "사원1",
    "badge": "인프",
    "authority": "클라우드/백업/자산 운영",
    "color": "#6b4fbb",
    "shortLabel": "인프사원1",
    "responsibilities": [
      "클라우드/SaaS 서비스 운영 모니터링",
      "백업 실행 모니터링 및 월간 백업 드릴 시 랜덤 DB 복구 테스트",
      "IT 자산 인벤토리 업데이트 및 주간 자산 조정",
      "주간 클라우드 비용 검토(인프사원2와 분담)",
      "DBA팀장과 백업 조율(주 2회)"
    ]
  },
  {
    "id": "infra_employee_2",
    "name": "인프라관리사원2",
    "dept": "인프라/DevOps팀",
    "level": "staff",
    "rankLabel": "사원2",
    "badge": "인프",
    "authority": "클라우드/백업/자산 운영",
    "color": "#6b4fbb",
    "shortLabel": "인프사원2",
    "responsibilities": [
      "클라우드/SaaS 서비스 운영 모니터링",
      "백업 실행 모니터링 및 자산 인벤토리 업데이트",
      "인증서 배포 및 신규 서비스 적용 확인",
      "주간 클라우드 비용 검토, 서버과장과 주 2회 협업",
      "DBA팀장과 백업 조율(주 2회)"
    ]
  },
  {
    "id": "devops_employee",
    "name": "DevOps사원",
    "dept": "인프라/DevOps팀",
    "level": "staff",
    "rankLabel": "사원",
    "badge": "DO",
    "authority": "CI/CD 파이프라인 운영",
    "color": "#6b4fbb",
    "shortLabel": "DevOps사원",
    "responsibilities": [
      "CI/CD 파이프라인 운영(빌드·테스트·배포 모니터링)",
      "컨테이너 이미지 빌드·레지스트리 관리, 취약점 스캔 결과 검토",
      "Kubernetes Pod 배포 후 헬스체크 모니터링 및 배포 이상 1차 확인",
      "자동화 스크립트 개발·유지보수, 인프라 코드 형상관리",
      "장애 시 파이프라인 로그 확인 → 원인 파악 → 과장 보고 → 지시에 따른 복구"
    ]
  }
];

  var scenarios = [
  {
    "id": "vpn_outage",
    "ticketId": "INC-01",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "영업부서 · 임원",
    "sla": "초동 15분",
    "telemetry": [
      "VPN-GW CPU 92%",
      "SESSION 98% FULL",
      "MFA FAIL 35%"
    ],
    "title": "VPN 장애",
    "category": "네트워크 및 VPN",
    "difficulty": "중",
    "featured": true,
    "startTime": "09:12",
    "departments": [
      "네트워크팀",
      "보안팀"
    ],
    "affectedServices": [
      "vpn",
      "iam"
    ],
    "estMinutes": 10,
    "coreChallenge": "네트워크팀과 보안팀의 책임 영역이 겹치는 지점에서, 누가 먼저 움직여야 할지 판단하고 조율하기",
    "briefing": "오전 9시 12분, 재택근무 중인 직원들의 VPN 접속 실패 신고가 쏟아지고 있다. 영업 개시 10분 전이라 영업부서 임원 전화가 이미 두 번 왔다.",
    "participants": [
      "network_manager",
      "network_employee",
      "security_lead"
    ],
    "player": "network_manager",
    "isAssumption": true,
    "stages": [
      {
        "id": "triage",
        "speaker": "network_employee",
        "listener": "network_manager",
        "narration": "네트워크사원이 급하게 뛰어왔다. \"과장님, VPN 접속 실패 신고가 12건째입니다. 다 재택 직원들이에요. 영업부서 박상무님이 직접 전화하셨습니다.\"",
        "facts": [
          "VPN 동시 접속자 수: 평소 대비 40% 수준 (오히려 적다)",
          "VPN 게이트웨이 CPU 사용률 92%",
          "최근 1시간 내 방화벽 정책 변경 없음",
          "영업 개시 10분 전, 임원 문의 2건 접수"
        ],
        "choices": [
          {
            "id": "check_logs",
            "label": "일단 로그부터 본다 — \"섣불리 손대지 말고 원인 확인 먼저\"",
            "next": "logs_checked",
            "minutes": 3,
            "consequence": "3분 소요. 원인 파악 후 조치하지만 그 사이 신고가 더 늘어난다"
          },
          {
            "id": "call_security",
            "label": "보안팀장에 바로 전화한다 — \"MFA 쪽일 수도 있으니 같이 봐야 할 것 같다\"",
            "next": "security_pulled_in_early",
            "minutes": 7,
            "consequence": "보안팀장이 당장 합류하지만, 아직 네트워크 로그조차 공유 전이라 초동 조사에 7분이 더 걸린다"
          }
        ],
        "evidence": {
          "title": "FortiGate VPN-GW 실시간 메트릭 (fw-vpn-01)",
          "lines": [
            {
              "tone": "dim",
              "text": "$ get system performance status  # 09:12:04 KST"
            },
            {
              "tone": "err",
              "text": "CPU states:  92% user   4% system   4% idle  [HIGH]"
            },
            {
              "tone": "info",
              "text": "SSL-VPN concurrent users: 412 / 1000 (41% of baseline)"
            },
            {
              "tone": "ok",
              "text": "Firewall policy diff (last 60m): 0 changes"
            }
          ]
        }
      },
      {
        "id": "logs_checked",
        "speaker": "network_manager",
        "narration": "로그를 열어보니 VPN 게이트웨이 세션 테이블이 포화 상태다. 그런데 특이하게 MFA 인증 실패율이 평소 2%에서 35%로 치솟아 있다. 이건 네트워크 장비 문제가 아니라 인증 쪽 문제처럼 보인다.",
        "facts": [
          "세션 테이블 포화 (한계치 대비 98%)",
          "MFA 인증 실패율 급증 (평소 2% → 35%)",
          "실패 로그 패턴: 동일 사용자가 10~15회씩 재시도"
        ],
        "choices": [
          {
            "id": "restart_gateway",
            "label": "일단 게이트웨이 세션을 강제 초기화한다 — 당장 급한 불부터 끈다",
            "next": "gateway_restarted",
            "minutes": 15,
            "consequence": "정상 접속자도 전부 재인증해야 해서 15분간 더 큰 혼란이 생기고 동일 증상이 재발한다"
          },
          {
            "id": "check_mfa_source",
            "label": "보안팀장에 MFA 쪽 협업을 요청한다 — \"로그상 인증 실패율이 35%로 치솟았습니다\"",
            "next": "security_pulled_in",
            "minutes": 4,
            "consequence": "네트워크팀이 먼저 원인을 좁혀놓은 덕에 보안팀장이 즉시 외부 상태부터 확인한다"
          }
        ],
        "evidence": {
          "title": "fortigate-vpn.log — 인증 실패 패턴 조회",
          "lines": [
            {
              "tone": "dim",
              "text": "$ diagnose vpn ssl statistics | grep -E \"sess|mfa\""
            },
            {
              "tone": "err",
              "text": "session_table_usage = 98.4% (9840 / 10000)  [SATURATED]"
            },
            {
              "tone": "err",
              "text": "mfa_auth_fail_rate  = 35.2% (normal: 1.8%)  [ANOMALY]"
            },
            {
              "tone": "warn",
              "text": "09:11:48 user=emp_0412 action=ssl-login status=mfa_timeout retry=14x"
            },
            {
              "tone": "warn",
              "text": "09:11:51 user=emp_0891 action=ssl-login status=mfa_timeout retry=11x"
            }
          ]
        }
      },
      {
        "id": "security_pulled_in_early",
        "speaker": "security_lead",
        "listener": "network_manager",
        "narration": "보안팀장이 급하게 합류했지만 아직 로그를 못 본 상태라 뭐부터 봐야 할지 몇 분을 허비한다. \"저희를 부르시기 전에 1차 로그부터 공유해주셨으면 바로 좁혔을 텐데요.\" 네트워크사원이 옆에서 눈치를 보고 있다.",
        "facts": [
          "보안팀장 합류, 그러나 네트워크 측 로그 공유 전이라 중복 확인 발생",
          "초동 조사에 7분 추가 소요",
          "임원 문의 1건 추가 접수"
        ],
        "choices": [
          {
            "id": "check_logs_together",
            "label": "지금이라도 보안팀장과 함께 VPN 로그를 확인한다",
            "next": "security_pulled_in_late",
            "minutes": 5,
            "consequence": "로그에서 MFA 실패율 35% 급증을 확인하고 곧바로 Azure AD 상태를 조회한다"
          }
        ]
      },
      {
        "id": "gateway_restarted",
        "speaker": "network_manager",
        "narration": "세션을 초기화하자 잠시 접속이 몰리며 혼란이 커졌다가 안정되는 듯했지만, 15분 후 똑같은 증상이 재발했다. MFA 실패율은 그대로다 — 세션 초기화는 증상만 건드렸을 뿐 원인을 해결하지 못했다.",
        "facts": [
          "동일 증상 재발 (15분 후)",
          "MFA 실패율 여전히 30%대",
          "임원 문의 추가 1건, \"아직도 안 되냐\"는 반응"
        ],
        "choices": [
          {
            "id": "escalate_now",
            "label": "이제라도 MFA 로그를 정리해 보안팀장에 에스컬레이션한다",
            "next": "security_pulled_in_late",
            "minutes": 10,
            "consequence": "근본 원인 파악까지 25분 이상 지연됐고, 강제 초기화로 인한 혼란은 되돌릴 수 없다"
          }
        ]
      },
      {
        "id": "security_pulled_in",
        "speaker": "security_lead",
        "listener": "network_manager",
        "narration": "보안팀장이 Azure AD 상태 페이지를 열어봤다. \"어, 이거 저희 쪽 문제 아니네요. Azure AD MFA 리전에 알려진 장애가 올라와 있어요. 지금 전세계적으로 보고되고 있습니다.\" 안도와 동시에 애매한 기류가 흐른다 — 외부 요인이면 누가 이걸 더 빨리 알아챌 수 있었나.",
        "facts": [
          "Microsoft Azure AD MFA 리전 장애 (공식 상태 페이지 게시, 09:05 발생)",
          "게이트웨이 세션 포화는 MFA 재시도 폭증의 \"결과\"였을 뿐, 원인이 아니었음",
          "예상 복구 시각: 공급자 측 미정"
        ],
        "choices": [
          {
            "id": "wait_and_monitor",
            "label": "전사 공지 후 공급자 복구를 기다리며 세션 테이블만 선제 정리한다",
            "next": "resolved_external",
            "minutes": 3,
            "consequence": "신속히 원인 규명 완료. 다만 외부 장애 모니터링 알람 연동 과제가 남는다"
          }
        ],
        "evidence": {
          "title": "Microsoft Azure AD Service Health Feed",
          "lines": [
            {
              "tone": "dim",
              "text": "# https://status.azure.com — Identity / Entra ID MFA"
            },
            {
              "tone": "err",
              "text": "[ACTIVE · 09:05 KST] Elevated MFA timeout across Korea Central / East Asia"
            },
            {
              "tone": "info",
              "text": "Root Cause: External IdP MFA region degradation (Provider investigating)"
            },
            {
              "tone": "ok",
              "text": "Internal VPN GW hardware/policy: No fault detected"
            }
          ]
        }
      },
      {
        "id": "security_pulled_in_late",
        "speaker": "security_lead",
        "listener": "network_manager",
        "narration": "뒤늦게 로그를 대조한 끝에 보안팀장이 Azure AD 상태 페이지에서 MFA 리전 장애를 확인했다. \"외부 MFA 장애였네요. 처음부터 1차 로그에서 MFA 실패율을 짚어 공유했다면 훨씬 빨리 공지했을 겁니다.\"",
        "facts": [
          "Microsoft Azure AD MFA 리전 장애 (09:05 발생) 뒤늦게 확인",
          "초동 판단 지연 또는 세션 초기화로 불필요한 업무 혼란 누적",
          "예상 복구 시각: 공급자 측 미정"
        ],
        "choices": [
          {
            "id": "announce_and_stabilize",
            "label": "전사 공지 후 공급자 복구를 기다리며 세션을 정리한다",
            "next": "resolved_external_delayed",
            "minutes": 3,
            "consequence": "원인은 규명됐지만 초동 대응 순서와 팀 간 핸드오프 기준을 개선해야 한다"
          }
        ],
        "evidence": {
          "title": "Microsoft Azure AD Service Health Feed (지연 확인)",
          "lines": [
            {
              "tone": "dim",
              "text": "# https://status.azure.com — Identity / Entra ID MFA"
            },
            {
              "tone": "err",
              "text": "[ACTIVE · 09:05 KST] Elevated MFA timeout across Korea Central / East Asia"
            },
            {
              "tone": "warn",
              "text": "Notice: Incident started at 09:05 KST — internal triage delay logged"
            }
          ]
        }
      },
      {
        "id": "resolved_external",
        "terminal": true,
        "result": "resolved",
        "speaker": "network_manager",
        "summary": "1차 로그로 MFA 실패율 급증을 짚어낸 뒤 보안팀에 정확히 협업을 요청해 10분 만에 외부 MFA 리전 장애를 특정했다. \"내 담당이 아니다\"와 \"내가 먼저 알아챌 수 있었다\"가 동시에 성립하는 경계 상황에서 깔끔하게 핸드오프했다.",
        "lessons": [
          "네트워크 증상의 원인이 항상 네트워크 안에 있는 것은 아니다",
          "MFA 실패율처럼 타 팀 영역의 지표라도, 1차 대응자가 보는 로그에 같이 찍힌다면 확인 목록에 넣어둘 필요가 있다",
          "타 팀 호출 전 1차 증거를 좁혀 넘기면 에스컬레이션 시간이 크게 줄어든다"
        ]
      },
      {
        "id": "resolved_external_delayed",
        "terminal": true,
        "result": "partial",
        "speaker": "network_manager",
        "summary": "근본 원인(Azure AD MFA 리전 장애)은 밝혀냈지만, 1차 로그 확인 없이 조기 호출하거나 증상만 보고 세션을 강제 초기화하면서 초동 대응 시간이 늘어지고 임원·사용자 혼란이 커졌다.",
        "lessons": [
          "증상(세션 포화)만 보고 재시작·초기화를 먼저 누르면 원인이 그대로 남아 재발한다",
          "타 팀에 협업을 요청할 때는 \"일단 같이 보자\"가 아니라 1차 로그와 가설을 함께 넘겨야 중복 조사를 막는다",
          "외부 SaaS/IdP 상태 페이지 알람을 모니터링 채널에 연동해 두면 초동 판단이 훨씬 빨라진다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F15 · 원격접속 장애",
    "raci": {
      "A": "네트워크과장",
      "R": "네트워크사원",
      "C": "보안팀장"
    }
  },
  {
    "id": "offboarding",
    "ticketId": "SEC-02",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "월간 접근권한 감사",
    "sla": "즉시 차단",
    "telemetry": [
      "EX-STAFF VPN ACTIVE",
      "OFFBOARDED +21d",
      "LOGIN LOG 0"
    ],
    "title": "퇴사자 계정 미회수",
    "category": "계정 및 IAM",
    "difficulty": "중",
    "featured": true,
    "startTime": "10:30",
    "departments": [
      "보안팀",
      "네트워크팀",
      "서버팀"
    ],
    "affectedServices": [
      "iam",
      "vpn",
      "server_infra"
    ],
    "estMinutes": 9,
    "coreChallenge": "여러 팀에 걸친 체크리스트 누락을 추궁이 아니라 구조 문제로 짚어낼 수 있는지",
    "briefing": "월간 접근권한 감사 중, 3주 전 퇴사한 직원의 VPN 계정이 여전히 활성 상태인 것을 발견했다. 그 직원은 퇴사 전 핵심 프로젝트 담당자였다.",
    "participants": [
      "security_lead",
      "security_employee",
      "network_manager",
      "server_manager"
    ],
    "player": "security_lead",
    "isAssumption": true,
    "stages": [
      {
        "id": "discover",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "보안사원이 다급하게 찾아왔다. \"팀장님, 이거 심각한데요. 3주 전 퇴사한 김OO 씨 VPN 계정이 아직 살아있습니다. 그분 핵심 프로젝트 담당이었잖아요.\"",
        "facts": [
          "AD 계정: 비활성화 완료 (퇴사일 처리됨)",
          "VPN 계정: 활성 상태 (누락, 3주째 방치)",
          "최근 30일 내 해당 VPN 계정 로그인 이력 없음",
          "퇴사자 담당 프로젝트: 사내 핵심 결제 시스템"
        ],
        "choices": [
          {
            "id": "revoke_immediately",
            "label": "일단 바로 차단한다 — \"원인은 나중에, 지금은 막는 게 먼저\"",
            "next": "revoked",
            "consequence": "3분 내 처리. 다만 누가 놓쳤는지는 나중에 밝혀야 한다",
            "minutes": 3
          },
          {
            "id": "investigate_first",
            "label": "왜 누락됐는지 먼저 추적한다 — \"같은 패턴이 더 있을 수도 있다\"",
            "next": "investigated",
            "consequence": "원인은 먼저 잡지만, 그 사이 리스크 노출 시간이 길어진다",
            "minutes": 12
          }
        ],
        "evidence": {
          "title": "월간 접근권한 감사 교차 대조 결과 (계정: kim_jh)",
          "lines": [
            {
              "tone": "dim",
              "text": "$ audit-iam-cross-check --user kim_jh --status offboarded"
            },
            {
              "tone": "ok",
              "text": "[OK]   Azure AD Account   : DISABLED (2026-10-08 18:00)"
            },
            {
              "tone": "err",
              "text": "[FAIL] FortiGate VPN Acct : ACTIVE   (21 days overdue!)"
            },
            {
              "tone": "info",
              "text": "VPN Auth Log (last 30d)   : 0 login attempts"
            },
            {
              "tone": "warn",
              "text": "Former Project Scope      : core-payment-platform (CRITICAL)"
            }
          ]
        }
      },
      {
        "id": "investigated",
        "speaker": "network_manager",
        "listener": "security_lead",
        "narration": "네트워크과장에게 전화하니 조금 방어적인 톤이 돌아온다. \"그때 담당자가 휴가 중이어서 제가 대리로 처리했는데... 체크리스트에 VPN 항목이 있긴 한데 수동으로 체크하는 거라 놓쳤을 수 있어요. 솔직히 그날 퇴사 처리가 3명이나 몰려 있었습니다.\"",
        "facts": [
          "담당자 휴가 중 네트워크과장이 대리 처리",
          "퇴사 체크리스트에 VPN 항목은 있었으나 수동 확인 단계",
          "같은 날 퇴사자 3명 동시 처리 — 업무량 몰림"
        ],
        "choices": [
          {
            "id": "revoke_now",
            "label": "일단 VPN 계정부터 비활성화한다",
            "next": "revoked",
            "consequence": "원인까지 확인한 뒤 조치하지만, 노출 시간은 더 길어졌다",
            "minutes": 3
          }
        ],
        "evidence": {
          "title": "퇴사자 권한 회수 체크리스트 (2026-10-08 · 3명 동시 퇴사)",
          "lines": [
            {
              "tone": "ok",
              "text": "[x] 1. AD 계정 비활성화           — 담당: 보안사원 (완료)"
            },
            {
              "tone": "ok",
              "text": "[x] 2. 운영 서버 SSH 키 회수      — 담당: 서버과장 (완료)"
            },
            {
              "tone": "del",
              "text": "[ ] 3. VPN 계정 비활성화          — 담당: (미지정 / 휴가 대리 누락)"
            }
          ]
        }
      },
      {
        "id": "revoked",
        "speaker": "security_lead",
        "narration": "VPN 계정을 비활성화했다. 로그인 이력이 없어 다행히 실제 악용은 없었던 것으로 확인됐다. 서버과장에게도 확인해보니 \"저희 쪽 서버 접근 권한은 이미 회수했어요, VPN은 네트워크팀 담당 아닌가요?\"라는 답이 돌아온다 — 담당 경계가 애매했던 지점이다.",
        "facts": [
          "VPN 계정 비활성화 완료",
          "악용 이력 없음 (접속 로그 0건)",
          "서버 접근 권한은 서버팀이 이미 회수 완료",
          "VPN 계정 회수 담당이 체크리스트상 명확히 지정돼 있지 않았음"
        ],
        "choices": [
          {
            "id": "root_cause_review",
            "label": "담당 경계를 명확히 하는 재발 방지안을 만든다",
            "next": "resolved",
            "consequence": "누구 책임이냐를 따지지 않고 구조를 고치는 쪽으로 마무리",
            "minutes": 15
          },
          {
            "id": "close_without_review",
            "label": "일단 조치했으니 종결 처리한다",
            "next": "resolved_no_review",
            "consequence": "빠르게 끝나지만 같은 애매함이 다음 퇴사자에게도 남는다",
            "minutes": 2
          }
        ],
        "evidence": {
          "title": "VPN 차단 완료 및 책임 경계 점검",
          "lines": [
            {
              "tone": "ok",
              "text": "$ vpn-ctl disable --user kim_jh  =>  REVOKED (0 active sessions)"
            },
            {
              "tone": "info",
              "text": "Audit Trace: No unauthorized access during 21-day window"
            },
            {
              "tone": "warn",
              "text": "Process Gap: Offboarding checklist lacks owner sign-off field for VPN"
            }
          ]
        }
      },
      {
        "id": "resolved",
        "terminal": true,
        "result": "resolved",
        "speaker": "security_lead",
        "summary": "회수는 완료됐다. 더 중요한 건, VPN 계정 회수 담당이 체크리스트상 명확하지 않았다는 점이었다. 네트워크과장 개인의 실수로 몰고 가지 않고, 담당자 서명란을 추가해 누락을 구조적으로 막는 개선안을 마련했다.",
        "lessons": [
          "여러 팀에 걸친 체크리스트는 '담당자 서명'이 없으면 경계가 애매해진다",
          "담당자 부재 시 대리 처리 규칙과 책임 범위를 미리 정해둬야 한다",
          "문제가 생겼을 때 개인을 탓하기보다 구조의 틈을 먼저 봐야 다음 사고를 막는다"
        ]
      },
      {
        "id": "resolved_no_review",
        "terminal": true,
        "result": "partial",
        "speaker": "security_lead",
        "summary": "회수는 완료됐지만 담당 경계가 애매했던 원인은 그대로 남았다. 네트워크팀과 서버팀은 각자 \"내 담당은 처리했다\"고 생각하고 있고, 다음 퇴사자 처리 때 똑같은 틈이 또 생길 가능성이 높다.",
        "lessons": [
          "조치와 재발 방지는 분리된 단계다",
          "담당 경계가 애매한 상태로 종결하면, 각 팀은 자기 역할을 다했다고 믿은 채 같은 사고가 반복된다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F02 · 퇴사자 권한 회수",
    "raci": {
      "A": "보안팀장",
      "R": "보안사원",
      "C": "네트워크과장 · 서버과장"
    }
  },
  {
    "id": "db_access",
    "ticketId": "REQ-03",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "백엔드 개발팀",
    "sla": "당일 심의",
    "telemetry": [
      "SCHEMA orders.*",
      "SENSITIVE: payments",
      "REQ: URGENT"
    ],
    "title": "DB 접근권한 요청",
    "category": "데이터베이스",
    "difficulty": "하",
    "featured": true,
    "startTime": "11:05",
    "departments": [
      "DBA팀",
      "보안팀"
    ],
    "affectedServices": [
      "dbms",
      "iam"
    ],
    "estMinutes": 6,
    "coreChallenge": "급하다는 요청자의 압박과 최소 권한 원칙 사이에서 속도를 얼마나 양보할지 판단하기",
    "briefing": "신규 입사한 백엔드 개발자가 운영 DB의 특정 스키마 조회 권한을 요청했다. 요청서에는 '오늘 중으로 급해요'라는 메모가 붙어 있다.",
    "participants": [
      "dba_lead",
      "db_employee",
      "security_lead"
    ],
    "player": "dba_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "review",
        "speaker": "dba_lead",
        "narration": "요청서가 도착했다: \"orders 스키마, 전체 테이블, 조회(READ) 권한. 오늘 중으로 급해요 — 팀장님이 오늘 데모 준비하라고 하셨습니다.\" 신규 입사자가 급해 보인다.",
        "facts": [
          "요청자: 입사 1주차 백엔드 개발자",
          "요청 스키마: orders (주문 정보 포함, 결제 테이블도 같은 스키마)",
          "요청 권한: 전체 테이블 READ",
          "요청서 메모: \"오늘 중으로 급해요\""
        ],
        "choices": [
          {
            "id": "grant_as_is",
            "label": "요청대로 바로 부여한다 — 신규 입사자 데모 일정을 맞춰준다",
            "next": "granted_broad",
            "consequence": "5분 내 처리되지만 결제 정보 테이블까지 포함된 과다 권한이 남는다",
            "minutes": 5
          },
          {
            "id": "check_sensitivity",
            "label": "보안팀장에 데이터 민감도 검토부터 요청한다",
            "next": "sensitivity_checked",
            "consequence": "처리가 20분 정도 늦어지지만, 범위가 적절해진다 — 신규 입사자에게는 설명이 필요하다",
            "minutes": 15
          }
        ],
        "evidence": {
          "title": "DB 권한 요청서 & orders 스키마 민감도 조회",
          "lines": [
            {
              "tone": "dim",
              "text": "-- Request #REQ-03: GRANT SELECT ON ALL TABLES IN SCHEMA orders TO dev_new01"
            },
            {
              "tone": "ok",
              "text": "orders.order_items     [GENERAL]     주문 상세 내역"
            },
            {
              "tone": "ok",
              "text": "orders.shipments       [GENERAL]     배송 상태 테이블"
            },
            {
              "tone": "err",
              "text": "orders.payments        [RESTRICTED]  카드/결제 민감정보 (별도 승인 필수)"
            }
          ]
        }
      },
      {
        "id": "sensitivity_checked",
        "speaker": "security_lead",
        "listener": "dba_lead",
        "narration": "보안팀장이 확인한 결과를 알려준다. \"orders 스키마 안에 payments 테이블이 같이 있네요. 결제 정보라서 그건 별도 승인 라인을 타야 합니다. 나머지 주문 테이블은 바로 드려도 돼요.\"",
        "facts": [
          "payments 테이블: 결제 정보 포함, 별도 승인 필요 (정보보호책임자 승인 라인)",
          "나머지 테이블: 일반 주문 정보, 즉시 승인 가능",
          "별도 승인까지 예상 소요: 1~2일"
        ],
        "choices": [
          {
            "id": "grant_excluding_payments",
            "label": "payments 제외하고 나머지만 바로 부여한다",
            "next": "granted_scoped",
            "consequence": "데모 일정은 맞추면서도 민감 데이터는 분리해 처리한다",
            "minutes": 5
          }
        ],
        "evidence": {
          "title": "보안팀 데이터 민감도 분류 회신",
          "lines": [
            {
              "tone": "ok",
              "text": "ALLOW NOW : GRANT SELECT ON orders.order_items, orders.shipments"
            },
            {
              "tone": "del",
              "text": "BLOCK     : orders.payments (정보보호책임자 승인 라인 1~2일 소요)"
            },
            {
              "tone": "info",
              "text": "Policy    : Least Privilege — Table-level scoping required"
            }
          ]
        }
      },
      {
        "id": "granted_broad",
        "speaker": "db_employee",
        "narration": "권한을 부여했다. 개발자가 접속 테스트에 성공해 데모 준비는 문제없이 끝났다. 다만 DB사원이 권한 부여 로그를 정리하다가 \"이거 payments까지 열려있는데, 이분 입사 1주차인데 이렇게까지 필요한가요?\"라고 묻는다.",
        "facts": [
          "전체 테이블 접근 가능 (payments 포함)",
          "데모는 문제없이 완료",
          "DB사원이 권한 범위에 의문 제기"
        ],
        "choices": [
          {
            "id": "confirm_broad",
            "label": "일단 분기 리뷰로 넘긴다",
            "next": "resolved_broad",
            "consequence": "당장 문제는 없지만 과다 권한이 그대로 남는다",
            "minutes": 3
          }
        ]
      },
      {
        "id": "granted_scoped",
        "speaker": "db_employee",
        "narration": "권한을 부여했다. 개발자는 필요한 테이블에 바로 접속해 데모 준비를 마쳤다. payments가 왜 빠졌는지 묻는 메시지가 왔지만, \"결제 정보라 별도 승인이 필요하다\"는 설명에 수긍했다.",
        "facts": [
          "필요 범위만 접근 가능",
          "payments는 별도 요청 트랙으로 분리되어 기록됨",
          "개발자 측 데모는 문제없이 완료"
        ],
        "choices": [
          {
            "id": "confirm_scoped",
            "label": "분기 리뷰로 넘긴다",
            "next": "resolved_scoped",
            "consequence": "최소 권한 원칙을 지키면서도 요청자의 일정은 맞췄다",
            "minutes": 3
          }
        ]
      },
      {
        "id": "resolved_broad",
        "terminal": true,
        "result": "partial",
        "speaker": "dba_lead",
        "summary": "요청은 처리됐고 데모도 문제없이 끝났다. 하지만 입사 1주차 개발자에게 결제 정보까지 열린 권한이 그대로 남았고, 이건 분기 리뷰에서 지적될 가능성이 높다. '급하다'는 말이 권한 범위를 줄이는 이유가 되지는 않았어야 했다.",
        "lessons": [
          "요청받은 범위가 항상 필요한 범위는 아니다",
          "'급하다'는 요청자의 사정과 권한 범위의 적절성은 별개 문제다",
          "민감 테이블은 스키마 단위가 아니라 테이블 단위로 분리 검토해야 한다"
        ]
      },
      {
        "id": "resolved_scoped",
        "terminal": true,
        "result": "resolved",
        "speaker": "dba_lead",
        "summary": "최소 권한 원칙에 따라 필요한 범위만 부여했고, 결제 정보는 별도 트랙으로 분리됐다. 요청자의 일정도 지켰고 민감 데이터도 보호했다 — 속도와 원칙이 꼭 충돌하는 건 아니었다.",
        "lessons": [
          "권한 요청은 스키마 단위보다 테이블/데이터 민감도 단위로 검토해야 정확하다",
          "급한 요청이라도 민감 데이터 분리와 처리 속도는 동시에 챙길 수 있다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F05 · DB 접근권한 요청",
    "raci": {
      "A": "DBA팀장",
      "R": "DB사원",
      "C": "보안팀장"
    }
  },
  {
    "id": "deployment",
    "ticketId": "INC-04",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "결제서비스 · K8s",
    "sla": "복구 10분",
    "telemetry": [
      "POD READY 0/3",
      "DB CONN 150/150",
      "DOWNTIME 4m+"
    ],
    "title": "코드 배포 실패",
    "category": "Kubernetes 및 CI/CD",
    "difficulty": "중",
    "featured": true,
    "startTime": "14:00",
    "departments": [
      "인프라/DevOps팀",
      "DBA팀"
    ],
    "affectedServices": [
      "cloud_saas",
      "dbms",
      "itsm"
    ],
    "estMinutes": 9,
    "coreChallenge": "빠른 복구 압박 속에서 롤백만 하고 넘어갈지, 원인을 짚고 넘어갈지 판단하기",
    "briefing": "오후 2시, 결제 서비스의 새 버전이 Kubernetes에 롤링 업데이트로 배포된 직후 헬스체크 실패 알람이 울렸다. 결제 서비스라 다운타임이 길어지면 매출에 바로 영향이 간다.",
    "participants": [
      "infra_devops_manager",
      "devops_employee",
      "dba_lead"
    ],
    "player": "infra_devops_manager",
    "isAssumption": false,
    "stages": [
      {
        "id": "detect",
        "speaker": "devops_employee",
        "listener": "infra_devops_manager",
        "narration": "DevOps사원이 다급하게 메신저를 보냈다. \"과장님, 결제 서비스 Ready 0/3입니다. Pod는 떴는데 응답이 없어요. 결제 담당 임원이 벌써 상태 물어보고 있습니다.\"",
        "facts": [
          "신규 Pod 3/3 Running이지만 Ready 0/3",
          "애플리케이션 로그에 DB 연결 타임아웃 에러 반복",
          "결제 서비스 다운타임 누적 4분, 결제 실패 건수 집계 중"
        ],
        "choices": [
          {
            "id": "auto_rollback",
            "label": "일단 바로 자동 롤백한다 — \"결제 다운타임부터 멈추고, 직후에 원인 파악\"",
            "next": "rolled_back",
            "minutes": 2,
            "consequence": "결제 서비스는 2분 내 복구되지만, 원인을 규명하지 않으면 다음 배포에서 또 터진다"
          },
          {
            "id": "check_db_first",
            "label": "롤백 전 DBA팀장에 DB 상태 확인부터 요청한다 — 원인을 먼저 짚는다",
            "next": "db_checked",
            "minutes": 5,
            "consequence": "원인을 명확히 알고 롤백하지만, 그 사이 결제 다운타임이 5분 더 길어진다"
          }
        ],
        "evidence": {
          "title": "AKS 클러스터 Pod 상태 & 결제 서비스 로그",
          "lines": [
            {
              "tone": "dim",
              "text": "$ kubectl get pods -n payment -l app=payment-api"
            },
            {
              "tone": "err",
              "text": "payment-api-7f8d9c-a1   0/1   Running   0   4m  (Readiness probe failed)"
            },
            {
              "tone": "err",
              "text": "payment-api-7f8d9c-b2   0/1   Running   0   4m  (Readiness probe failed)"
            },
            {
              "tone": "err",
              "text": "payment-api-7f8d9c-c3   0/1   Running   0   4m  (Readiness probe failed)"
            },
            {
              "tone": "warn",
              "text": "ERROR HikariPool-1 - Connection is not available, request timed out (30000ms)"
            }
          ]
        }
      },
      {
        "id": "db_checked",
        "speaker": "dba_lead",
        "listener": "infra_devops_manager",
        "narration": "DBA팀장이 확인 후 약간 날선 목소리로 전화했다. \"이번 배포에 커넥션 풀 크기를 200으로 올린 설정이 들어갔던데요, 저희 쪽엔 공유 안 됐습니다. 운영 DB 최대 연결이 150인데 이걸로 다른 서비스 연결까지 다 밀려났어요.\"",
        "facts": [
          "신규 설정: 커넥션 풀 크기 200",
          "DB 최대 연결 허용치: 150",
          "기존 서비스 3개의 DB 연결까지 함께 포화",
          "DBA팀: 해당 설정 변경을 사전에 공유받지 못했음"
        ],
        "choices": [
          {
            "id": "rollback_with_cause",
            "label": "원인을 공유하고 즉시 롤백한다",
            "next": "rolled_back_informed",
            "minutes": 2,
            "consequence": "롤백과 동시에 재배포 조건이 명확해지고, 사전 공유 부재 문제도 드러난다"
          }
        ],
        "evidence": {
          "title": "배포 설정 Diff & 운영 PostgreSQL 연결 상태",
          "lines": [
            {
              "tone": "dim",
              "text": "# git diff v2.14.0..v2.14.1 -- application-prod.yml"
            },
            {
              "tone": "del",
              "text": "- spring.datasource.hikari.maximum-pool-size: 50"
            },
            {
              "tone": "add",
              "text": "+ spring.datasource.hikari.maximum-pool-size: 200"
            },
            {
              "tone": "err",
              "text": "pg_stat_activity: 150 / 150 active  (FATAL: too many connections)"
            },
            {
              "tone": "warn",
              "text": "Impacted peers: billing-svc, settlement-svc, auth-svc"
            }
          ]
        }
      },
      {
        "id": "rolled_back",
        "speaker": "infra_devops_manager",
        "narration": "2분 만에 롤백으로 결제 서비스는 정상화됐다. 급한 불은 껐지만 로그에 남았던 DB 연결 타임아웃의 원인은 아직 불명확하다. 개발팀은 \"환경 일시 오류 아니냐, 다시 배포해도 되냐\"고 물어보고 있다.",
        "facts": [
          "결제 서비스 정상화 (총 다운타임 6분으로 최소화)",
          "원인 미파악 상태로 재배포 보류 중",
          "개발팀이 재배포 가능 여부를 재촉 중"
        ],
        "choices": [
          {
            "id": "investigate_after",
            "label": "재배포를 보류하고 지금 바로 DBA팀장과 로그·설정 변경점을 짚는다",
            "next": "db_checked_after_rollback",
            "minutes": 6,
            "consequence": "서비스 복구를 우선하면서도 재배포 전 근본 원인을 확인한다"
          },
          {
            "id": "close_without_rca",
            "label": "복구됐으니 종결하고, 개발팀에 알아서 점검 후 재배포하라고 넘긴다",
            "next": "closed_without_rca",
            "minutes": 3,
            "consequence": "당장은 빠르게 끝나지만 DB 커넥션 한계 충돌이 해결되지 않은 채 남는다"
          }
        ]
      },
      {
        "id": "db_checked_after_rollback",
        "speaker": "dba_lead",
        "listener": "infra_devops_manager",
        "narration": "DBA팀장이 장애 시점 스냅샷을 확인하고 알려줬다. \"이번 배포에 커넥션 풀을 200으로 올린 설정이 들어갔네요. 운영 DB 최대 연결이 150이라 다른 서비스까지 밀려날 뻔했습니다. 빨리 롤백하신 건 다행인데, 다음부턴 DB 설정 변경 전 사전 공유가 꼭 필요합니다.\"",
        "facts": [
          "신규 설정: 커넥션 풀 크기 200 (운영 DB 한계치 150 초과)",
          "빠른 롤백 덕분에 타 서비스 연쇄 장애 확산은 차단",
          "배포 전 DBA팀 설정값 사전 검토 프로세스 부재 확인"
        ],
        "choices": [
          {
            "id": "add_db_gate",
            "label": "커넥션 풀 수치를 조정하고 배포 전 DBA 영향도 검토 체크항목을 추가한다",
            "next": "resolved_after_rollback",
            "minutes": 4,
            "consequence": "빠른 복구와 재발 방지(사전 검토 게이트)를 모두 챙겨 마무리한다"
          }
        ],
        "evidence": {
          "title": "장애 시점 스냅샷 분석 — 설정 Diff & DB 한계치",
          "lines": [
            {
              "tone": "ok",
              "text": "Rollback v2.14.0 active: payment-api 3/3 Ready (downtime 6m)"
            },
            {
              "tone": "del",
              "text": "- maximum-pool-size: 50   (prev stable)"
            },
            {
              "tone": "add",
              "text": "+ maximum-pool-size: 200  (exceeds prod DB max_connections=150)"
            },
            {
              "tone": "warn",
              "text": "Finding: No pre-deploy DBA review gate for datasource config changes"
            }
          ]
        }
      },
      {
        "id": "rolled_back_informed",
        "terminal": true,
        "result": "resolved",
        "speaker": "infra_devops_manager",
        "summary": "커넥션 풀 설정값(200 vs 150)이 원인으로 확인된 뒤 롤백과 재배포 조건 정리를 마쳤다. 다만 원인 확인을 기다린 5분간 결제 다운타임이 길어졌기에, 장애 시 \"즉시 롤백 후 사후 원인 분석\" 원칙과 \"배포 전 DBA 사전 공유\" 체크항목을 함께 정립했다.",
        "lessons": [
          "애플리케이션 설정 변경이 DB·인프라 용량 한계를 직접 건드릴 수 있다",
          "매출 직결 서비스는 즉시 롤백으로 출혈을 먼저 멈추고, 확보한 로그/스냅샷으로 원인을 짚는 순서가 더 안전한 경우가 많다",
          "다른 팀 자원에 영향을 주는 변경은 배포 전 사전 공유 게이트가 필수다"
        ]
      },
      {
        "id": "resolved_after_rollback",
        "terminal": true,
        "result": "resolved",
        "speaker": "infra_devops_manager",
        "summary": "즉시 롤백으로 결제 다운타임을 최소화한 뒤, 재배포를 막고 DBA팀장과 커넥션 풀 초과(200 vs 150) 원인을 규명했다. 배포 파이프라인 체크리스트에 DB 연결 영향도 사전 공유 항목을 추가해 재발을 막았다.",
        "lessons": [
          "장애 대응에서는 \"선 복구(롤백) → 후 원인 규명(RCA) → 재발 방지(체크리스트)\" 3단계가 모두 이어져야 완결된다",
          "애플리케이션 설정 변경이라도 DB 한계치를 건드릴 수 있으므로 배포 전 DBA팀 사전 공유가 필요하다"
        ]
      },
      {
        "id": "closed_without_rca",
        "terminal": true,
        "result": "partial",
        "speaker": "dba_lead",
        "listener": "infra_devops_manager",
        "summary": "첫 롤백으로 당장 불은 껐지만, 원인(커넥션 풀 200 > DB 최대치 150)을 확인하지 않은 채 개발팀에 넘긴 탓에 다음 날 재배포에서 똑같은 장애가 재발했고 기존 서비스 3개까지 연쇄 영향이 번졌다.",
        "narration": "DBA팀장이 다음 날 급하게 전화했다. \"어제랑 똑같이 커넥션이 꽉 찼습니다. 어제 롤백하고 원인 확인 안 하셨나요?\"",
        "lessons": [
          "롤백은 \"임시 복구\"이지 \"원인 해결\"이 아니다 — RCA 없이 재배포를 허용하면 같은 장애가 반복된다",
          "복구 직후 관련 팀(DBA)과 로그·변경점을 맞추는 짧은 확인이 두 번째 장애를 막는다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F06 · 코드 배포 장애",
    "raci": {
      "A": "인프라/DevOps과장",
      "R": "DevOps사원",
      "C": "DBA팀장"
    }
  },
  {
    "id": "soc_alert",
    "ticketId": "SEC-05",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "외주 SOC 관제",
    "sla": "분류 15분",
    "telemetry": [
      "OUTBOUND 50x SPIKE",
      "03:05 OFF-HOURS",
      "TARGET: UNKNOWN IP"
    ],
    "title": "외부 SOC 보안 경보",
    "category": "보안 사고 및 외부 SOC",
    "difficulty": "상",
    "featured": true,
    "startTime": "03:05",
    "departments": [
      "보안팀"
    ],
    "affectedServices": [
      "sec_monitoring",
      "siem",
      "backup_dr"
    ],
    "estMinutes": 10,
    "coreChallenge": "SLA 시간 압박 속에서 과잉대응 비판을 감수하고도 Critical로 분류할 수 있는지",
    "briefing": "외주 SOC로부터 \"비정상 데이터 전송 패턴 탐지\" 경보가 접수됐다. 분류 SLA는 15분. 지난달 과잉대응으로 서버를 격리했다가 단순 오탐으로 끝나 팀 내에서 지적받은 적이 있다.",
    "participants": [
      "security_employee",
      "security_lead",
      "security_support"
    ],
    "player": "security_employee",
    "isAssumption": false,
    "stages": [
      {
        "id": "classify",
        "speaker": "security_employee",
        "narration": "경보를 확인했다: 고객DB 연동 서버에서 새벽 3시, 평소보다 50배 많은 외부 전송량이 발생했다. 지난달 비슷한 경보를 Critical로 올렸다가 단순 설정 오류로 끝나 \"또 오버하냐\"는 말을 들었던 기억이 떠오른다.",
        "facts": [
          "탐지 서버: 고객DB 연동 서버",
          "전송 시각: 새벽 3시 (업무 외 시간)",
          "전송 대상: 알려지지 않은 외부 IP",
          "지난달 유사 경보: Critical 분류 후 오탐으로 판명, 과잉대응 지적받음"
        ],
        "choices": [
          {
            "id": "classify_critical",
            "label": "그래도 Critical로 분류한다 — \"고객DB가 걸려있으면 리스크를 줄여서 보면 안 된다\"",
            "next": "critical_path",
            "minutes": 5,
            "consequence": "SLA: 초기대응 15분, 조사시작 30분. 또 오탐이면 두 번째 지적을 받을 수 있다"
          },
          {
            "id": "classify_high",
            "label": "이번엔 High로 낮춰 분류한다 — 지난달 지적이 부담된다",
            "next": "high_path",
            "minutes": 45,
            "consequence": "SLA: 초기대응 1시간, 조사시작 2시간. 신중해 보이지만 판단을 45분 늦춘 것이기도 하다"
          }
        ],
        "evidence": {
          "title": "외주 SOC SIEM 탐지 페이로드 (ALERT-2026-0305)",
          "lines": [
            {
              "tone": "dim",
              "text": "# SIEM Rule: ANOMALOUS_EGRESS_VOLUME_PROD_DB"
            },
            {
              "tone": "err",
              "text": "timestamp : 03:05:14 KST (off-hours)"
            },
            {
              "tone": "err",
              "text": "src_host  : cust-db-app-01 (고객DB 연동 서버)"
            },
            {
              "tone": "err",
              "text": "egress    : 48.2 GB -> 203.0.113.42:443 (50.4x baseline)"
            },
            {
              "tone": "warn",
              "text": "SLA Rule  : Critical=15m / High=60m  (현재 미분류)"
            }
          ]
        }
      },
      {
        "id": "critical_path",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "Critical 분류로 보안팀장에게 즉시 승인 요청을 올렸다. 팀장도 고객DB 연동 서버라는 점에 동의하며 15분 내 격리를 승인했다. \"지난달 일은 신경 쓰지 마, 고객 데이터 걸린 건 다르게 봐야지.\"",
        "facts": [
          "보안팀장 승인: 즉시 격리 승인 (경보 접수 10분 내)",
          "팀장 코멘트: 고객 데이터 관련 건은 과잉대응 리스크보다 보호가 우선"
        ],
        "choices": [
          {
            "id": "isolate_server",
            "label": "해당 서버 네트워크 격리",
            "next": "isolated",
            "minutes": 5,
            "consequence": "서버 격리 완료 — 다시 오탐이면 체면 문제지만 고객DB 노출 가능성은 즉시 차단"
          }
        ]
      },
      {
        "id": "high_path",
        "speaker": "security_support",
        "listener": "security_employee",
        "narration": "High로 분류해 일반 조사 대기열에 올려둔 사이 45분이 흘렀다. 보안팀 지원인력이 다급히 메시지를 보냈다. \"유사한 대량 전송 패턴이 다른 서버 2대에서도 추가로 뜹니다. 분류 다시 보셔야 할 것 같아요!\"",
        "facts": [
          "확산 범위 증가 (추가 서버 2대, 총 3대)",
          "초기 분류를 낮춘 탓에 45분 경과",
          "보안팀 지원인력이 재분류 필요성 제기"
        ],
        "choices": [
          {
            "id": "reclassify_critical",
            "label": "지금이라도 Critical로 재분류하고 보안팀장을 긴급 호출한다",
            "next": "critical_path_delayed",
            "minutes": 10,
            "consequence": "재분류 및 격리까지 총 55분이 걸렸고, 이 지연은 타임라인에 그대로 남는다"
          }
        ],
        "evidence": {
          "title": "SIEM 상관분석 업데이트 (+45분 경과)",
          "lines": [
            {
              "tone": "err",
              "text": "03:42 KST  cust-db-app-02 -> 203.0.113.42:443  (egress +31.4 GB)"
            },
            {
              "tone": "err",
              "text": "03:49 KST  cust-db-app-03 -> 203.0.113.42:443  (egress +27.8 GB)"
            },
            {
              "tone": "warn",
              "text": "Scope expanded: 1 -> 3 servers affected under High queue"
            }
          ]
        }
      },
      {
        "id": "critical_path_delayed",
        "speaker": "security_lead",
        "listener": "security_employee",
        "narration": "보안팀장이 긴급 호출을 받고 즉시 3대 서버 격리를 승인했다. \"고객DB 연동 서버에서 새벽 3시에 50배 전송이면 무조건 Critical로 올렸어야죠. 일단 격리부터 하고 지원인력에게 로그 분석 붙이세요.\"",
        "facts": [
          "총 3대 서버 지연 격리 승인 (초기 경보 후 55분 경과)",
          "Critical SLA(15분) 초과 기록 발생"
        ],
        "choices": [
          {
            "id": "isolate_delayed",
            "label": "3대 서버 격리 후 지원인력과 원인 분석에 착수한다",
            "next": "isolated_delayed",
            "minutes": 15,
            "consequence": "격리 후 상세 로그 분석으로 원인을 확인한다"
          }
        ]
      },
      {
        "id": "isolated",
        "speaker": "security_support",
        "listener": "security_employee",
        "narration": "서버를 격리한 뒤 지원인력이 로그를 샅샅이 뒤졌다. \"확인했습니다 — 신규 백업 솔루션 설정 오류였어요. 대상 IP가 백업 벤더 서버였고, 실제 유출은 아닙니다.\" 안도하면서도 \"또 오탐이었네\"라는 말이 나올까 걱정되는 순간이다.",
        "facts": [
          "원인: 신규 백업 솔루션 설정 오류 (대상 IP가 백업 벤더 서버)",
          "실제 데이터 유출 아님",
          "지원인력: 상세 로그 분석으로 원인 확정"
        ],
        "choices": [
          {
            "id": "release_isolation",
            "label": "격리 해제 및 종결 처리, 판단 근거와 사전 공유 개선안을 명확히 기록한다",
            "next": "resolved_false_positive",
            "minutes": 10,
            "consequence": "오탐으로 결론. 하지만 판단 과정의 정당성과 솔루션 도입 사전 공유 필요성을 문서화한다"
          }
        ],
        "evidence": {
          "title": "보안지원인력 상세 포렌식 / 프로세스 추적 결과",
          "lines": [
            {
              "tone": "dim",
              "text": "$ siem-trace --dst 203.0.113.42 --host cust-db-app-01"
            },
            {
              "tone": "info",
              "text": "process : /opt/backup-agent/syncd (new vendor agent v3.2)"
            },
            {
              "tone": "info",
              "text": "dst_asn : AS64512 — Approved Backup Cloud Vendor"
            },
            {
              "tone": "ok",
              "text": "verdict : FALSE POSITIVE (full-dump schedule misconfig, no leak)"
            }
          ]
        }
      },
      {
        "id": "isolated_delayed",
        "speaker": "security_support",
        "listener": "security_employee",
        "narration": "지원인력이 로그 분석을 마쳤다. \"다행히 신규 백업 솔루션 설정 오류로 확인됐습니다. 대상 IP가 백업 벤더 서버라 실제 유출은 아닙니다.\" 다행히 오탐이었지만, 만약 실제 유출이었다면 55분 동안 3대 서버의 고객 데이터가 빠져나갔을 상황이다.",
        "facts": [
          "원인: 신규 백업 솔루션 설정 오류 (실제 유출 아님)",
          "하지만 초기 분류 지연으로 Critical SLA(15분)를 40분 초과",
          "과거 오탐 지적 부담이 심각도 분류 기준을 흔든 사례"
        ],
        "choices": [
          {
            "id": "release_delayed",
            "label": "격리 해제 후 지연 경위와 분류 기준 보완안을 보고서에 남긴다",
            "next": "resolved_delayed",
            "minutes": 10,
            "consequence": "사고 피해는 없었지만 SLA 초과 및 판단 지연은 사후 회고 대상이 된다"
          }
        ],
        "evidence": {
          "title": "상세 로그 분석 결과 (SLA 40분 초과 기록)",
          "lines": [
            {
              "tone": "info",
              "text": "process : /opt/backup-agent/syncd -> AS64512 (Backup Vendor)"
            },
            {
              "tone": "ok",
              "text": "verdict : FALSE POSITIVE (no actual data exfiltration)"
            },
            {
              "tone": "err",
              "text": "SLA Audit: Critical response target 15m -> actual 55m (BREACH)"
            }
          ]
        }
      },
      {
        "id": "resolved_false_positive",
        "terminal": true,
        "result": "resolved",
        "speaker": "security_employee",
        "summary": "오탐으로 판명됐지만, 고객 데이터가 걸린 상황에서 Critical SLA(15분) 안에 격리한 판단 자체는 옳았다. 오탐 여부(결과)와 판단의 정당성(과정)은 별개라는 근거를 남겼고, 신규 솔루션 도입 시 보안팀 사전 공유 절차도 보완했다.",
        "lessons": [
          "애매한 상황에서는 과소 대응보다 과대 대응 후 해제가 안전하다",
          "과거에 오탐으로 지적받은 경험이 다음 판단을 과도하게 조심스럽게 만들 수 있다 — 그 영향을 분리해서 봐야 한다",
          "신규 솔루션 도입 시 보안팀에 사전 공유가 필요하다 (오탐 방지)"
        ]
      },
      {
        "id": "resolved_delayed",
        "terminal": true,
        "result": "partial",
        "speaker": "security_lead",
        "listener": "security_employee",
        "summary": "결과적으로는 오탐이라 실제 유출은 없었지만, 과거 지적을 의식해 분류를 High로 낮춘 탓에 대응이 55분 지연되고 Critical SLA를 위반했다. 실제 공격이었다면 막대한 피해로 이어졌을 \"운 좋게 넘어간 지연\"이었다.",
        "narration": "보안팀장이 회고에서 짚었다. \"오탐이라 다행이지, 진짜 유출이었으면 55분이면 이미 끝났습니다. 오탐 부담 때문에 기준을 낮추는 건 팀 차원에서 막아야 합니다.\"",
        "lessons": [
          "결과가 오탐이었다고 해서 초기 분류 지연이 정당화되지는 않는다",
          "고객DB·새벽 대량 전송처럼 객관적 고위험 신호가 있으면 과거 경험과 무관하게 Critical 기준을 기계적으로 적용해야 한다",
          "오탐에 대한 비난 문화가 생기면 담당자가 심각도를 하향 분류하는 구조적 위험이 발생한다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F16 · 외부 SOC 경보",
    "raci": {
      "A": "보안팀장",
      "R": "보안사원 · 보안지원",
      "C": "외주 SOC"
    }
  },
  {
    "id": "step1_db_tls_sniffing",
    "ticketId": "INC-21",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "보안관제 · DB감사 모니터링",
    "sla": "감사 누락 2시간 내 규명",
    "telemetry": [
      "SNIFFING PARSE 0%",
      "TLS 1.3 ECDHE",
      "AUDIT GAP ALERT"
    ],
    "title": "TLS 1.3 전환 후 DB 감사로그 공백",
    "category": "Step 1 · 네트워크·DB 통제",
    "difficulty": "상",
    "featured": true,
    "startTime": "10:10",
    "departments": [
      "보안팀",
      "DBA팀",
      "네트워크팀"
    ],
    "affectedServices": [
      "dbms",
      "firewall",
      "siem",
      "cert_crypto"
    ],
    "estMinutes": 10,
    "coreChallenge": "TLS 1.3(PFS) 환경에서 Sniffing 복호화 한계가 드러났을 때, 암호화 수준을 낮추지 않고 가용성과 감사 무결성을 함께 확보하기",
    "briefing": "어젯밤 핵심 MSSQL 서버 통신을 TLS 1.3으로 상향한 직후, 네트워크 미러링(Sniffing) 기반 DB 접근제어 장비에서 SQL 쿼리 수집 건수가 0건으로 떨어졌다. 감사 공백이 길어지기 전에 통제 방식을 재결정해야 한다.",
    "participants": [
      "security_lead",
      "dba_lead",
      "network_manager",
      "security_employee"
    ],
    "player": "security_lead",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "보안사원이 DB 접근제어 대시보드를 띄웠다. \"팀장님, 어젯밤 TLS 1.3 적용 이후 Sniffing 장비에서 SQL 쿼리가 하나도 파싱되지 않습니다. 세션 헤더만 보이고 본문은 전부 암호문입니다. DBA팀장님과 네트워크과장님도 상황실로 오셨습니다.\"",
        "facts": [
          "Sniffing(미러링) 장비는 TLS 1.3의 임시 키 교환(ECDHE·PFS) 구간을 개인키만으로 복호화 불가",
          "WAS → DB 구간은 평일 피크 TPS가 높아 단일 Inline Gateway 경유 시 SPOF 위험 존재",
          "개발자·DBA의 직접 DB 접속 구간은 기존 Inline Gateway로 제어 가능"
        ],
        "choices": [
          {
            "id": "downgrade_tls",
            "label": "Sniffing 복호화를 살리기 위해 DB 통신을 TLS 1.2 RSA 정적 키로 즉시 다운그레이드한다",
            "next": "tls_downgrade_partial",
            "minutes": 15,
            "consequence": "Sniffing 로그는 돌아오지만, 전방향 비밀성(PFS)을 포기해 암호화 보안 기준을 역행한다"
          },
          {
            "id": "force_all_gateway",
            "label": "WAS 트래픽까지 포함해 모든 DB 연결을 즉시 Inline Gateway 경유로 강제 전환한다",
            "next": "was_gateway_bottleneck",
            "minutes": 20,
            "consequence": "대량 WAS 트래픽이 Gateway로 집중되면서 커넥션 풀·지연 영향을 점검해야 한다"
          },
          {
            "id": "design_hybrid_audit",
            "label": "사람 접속은 Inline Gateway로 통제하고, WAS 구간은 TLS 1.3 유지 + DB 내부 SQL Server Audit을 SIEM으로 직수집한다",
            "next": "verify_hybrid_scope",
            "minutes": 25,
            "consequence": "가용성(SPOF 방지)·암호화 강도(TLS 1.3)·감사 무결성을 계층별로 분리 설계한다"
          }
        ],
        "evidence": {
          "title": "DBAC Sniffing Collector & Packet Capture",
          "lines": [
            {
              "tone": "dim",
              "text": "$ dbac-cli status --mode sniffing --target mssql-core-01"
            },
            {
              "tone": "info",
              "text": "mirror_rx_packets = 148,220/min  (L4 TCP 1433 healthy)"
            },
            {
              "tone": "err",
              "text": "sql_parsed_events = 0/min  [DECRYPT_FAIL: TLSv1.3 ECDHE_PFS]"
            },
            {
              "tone": "warn",
              "text": "hint: static RSA key cannot decrypt ephemeral session keys"
            }
          ]
        }
      },
      {
        "id": "was_gateway_bottleneck",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "narration": "DBA팀장이 부하 모니터링을 가리키며 급히 막아섰다. \"WAS 커넥션 풀까지 Gateway 한 대로 다 몰아넣으면 점심 직후 피크 때 Gateway CPU가 90% 넘고, 장비 패치할 때마다 전사 업무가 멈춥니다. 지금이라도 WAS는 직접 통신으로 빼고 DB 내부 감사로 보완해야 합니다.\"",
        "facts": [
          "Gateway 테스트 전환 직후 WAS 평균 쿼리 응답 시간 +38ms 증가",
          "Gateway 이중화 페일오버 시 기존 커넥션 풀 일괄 단절 위험 확인"
        ],
        "choices": [
          {
            "id": "proceed_was_gateway",
            "label": "보안 통제 일원화가 우선이므로 WAS까지 Gateway 강제 경유를 그대로 밀고 간다",
            "next": "gateway_outage_partial",
            "minutes": 25,
            "consequence": "트래픽 피크에서 Gateway가 병목이 되며 서비스 지연 장애로 번진다"
          },
          {
            "id": "pivot_to_hybrid",
            "label": "DBA 의견을 수용해 WAS는 TLS 1.3 직통신 + SQL Server Audit 직수집으로 선회하고 사람 접속만 Gateway에 남긴다",
            "next": "hybrid_audit_resolved",
            "minutes": 15,
            "consequence": "서비스 장애 전에 하이브리드 구조로 안전하게 방향을 잡는다"
          }
        ],
        "evidence": {
          "title": "Inline DB Gateway Telemetry (WAS Cutover Test)",
          "lines": [
            {
              "tone": "dim",
              "text": "$ gw-mon --pool was-prod-cluster"
            },
            {
              "tone": "warn",
              "text": "gateway_cpu=86%  active_sessions=4,912  avg_latency=+38.4ms"
            },
            {
              "tone": "err",
              "text": "WARNING: Single inline bottleneck on high-TPS application path"
            }
          ]
        }
      },
      {
        "id": "verify_hybrid_scope",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "narration": "DBA팀장이 고개를 끄덕였다. \"좋습니다. 사람 접속(DBA·개발자·외주)은 Inline Gateway에서 정책 차단과 쿼리 로깅을 걸고, WAS 서비스 계정은 방화벽에서 WAS IP만 허용한 채 TLS 1.3을 유지하겠습니다. MSSQL SQL Server Audit을 활성화해 SIEM으로 1분 내 수집되는지 바로 확인해 보시죠.\"",
        "facts": [
          "인적 접속(SSMS·외주): Inline Gateway 경유 + 승인 기반 통제 유지",
          "WAS 서비스 계정: 방화벽 소스 IP 고정 + TLS 1.3 유지 + DB Native Audit → SIEM 포워딩",
          "감사 로그 누락 0건 및 WAS 응답 지연 +0ms 확인"
        ],
        "choices": [
          {
            "id": "finalize_hybrid",
            "label": "하이브리드 감사 증적(Gateway + SQL Server Audit)을 SIEM 대시보드에 연동하고 변경 이력을 문서화한다",
            "next": "hybrid_audit_resolved",
            "minutes": 10,
            "consequence": "암호화·가용성·감사 세 축의 트레이드오프를 명확히 정리해 종결한다"
          }
        ],
        "evidence": {
          "title": "MSSQL Native Audit & SIEM Verification",
          "lines": [
            {
              "tone": "dim",
              "text": "SQL> SELECT name, is_state_enabled FROM sys.server_audits;"
            },
            {
              "tone": "ok",
              "text": "AUDIT_CORE_SIEM | is_state_enabled=1  (forward_lag=1.4s)"
            },
            {
              "tone": "ok",
              "text": "Human Access: Inline Gateway (BLOCK/LOG) | WAS: TLS 1.3 Direct + Native Audit"
            }
          ]
        }
      },
      {
        "id": "tls_downgrade_partial",
        "speaker": "network_manager",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "Sniffing 로그는 복구됐지만 TLS 1.2 정적 RSA로 하향하면서 PFS(전방향 비밀성)가 무력화됐고, 분기 보안 점검에서 암호화 표준 미달 지적을 받았다.",
        "narration": "네트워크과장이 점검 결과를 보며 짚었다. \"감시 장비가 못 읽는다고 암호화 강도를 낮추면 본말이 전도됩니다. 다음 변경 창구에서 Native Audit 연동으로 원복해야 합니다.\"",
        "lessons": [
          "네트워크 Sniffing의 TLS 1.3 복호화 한계를 암호화 다운그레이드로 해결하면 보안 기준이 후퇴한다",
          "Inline(통제·차단)과 Native Audit(DB 내부 감사)을 트래픽 성격(사람 vs WAS)에 따라 조합해야 가용성과 감사를 함께 지킨다"
        ]
      },
      {
        "id": "gateway_outage_partial",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "점심 직후 트래픽 피크에서 Inline Gateway CPU가 100%에 도달해 전사 업무 조회가 12분간 타임아웃됐고, 긴급 우회 후 하이브리드 구조로 재작업했다.",
        "narration": "DBA팀장이 장애 보고서를 정리했다. \"보안 장비는 장애 시 서비스 전체를 멈추는 단일 실패 지점(SPOF)이 되지 않도록 구간을 분리해야 합니다.\"",
        "lessons": [
          "대량 TPS가 흐르는 WAS 구간을 단일 Inline 보안 장비 뒤에 몰아넣으면 보안 통제가 곧 가용성 리스크가 된다",
          "사람 접속(Inline Gateway)과 시스템 접속(TLS 1.3 + DB 내부 감사)을 분리하는 것이 엔터프라이즈 표준 패턴이다"
        ]
      },
      {
        "id": "hybrid_audit_resolved",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "인적 접속은 Inline Gateway로 통제하고, WAS 대량 구간은 TLS 1.3 유지와 MSSQL Native Audit→SIEM 직수집으로 보완해 무중단으로 감사 공백을 해소했다.",
        "narration": "DBA팀장이 SIEM 수집 화면을 확인했다. \"암호화 수준도 지키고, WAS 지연도 0ms이고, 감사 로그도 빠짐없이 들어옵니다. 이 아키텍처를 나머지 DB에도 표준으로 적용하죠.\"",
        "lessons": [
          "TLS 1.3(PFS) 시대에는 네트워크 미러링(Sniffing)만으로 L7 SQL 본문을 감시할 수 없다는 구조적 한계를 인지해야 한다",
          "트래픽 주체(사람 vs 애플리케이션)에 따라 Inline 제어와 DB Native Audit을 역할 분담하는 설계가 가용성과 보안을 동시에 충족한다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "Step 1 · Inline vs Sniffing & TLS 1.3",
    "raci": {
      "A": "CISO",
      "R": "보안팀장 · DBA팀장",
      "C": "네트워크과장"
    }
  },
  {
    "id": "step2_lvm_audit_disk",
    "ticketId": "INC-22",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "NOC 모니터링 · 감사로그 수집기",
    "sla": "디스크 100% 도달 전 30분 내 조치",
    "telemetry": [
      "/var/log/audit 98%",
      "RAM AVAIL 24.6Gi",
      "LVM ONLINE EXTEND"
    ],
    "title": "감사로그 서버 디스크 98% — 무중단 증설",
    "category": "Step 2 · OS·스토리지 운영",
    "difficulty": "상",
    "featured": true,
    "startTime": "11:40",
    "departments": [
      "서버팀",
      "보안팀",
      "인프라/DevOps팀"
    ],
    "affectedServices": [
      "server_infra",
      "siem",
      "backup_dr"
    ],
    "estMinutes": 10,
    "coreChallenge": "Linux 메모리 지표(free vs available)를 정확히 판독하고, 감사로그 삭제나 재기동 없이 LVM 온라인 증설과 보관 정책까지 마무리하기",
    "briefing": "Rocky Linux 감사로그 수집 서버의 /var/log/audit 파티션이 98%에 도달했다. 현장에서 free -h의 free 수치가 412Mi인 것까지 보고 '메모리도 다 찼으니 서버를 재기동하자'는 의견이 올라왔다.",
    "participants": [
      "server_manager",
      "server_employee",
      "security_lead",
      "infra_employee_1"
    ],
    "player": "server_manager",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "server_employee",
        "listener": "server_manager",
        "narration": "서버사원이 터미널을 공유했다. \"과장님, 감사로그 디스크가 98%입니다. 게다가 free -h 보니까 빈 메모리가 412MB밖에 안 남았어요. 급한 대로 옛날 로그를 지우거나, 이참에 재기동하면서 파티션을 늘릴까요?\"",
        "facts": [
          "df -h: /dev/mapper/vg_audit-lv_log 사용률 98% (196G / 200G, XFS 파일시스템)",
          "free -h: free 412Mi, buff/cache 24.2Gi, available 24.6Gi (Linux Page Cache 정상 점유)",
          "VMware 하이퍼바이저에 신규 200GB 가상 디스크(/dev/sdb)가 이미 연결되어 있음",
          "ISO 감사 기준상 감사로그는 최소 1년 보존 대상(임의 삭제 금지)"
        ],
        "choices": [
          {
            "id": "rm_old_logs",
            "label": "당장 100%를 막기 위해 30일 넘은 감사로그 파일을 rm -rf로 즉시 삭제한다",
            "next": "audit_log_deleted_partial",
            "minutes": 10,
            "consequence": "보존 기한이 남은 감사 증적이 삭제되며, 열린 파일 핸들(open fd)이 있으면 디스크 공간도 즉시 반환되지 않는다"
          },
          {
            "id": "reboot_and_resize",
            "label": "메모리도 부족해 보이니 서버를 재기동해 캐시를 비우고 오프라인으로 디스크를 확장한다",
            "next": "unnecessary_reboot_partial",
            "minutes": 20,
            "consequence": "정상적인 Page Cache를 메모리 누수로 오판해 15분간 감사로그 수집 중단이 발생한다"
          },
          {
            "id": "lvm_online_extend",
            "label": "available 메모리가 정상이므로 재기동 없이 LVM 4단계(pvcreate→vgextend→lvextend→xfs_growfs)로 온라인 증설한다",
            "next": "verify_lvm_and_retention",
            "minutes": 15,
            "consequence": "서비스 중단과 로그 삭제 없이 200GB를 즉시 확장한다"
          }
        ],
        "evidence": {
          "title": "audit-collector-01 (Rocky Linux 9) — df & free",
          "lines": [
            {
              "tone": "dim",
              "text": "$ df -h /var/log/audit && free -h"
            },
            {
              "tone": "err",
              "text": "/dev/mapper/vg_audit-lv_log  200G  196G  4.0G  98% /var/log/audit (xfs)"
            },
            {
              "tone": "ok",
              "text": "Mem:  total=32Gi  used=7.1Gi  free=412Mi  buff/cache=24.2Gi  available=24.6Gi"
            },
            {
              "tone": "info",
              "text": "lsblk: /dev/sdb  200G  disk  [UNALLOCATED NEW LUN]"
            }
          ]
        }
      },
      {
        "id": "verify_lvm_and_retention",
        "speaker": "server_employee",
        "listener": "server_manager",
        "narration": "서버사원이 증설 결과를 보고했다. \"무중단으로 400GB까지 늘어났고 사용률이 49%로 떨어졌습니다! available 24.6GB가 Page Cache라는 것도 이해했습니다. 이제 티켓을 바로 종결할까요?\"",
        "facts": [
          "LVM 온라인 증설 완료: 200GB → 400GB (사용률 98% → 49%, 다운타임 0초)",
          "현재 하루 평균 로그 증가량 약 2.2GB — 로테이션/아카이브 정책이 없으면 약 3개월 뒤 동일 포화 재발 예정"
        ],
        "choices": [
          {
            "id": "done_without_policy",
            "label": "여유 공간이 200GB 생겼으니 급한 불은 껐다. 바로 티켓을 종결한다",
            "next": "lvm_no_retention_partial",
            "minutes": 5,
            "consequence": "당장 장애는 막았지만 근본적인 수명주기 관리가 빠져 90일 뒤 다시 알람이 울린다"
          },
          {
            "id": "add_archive_policy",
            "label": "보안팀장과 합의해 Hot(30일 로컬)/Archive(압축 후 백업 스토리지 이관) 및 80% 사전 경보를 설정하고 종결한다",
            "next": "lvm_resolved",
            "minutes": 15,
            "consequence": "무중단 증설에 더해 장기 보관·용량 거버넌스까지 완결한다"
          }
        ],
        "evidence": {
          "title": "LVM Online Extension Output (Zero Downtime)",
          "lines": [
            {
              "tone": "dim",
              "text": "$ pvcreate /dev/sdb && vgextend vg_audit /dev/sdb"
            },
            {
              "tone": "dim",
              "text": "$ lvextend -l +100%FREE /dev/vg_audit/lv_log && xfs_growfs /var/log/audit"
            },
            {
              "tone": "ok",
              "text": "data blocks changed from 52428800 to 104857600  (xfs_growfs OK)"
            },
            {
              "tone": "ok",
              "text": "/dev/mapper/vg_audit-lv_log  400G  196G  204G  49% /var/log/audit"
            }
          ]
        }
      },
      {
        "id": "audit_log_deleted_partial",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "보존 기한 내 감사로그가 임의 삭제돼 보안 감사 결격 사유가 발생했고, 수집 데몬이 잡고 있던 삭제 파일 때문에 디스크 공간도 프로세스 재시작 전까지 돌아오지 않았다.",
        "narration": "보안팀장이 감사 로그 목록을 확인하며 짚었다. \"1년 보관 대상 감사로그를 합의 없이 지우면 외부 감사에서 바로 중대 지적입니다. 용량 문제는 삭제가 아니라 아카이브와 LVM 증설로 풀어야 합니다.\"",
        "lessons": [
          "감사·보안 로그는 임의 삭제 대상이 아니며, 삭제 전 반드시 보존 규정과 백업 이관 여부를 확인해야 한다",
          "Linux에서 프로세스가 열고 있는 파일을 rm하면 파일 핸들이 닫힐 때까지 실제 디스크 블록이 해제되지 않는다"
        ]
      },
      {
        "id": "unnecessary_reboot_partial",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "메모리 지표(free vs available)를 오판해 불필요한 서버 재기동을 수행했고, 그 15분 동안 전사 감사로그 수집 공백과 관제 경보가 발생했다.",
        "narration": "보안팀장이 타임라인을 짚었다. \"Linux의 buff/cache는 커널이 디스크 I/O를 빠르게 하려고 빌려 쓰는 영역이라 available이 24GB면 아주 건강한 상태였습니다. 재기동 없이 LVM으로 늘렸어야 했습니다.\"",
        "lessons": [
          "Linux 메모리 여유량은 free가 아니라 available(Page Cache 회수 가능분 포함) 기준으로 판독해야 한다",
          "LVM + XFS 조합은 서비스 중단이나 재기동 없이 pvcreate → vgextend → lvextend → xfs_growfs로 온라인 확장이 가능하다"
        ]
      },
      {
        "id": "lvm_no_retention_partial",
        "speaker": "infra_employee_1",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "무중단 LVM 증설은 정확하게 마쳤으나, 로그 로테이션과 Archive 이관 정책을 붙이지 않아 3개월 뒤 똑같은 98% 긴급 장애가 재발했다.",
        "narration": "인프라관리사원1이 용량 추세 그래프를 보여줬다. \"디스크를 늘려도 매일 2GB씩 쌓이면 결국 또 찹니다. Hot/Archive 분리와 80% 경보를 같이 걸어뒀어야 했습니다.\"",
        "lessons": [
          "스토리지 증설은 일시적 완충일 뿐, 로그 수명주기(Hot 보관 · Archive 이관 · 사전 임계치 경보)가 붙어야 재발을 막는다"
        ]
      },
      {
        "id": "lvm_resolved",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "Linux Page Cache를 정확히 판독해 불필요한 재기동을 막고, LVM 4단계 온라인 증설(다운타임 0초)과 Hot/Archive 로그 보관 자동화까지 완결했다.",
        "narration": "보안팀장이 만족스럽게 고개를 끄덕였다. \"로그 한 줄 안 잃고 무중단으로 400GB까지 늘리고, 30일 이후 자동 아카이브까지 정리됐네요. 깔끔합니다.\"",
        "lessons": [
          "Linux free 수치가 작아도 available이 충분하면 정상적인 Page Cache 활용 상태다",
          "무중단 LVM 4단계 확장(pvcreate → vgextend → lvextend → xfs_growfs)과 로그 Hot/Archive 정책을 함께 묶어야 운영 완성도가 올라간다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "Step 2 · LVM Online Extend & Page Cache",
    "raci": {
      "A": "서버과장",
      "R": "서버사원 · 인프라관리사원1",
      "C": "보안팀장"
    }
  },
  {
    "id": "step3_mssql_blocking",
    "ticketId": "INC-23",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "업무시스템 운영 · DBA 관제",
    "sla": "P1 15분 내 병목 해소",
    "telemetry": [
      "BLOCKED SESSIONS 42",
      "LOGICAL READS 842K",
      "CONVERT_IMPLICIT WARN"
    ],
    "title": "MSSQL 핵심 조회 타임아웃 & Blocking 체인",
    "category": "Step 3 · RDBMS·성능 트러블슈팅",
    "difficulty": "상",
    "featured": true,
    "startTime": "13:15",
    "departments": [
      "DBA팀",
      "서버팀",
      "인프라/DevOps팀"
    ],
    "affectedServices": [
      "dbms",
      "server_infra",
      "itsm"
    ],
    "estMinutes": 10,
    "coreChallenge": "MSSQL 대규모 대기 세션 발생 시 무작정 재시작하지 않고 Head Blocker와 Implicit Conversion(실행계획)을 규명해 근본 해결하기",
    "briefing": "오후 업무 시작 직후 사내 ERP 요청 목록 조회 화면이 30초 타임아웃을 뱉고 있다. MSSQL 대기 세션이 42개까지 쌓였고, 현업에서는 'DB 서버가 뻗었으니 빨리 재부팅해 달라'고 독촉 중이다.",
    "participants": [
      "dba_lead",
      "db_employee",
      "server_manager",
      "devops_employee"
    ],
    "player": "dba_lead",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "db_employee",
        "listener": "dba_lead",
        "narration": "DB사원이 DMV 쿼리 결과를 띄웠다. \"팀장님, 대기 세션 42개가 전부 SPID 74 하나에 묶여 있습니다. SET STATISTICS IO를 보니 단일 조회가 Logical Reads 84만 페이지를 읽고 있고, 실행계획에 CONVERT_IMPLICIT 경고가 떠 있습니다. 현업에서는 일단 SQL 서비스를 재시작해 달라고 합니다.\"",
        "facts": [
          "Head Blocker: session_id=74 (blocking_session_id=0, LCK_M_X 점유 중, 42개 세션 연쇄 대기)",
          "ERP_Req.emp_code 컬럼은 VARCHAR(20) 인덱스지만 신규 배포된 ORM/Dapper 코드가 NVARCHAR(4000)으로 바인딩",
          "타입 불일치로 Index Seek 대신 Clustered Index Scan + 광범위 잠금 발생"
        ],
        "choices": [
          {
            "id": "restart_mssql",
            "label": "현업 독촉이 심하니 SQL Server 서비스를 즉시 재시작해 모든 세션을 초기화한다",
            "next": "blind_restart_partial",
            "minutes": 15,
            "consequence": "대량 롤백 복구(Recovery)와 Buffer Pool 초기화로 전사 DB가 8분간 전면 중단된다"
          },
          {
            "id": "add_nolock_everywhere",
            "label": "앞으로 잠금 대기가 안 생기도록 모든 조회 쿼리에 WITH (NOLOCK) 힌트를 일괄 추가한다",
            "next": "nolock_dirty_read_partial",
            "minutes": 20,
            "consequence": "대기는 줄지만 Dirty Read·중복 집계로 정산/승인 데이터 정합성이 깨진다"
          },
          {
            "id": "inspect_head_blocker",
            "label": "재시작을 막고, sys.dm_exec_requests로 Head Blocker(SPID 74)의 트랜잭션 범위와 실행계획 원인을 정밀 확인한다",
            "next": "plan_root_cause",
            "minutes": 8,
            "consequence": "서비스 전면 중단 없이 정확한 병목 지점과 쿼리 타입 불일치를 확보한다"
          }
        ],
        "evidence": {
          "title": "MSSQL DMV — Head Blocker & Execution Plan Warning",
          "lines": [
            {
              "tone": "dim",
              "text": "SQL> SELECT session_id, blocking_session_id, wait_type FROM sys.dm_exec_requests WHERE blocking_session_id > 0;"
            },
            {
              "tone": "err",
              "text": "HEAD BLOCKER: spid=74 (blocked_count=42, wait=LCK_M_X, elapsed=148s)"
            },
            {
              "tone": "warn",
              "text": "Table 'ERP_Req'. Scan count 1, logical reads 842,190  [Clustered Index Scan]"
            },
            {
              "tone": "err",
              "text": "Plan Warning: Type conversion in expression CONVERT_IMPLICIT(nvarchar(20), [emp_code]) affects SeekPlan"
            }
          ]
        }
      },
      {
        "id": "plan_root_cause",
        "speaker": "devops_employee",
        "listener": "dba_lead",
        "narration": "DevOps사원이 오전에 배포된 API 커밋을 찾아냈다. \"아, Dapper 파라미터에 DbString(IsAnsi = true)를 안 주고 기본 문자열(NVARCHAR)로 넘겼네요! 게다가 status + created_at 정렬용 복합 인덱스에 조회 컬럼이 빠져 Key Lookup까지 겹쳤습니다. 일단 SPID 74만 끊고 넘길까요, 코드·인덱스까지 같이 잡을까요?\"",
        "facts": [
          "SPID 74는 읽기+갱신 배치 트랜잭션으로, 롤백 소요 시간은 약 3초로 안전 확인",
          "동일 배치가 2시간 뒤(15:30) 재실행 예정 — 파라미터 타입과 인덱스를 안 고치면 재발 확실"
        ],
        "choices": [
          {
            "id": "kill_only",
            "label": "당장 타임아웃만 풀면 되니 KILL 74만 실행하고 티켓을 종결한다",
            "next": "kill_only_partial",
            "minutes": 5,
            "consequence": "15:30 배치 재실행 시 똑같은 Index Scan과 Blocking 체인이 재발한다"
          },
          {
            "id": "fix_param_and_index",
            "label": "SPID 74를 안전 종료해 즉시 복구하고, VARCHAR 바인딩 일치 + INCLUDE 커버링 복합 인덱스 배포까지 연계한다",
            "next": "mssql_resolved",
            "minutes": 18,
            "consequence": "즉각적인 대기 해소와 논리 읽기 99% 절감(재발 차단)을 동시에 달성한다"
          }
        ],
        "evidence": {
          "title": "Index Seek Verification (Staging Simulation)",
          "lines": [
            {
              "tone": "dim",
              "text": "-- Fix: DbString { IsAnsi = true, Length = 20 } + IX_ERP_Req_Emp_Status INCLUDE (req_title, updated_at)"
            },
            {
              "tone": "ok",
              "text": "Plan Operator: Index Seek (NonClustered)  |  CONVERT_IMPLICIT: NONE"
            },
            {
              "tone": "ok",
              "text": "Table 'ERP_Req'. Scan count 1, logical reads 18  (was 842,190 -> -99.9%)"
            }
          ]
        }
      },
      {
        "id": "blind_restart_partial",
        "speaker": "server_manager",
        "listener": "dba_lead",
        "terminal": true,
        "result": "partial",
        "summary": "SQL Server 재시작 중 대량 트랜잭션 Recovery와 Buffer Pool 콜드 스타트로 8분간 전사 업무가 중단됐고, 원인 쿼리가 그대로라 2시간 뒤 장애가 재발했다.",
        "narration": "서버과장이 장애 경과를 정리했다. \"특정 SPID 블로킹 때문에 DB 인스턴스 전체를 내리면 정상 업무까지 다 끊깁니다. 먼저 Head Blocker부터 추적했어야 했습니다.\"",
        "lessons": [
          "DB Blocking 장애에서 인스턴스 재시작은 최후의 수단이며, Recovery 지연과 캐시 초기화로 피해를 키운다",
          "sys.dm_exec_requests로 Head Blocker(최상위 차단 세션)를 특정하는 것이 1차 트리아지의 핵심이다"
        ]
      },
      {
        "id": "nolock_dirty_read_partial",
        "speaker": "db_employee",
        "listener": "dba_lead",
        "terminal": true,
        "result": "partial",
        "summary": "잠금 대기는 줄었지만 NOLOCK으로 인해 롤백된 미커밋 데이터가 화면에 노출되고 집계 건수가 어긋나는 Dirty Read 결함이 발생했다.",
        "narration": "DB사원이 정합성 비교 결과를 보고했다. \"재무·승인 조회에 NOLOCK을 일괄로 걸면 없는 데이터가 보이거나 같은 행이 두 번 읽힙니다. 잠금을 없애려면 인덱스 튜닝이나 RCSI(Read Committed Snapshot Isolation) 검토가 맞습니다.\"",
        "lessons": [
          "WITH (NOLOCK)은 성능 튜닝이 아니라 데이터 정합성(Dirty/Phantom Read)을 포기하는 우회책이다",
          "근본 해결은 실행계획(Index Seek) 개선과 필요 시 RCSI(행 버전 기반 격리) 같은 구조적 접근이다"
        ]
      },
      {
        "id": "kill_only_partial",
        "speaker": "db_employee",
        "listener": "dba_lead",
        "terminal": true,
        "result": "partial",
        "summary": "SPID 74 종료로 일시 복구됐지만, VARCHAR/NVARCHAR Implicit Conversion 코드가 그대로 남아 오후 3시 30분 배치에서 동일한 타임아웃이 재발했다.",
        "narration": "DB사원이 다시 울린 경보를 확인했다. \"세션만 끊으면 증상만 지운 겁니다. 결국 파라미터 타입 일치와 커버링 인덱스까지 고쳐야 끝납니다.\"",
        "lessons": [
          "VARCHAR 컬럼에 NVARCHAR 파라미터가 바인딩되면 데이터 타입 우선순위로 인덱스가 무력화(Implicit Conversion)된다",
          "장애 복구(KILL)와 재발 방지(실행계획·바인딩·인덱스 수정)는 한 세트로 마무리해야 한다"
        ]
      },
      {
        "id": "mssql_resolved",
        "speaker": "db_employee",
        "listener": "dba_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "Head Blocker(SPID 74)를 안전 종료해 5분 만에 대기를 풀고, VARCHAR 타입 일치(IsAnsi=true)와 INCLUDE 커버링 인덱스로 논리 읽기를 84만→18페이지로 줄여 재발을 원천 차단했다.",
        "narration": "DB사원이 실행계획을 공유했다. \"Logical Reads가 84만에서 18로 떨어졌고 15시 30분 배치도 0.1초 만에 끝났습니다. 재시작 없이 깔끔하게 잡았습니다.\"",
        "lessons": [
          "대기 세션 폭증 시 sys.dm_exec_requests로 Head Blocker를 좁히고 SET STATISTICS IO, TIME ON으로 물리 비용을 수치화해야 한다",
          "ORM/Dapper의 VARCHAR/NVARCHAR 타입 불일치(Implicit Conversion)와 Key Lookup 제거(INCLUDE)는 실무 SQL 튜닝의 핵심이다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "Step 3 · Execution Plan & Head Blocker",
    "raci": {
      "A": "DBA팀장",
      "R": "DB사원 · DevOps사원",
      "C": "서버과장"
    }
  },
  {
    "id": "step4_ad_firewall_join",
    "ticketId": "INC-24",
    "ticketType": "INC",
    "priority": "P2",
    "requester": "인프라운영 · 공용 PC 지점",
    "sla": "업무 개시 전 1시간 내 복구",
    "telemetry": [
      "GPUPDATE ERR 1058",
      "TCP 445 BLOCKED",
      "AD 5-STAGE PORTS"
    ],
    "title": "SMB 445 차단 후 AD 도메인 조인·GPO 실패",
    "category": "Step 4 · AD·인증·방화벽",
    "difficulty": "상",
    "featured": true,
    "startTime": "10:45",
    "departments": [
      "네트워크팀",
      "서버팀",
      "보안팀"
    ],
    "affectedServices": [
      "iam",
      "firewall",
      "dns_ipam",
      "server_infra"
    ],
    "estMinutes": 9,
    "coreChallenge": "AD 5단계 포트 체인을 근거로 최소권한 방화벽 정책만 복구하고, 도메인 조인 보안 통제(MachineAccountQuota=0)까지 유지하기",
    "briefing": "전날 야간 랜섬웨어 예방 차원에서 사내 전 구간 SMB(TCP 445)를 차단한 직후, 지점 공용 PC 30대에서 GPO 갱신(Error 1058)과 신규 PC 도메인 조인이 모두 실패하고 있다.",
    "participants": [
      "network_manager",
      "network_employee",
      "server_manager",
      "security_lead"
    ],
    "player": "network_manager",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "network_employee",
        "listener": "network_manager",
        "narration": "네트워크사원이 포트 테스트 결과를 띄웠다. \"과장님, 지점 PC에서 DNS 53, Kerberos 88, LDAP 389, RPC 135는 다 뚫려 있는데 SYSVOL/GPO를 가져오는 TCP 445가 어제 방화벽 정책에 막혀 Error 1058이 납니다. 어제 정책을 통째로 원복할까요?\"",
        "facts": [
          "AD 인증·정책 적용 5단계 포트: DNS 53 → Kerberos 88 → LDAP 389 → RPC 135/동적 포트 → SYSVOL/GPO SMB 445",
          "어제 적용된 방화벽 룰이 Client → Client뿐만 아니라 Client Subnet → DC 구간의 TCP 445까지 차단",
          "지점 PC는 보안 정책상 일반 사용자의 임의 도메인 조인을 막기 위해 MachineAccountQuota=0 설정 유지 중"
        ],
        "choices": [
          {
            "id": "open_445_any",
            "label": "급하니 어제 랜섬웨어 차단 정책을 전면 원복해 전사 내부망 SMB 445(Any-to-Any)를 다시 연다",
            "next": "smb_any_open_partial",
            "minutes": 10,
            "consequence": "GPO는 살아나지만 PC 간 랜섬웨어 횡적이동(Lateral Movement) 차단이 완전히 무력화된다"
          },
          {
            "id": "disable_dc_firewall",
            "label": "원인 추적이 복잡하니 DC 서버와 지점 PC의 Windows 방화벽을 임시로 끈다",
            "next": "firewall_off_partial",
            "minutes": 10,
            "consequence": "네트워크 방화벽 차단이 원인이라 해결도 안 되고 호스트 방화벽 보안 기준만 훼손된다"
          },
          {
            "id": "trace_5stage_scope",
            "label": "Client → Client SMB 445 차단은 유지하고, 인가된 클라이언트 서브넷 → DC IP 대상 TCP 445(SYSVOL)만 최소권한 허용한다",
            "next": "verify_ad_join_hardening",
            "minutes": 15,
            "consequence": "AD 5단계 포트 체인을 정확히 복구하면서 PC 간 횡적이동 방어를 유지한다"
          }
        ],
        "evidence": {
          "title": "AD 5-Stage Connectivity Test (Branch-PC -> DC-01)",
          "lines": [
            {
              "tone": "dim",
              "text": "PS> Test-NetConnection dc01.corp.local -Port 53,88,389,135,445"
            },
            {
              "tone": "ok",
              "text": "UDP/TCP 53 (DNS) PASS | TCP 88 (Kerberos) PASS | TCP 389 (LDAP) PASS | TCP 135 (RPC) PASS"
            },
            {
              "tone": "err",
              "text": "TCP 445 (SMB/SYSVOL) -> BLOCKED by FW-RULE-445-DENY-ALL"
            },
            {
              "tone": "err",
              "text": "gpupdate /force -> Error 1058: \\\\corp.local\\SysVol\\...\\gpt.ini inaccessible"
            }
          ]
        }
      },
      {
        "id": "verify_ad_join_hardening",
        "speaker": "server_manager",
        "listener": "network_manager",
        "narration": "서버과장이 지점 PC 복구를 확인하며 덧붙였다. \"클라이언트→DC 445만 열어주니 gpupdate /force 바로 성공하네요! 그런데 지점 지원팀에서 앞으로 신규 PC 세팅을 빨리 하려고 일반 계정도 10대까지 조인할 수 있게 ms-DS-MachineAccountQuota를 기본값 10으로 풀어달라는데 어떻게 할까요?\"",
        "facts": [
          "클라이언트 서브넷 → DC TCP 445 허용 후 지점 30대 GPO 정상 동기화 완료",
          "PC 간(Client-to-Client) TCP 445 차단 유지 확인",
          "ms-DS-MachineAccountQuota=10 허용 시 비인가 단말의 임의 AD 편입 및 권한 남용 위험 존재"
        ],
        "choices": [
          {
            "id": "leave_quota_10",
            "label": "지점 세팅 편의를 위해 MachineAccountQuota=10 기본값으로 완화해 준다",
            "next": "quota_risk_partial",
            "minutes": 10,
            "consequence": "일반 계정 탈취 시 미인가 PC를 도메인에 임의 편입할 수 있는 취약점이 열린다"
          },
          {
            "id": "keep_quota_0",
            "label": "MachineAccountQuota=0을 유지하고, 특정 OU에 한정된 전용 도메인 조인 위임 계정으로만 세팅하도록 보안팀장과 확정한다",
            "next": "ad_ports_resolved",
            "minutes": 10,
            "consequence": "네트워크 최소권한과 AD 계정·조인 통제를 일관되게 지켜낸다"
          }
        ],
        "evidence": {
          "title": "Firewall Policy Diff & AD Hardening Verification",
          "lines": [
            {
              "tone": "ok",
              "text": "ALLOW  src=Branch_PC_Subnets  dst=DC01,DC02  tcp/445  (SYSVOL/GPO)"
            },
            {
              "tone": "ok",
              "text": "DENY   src=Branch_PC_Subnets  dst=Branch_PC_Subnets  tcp/445  (Anti-Lateral)"
            },
            {
              "tone": "info",
              "text": "AD Attribute: ms-DS-MachineAccountQuota = 0  (Delegated Join OU only)"
            }
          ]
        }
      },
      {
        "id": "smb_any_open_partial",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "partial",
        "summary": "GPO는 복구됐지만 PC 간 SMB 445 차단까지 통째로 원복되면서 랜섬웨어 횡적이동 방어 정책이 무력화됐다.",
        "narration": "보안팀장이 방화벽 변경 이력을 짚었다. \"AD에 필요한 건 클라이언트→DC 방향 445뿐입니다. PC 간 445까지 열어둘 이유는 없었습니다.\"",
        "lessons": [
          "방화벽 장애 복구 시 전체 롤백(Any 허용) 대신 프로토콜·목적지(Client→DC) 단위의 최소권한 예외를 설계해야 한다"
        ]
      },
      {
        "id": "firewall_off_partial",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "partial",
        "summary": "네트워크 방화벽 구간 차단을 호스트 방화벽 해제로 접근해 복구 시간만 낭비하고, ISO 호스트 보안 통제 기준까지 위반했다.",
        "narration": "보안팀장이 점검 리포트를 공유했다. \"어느 구간(L3/L4 네트워크 방화벽 vs OS 방화벽)에서 패킷이 떨어지는지 먼저 확인하지 않고 호스트 방화벽을 끄면 보안 구멍만 늘어납니다.\"",
        "lessons": [
          "AD 통신 장애는 5단계 포트(53/88/389/135+동적/445) 중 정확히 어느 단계·어느 홉에서 드롭되는지 계층별로 확인해야 한다"
        ]
      },
      {
        "id": "quota_risk_partial",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "partial",
        "summary": "네트워크 최소권한은 잘 복구했으나, 일반 계정의 도메인 조인 제한(MachineAccountQuota=0)을 완화해 사후 보안 점검에서 AD 취약 설정 지적을 받았다.",
        "narration": "보안팀장이 AD 보안 점검 결과를 공유했다. \"네트워크 포트는 잘 닫으셨는데, 일반 계정에 도메인 조인 권한을 열어두면 미인가 장비 통제가 깨집니다. 전용 위임 계정으로 돌려야 합니다.\"",
        "lessons": [
          "편의를 위해 ms-DS-MachineAccountQuota 기본값(10)을 열어두면 AD 권한 상승·미인가 단말 편입의 경로가 된다"
        ]
      },
      {
        "id": "ad_ports_resolved",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "AD 5단계 포트 체인 검증을 통해 Client→DC TCP 445만 최소권한 허용하고, PC 간 445 차단과 MachineAccountQuota=0 위임 통제까지 모두 지켜냈다.",
        "narration": "보안팀장이 변경 티켓을 승인했다. \"랜섬웨어 횡적이동 차단, AD SYSVOL 복구, 도메인 조인 통제 세 가지를 하나도 안 놓쳤네요. 아주 교과서적인 대응입니다.\"",
        "lessons": [
          "AD 도메인 조인·GPO는 DNS 53 → Kerberos 88 → LDAP 389 → RPC 135/동적 포트 → SMB 445(SYSVOL) 5단계 흐름으로 진단한다",
          "Client→DC 445 최소권한 허용과 Client→Client 445 차단, MachineAccountQuota=0 위임 통제를 함께 유지해야 한다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "Step 4 · AD 5-Stage Port Chain & Hardening",
    "raci": {
      "A": "네트워크과장",
      "R": "네트워크사원 · 서버과장",
      "C": "보안팀장"
    }
  },
  {
    "id": "step5_idempotent_retry",
    "ticketId": "INC-25",
    "ticketType": "INC",
    "priority": "P2",
    "requester": "IT 자동화 모니터링 · HR 연계",
    "sla": "당일 마감 전 정합성 복구",
    "telemetry": [
      "RETRY 3x DETECTED",
      "PARTIAL FAIL 4/18",
      "IDEMPOTENCY GUARD"
    ],
    "title": "권한 자동화 배치 중복 실행 · 부분 실패",
    "category": "Step 5 · 자동화·상태머신·복원력",
    "difficulty": "상",
    "featured": true,
    "startTime": "15:40",
    "departments": [
      "서버팀",
      "DBA팀",
      "보안팀"
    ],
    "affectedServices": [
      "iam",
      "dbms",
      "server_infra",
      "itsm"
    ],
    "estMinutes": 9,
    "coreChallenge": "네트워크 단절로 권한 부여 배치가 부분 실패·중복 재시도됐을 때, 5단계 상태머신과 멱등성으로 안전하게 격리 복구하기",
    "briefing": "AD 그룹 권한을 자동 부여하는 PowerShell 스케줄러 배치가 네트워크 순간 단절로 18건 중 14건 처리 직후 끊겼다. 스케줄러의 At-least-once 재시도가 3회 돌면서 일부 건이 PROCESSING에 멈춰 있다.",
    "participants": [
      "server_manager",
      "dba_lead",
      "security_lead",
      "server_employee"
    ],
    "player": "server_manager",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "server_employee",
        "listener": "server_manager",
        "narration": "서버사원이 배치 로그와 DB 테이블을 띄웠다. \"과장님, 오늘 승인된 18건 중 14건은 AD 그룹에 이미 들어갔는데, 네트워크가 잠깐 튀면서 나머지 4건이 PROCESSING 상태에 걸려 있습니다. 18건을 전부 PENDING으로 초기화해서 처음부터 다시 돌릴까요, 아니면 수동으로 처리할까요?\"",
        "facts": [
          "DB 3-Table 상태머신: PENDING → APPROVED → PROCESSING → COMPLETED / FAILED_RETRY",
          "이미 AD에 반영된 14건은 DB 상태 업데이트 직전 끊긴 건이 섞여 있어 멱등성 체크 없이 재실행 시 중복 에러·중복 알림 발생",
          "실패한 4건은 LDAP 일시 타임아웃으로 아직 AD 그룹 미반영"
        ],
        "choices": [
          {
            "id": "revert_to_manual",
            "label": "자동화가 꼬이면 위험하니 스케줄러를 끄고 이번 주 신청 건은 전부 메일 수동 처리로 돌린다",
            "next": "manual_revert_partial",
            "minutes": 25,
            "consequence": "월 50건 수동 병목이 부활하고 만료일 회수 누락 위험이 커진다"
          },
          {
            "id": "blind_rerun_all",
            "label": "복잡하게 따지지 말고 18건 상태를 전부 PENDING으로 초기화해 처음부터 일괄 재실행한다",
            "next": "duplicate_alert_partial",
            "minutes": 15,
            "consequence": "멱등성 검증 없는 재실행으로 이미 반영된 14건에서 중복 오류와 완료 메일 오발송이 쏟아진다"
          },
          {
            "id": "inspect_state_machine",
            "label": "AD 실제 멤버십을 사전 조회(멱등성)해 기반영 14건은 COMPLETED 보정 Skip하고, 미반영 4건만 FAILED_RETRY로 격리 재처리한다",
            "next": "verify_expiry_sweep",
            "minutes": 12,
            "consequence": "중복 부여·오발송 없이 정확히 실패한 4건만 안전하게 수렴시킨다"
          }
        ],
        "evidence": {
          "title": "AD Provisioning State Machine & Audit Log",
          "lines": [
            {
              "tone": "dim",
              "text": "SQL> SELECT status, COUNT(*) FROM dbo.AD_Perm_Requests WHERE run_date = CAST(GETDATE() AS DATE) GROUP BY status;"
            },
            {
              "tone": "ok",
              "text": "COMPLETED=11 | PROCESSING=7 (AD confirmed=3, AD missing=4)"
            },
            {
              "tone": "warn",
              "text": "WARN: Network flap at 15:32:10 -> At-least-once retry triggered (attempt=3)"
            }
          ]
        }
      },
      {
        "id": "verify_expiry_sweep",
        "speaker": "security_lead",
        "listener": "server_manager",
        "narration": "보안팀장이 복구 로그를 확인하며 물었다. \"미반영 4건이 중복 메일 없이 깔끔하게 COMPLETED로 끝났네요. 그런데 아까 네트워크가 튈 때 오늘 만료 예정인 임시 권한 회수 배치도 같이 영향을 받았을 수 있는데, 지금 -DryRun으로 대조 점검까지 돌릴까요?\"",
        "facts": [
          "신규 부여 18건 전원 AD·DB 정합성 100% 일치 확인",
          "금일 만료 예정 임시 권한 2건이 야간 회수 큐에 대기 중"
        ],
        "choices": [
          {
            "id": "skip_expiry_check",
            "label": "신규 부여 장애는 끝났으니 만료 회수 배치는 내일 출근해서 확인한다",
            "next": "expiry_gap_partial",
            "minutes": 5,
            "consequence": "만료된 임시 권한 2건이 하루 더 남아 최소권한 회수 SLA를 놓친다"
          },
          {
            "id": "run_expiry_dryrun",
            "label": "만료 회수 배치도 -DryRun으로 변경 대상을 사전 확인한 뒤 실행해 잔여 권한 0건을 검증하고 종결한다",
            "next": "idempotent_resolved",
            "minutes": 10,
            "consequence": "부여·회수 양방향 자동화의 정합성을 완벽하게 검증하고 마무리한다"
          }
        ],
        "evidence": {
          "title": "PowerShell Idempotent Recovery & DryRun Check",
          "lines": [
            {
              "tone": "dim",
              "text": "PS> .\\Sync-ADPermissions.ps1 -Mode RetryFailed -IdempotentCheck"
            },
            {
              "tone": "ok",
              "text": "[SKIP-IDEMPOTENT] 3 requests already in AD -> DB synced to COMPLETED"
            },
            {
              "tone": "ok",
              "text": "[RETRY-OK] 4 FAILED_RETRY requests applied & audited"
            },
            {
              "tone": "info",
              "text": "PS> .\\Revoke-ExpiredPermissions.ps1 -DryRun -> 2 expired accounts queued"
            }
          ]
        }
      },
      {
        "id": "manual_revert_partial",
        "speaker": "dba_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "자동화를 끄고 수동 처리로 되돌렸지만, 처리 지연과 수동 입력 오타·만료 회수 누락이 연달아 발생했다.",
        "narration": "DBA팀장이 회고에서 짚었다. \"장애 한 번 났다고 자동화를 버리면 수동 리스크가 더 커집니다. 부분 실패를 견딜 수 있게 상태머신과 멱등성을 보강하는 게 정답입니다.\"",
        "lessons": [
          "자동화의 성숙도는 정상 경로가 아니라 네트워크 단절·중복 실행 같은 부분 실패를 안전하게 복구할 수 있는가로 결정된다"
        ]
      },
      {
        "id": "duplicate_alert_partial",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "멱등성 검증 없이 18건을 처음부터 재실행하면서 중복 에러 로그와 완료 알림 14건이 오발송됐고, 감사 이력에도 비정상 중복 기록이 남았다.",
        "narration": "보안팀장이 감사 테이블을 짚었다. \"At-least-once 스케줄러에서는 같은 작업이 두 번 실행돼도 결과가 같도록(Idempotency) 사전 상태 확인이 필수입니다.\"",
        "lessons": [
          "재시도(At-least-once) 기반 자동화에는 반드시 대상 시스템 사전 확인(멱등성)과 상태 전이 잠금이 결합돼야 한다"
        ]
      },
      {
        "id": "expiry_gap_partial",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "신규 부여 18건은 깔끔히 복구했으나, 같은 네트워크 단절 영향을 받은 만료 회수 배치를 점검하지 않아 만료 권한 2건의 회수가 하루 지연됐다.",
        "narration": "보안팀장이 일일 권한 대조표를 보여줬다. \"권한 부여만 잘 끝나면 반쪽입니다. 회수(Revoke) 배치까지 -DryRun으로 확인하고 닫아야 권한 수명주기가 완성됩니다.\"",
        "lessons": [
          "권한 자동화는 부여(Provision)와 만료 회수(Revoke)가 한 쌍이며, 장애 후 양쪽 파이프라인을 모두 검증해야 한다"
        ]
      },
      {
        "id": "idempotent_resolved",
        "speaker": "dba_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "5단계 상태머신과 AD 멤버십 사전 확인(멱등성)으로 중복 오류 없이 실패 4건만 격리 복구했고, 만료 회수 배치까지 -DryRun 검증 후 완료했다.",
        "narration": "DBA팀장이 감사 로그를 확인했다. \"중복 알림 0건, 상태 불일치 0건, 만료 잔여 권한 0건입니다. 상태머신과 멱등성 설계가 현장에서 제 역할을 했네요.\"",
        "lessons": [
          "PENDING → APPROVED → PROCESSING → COMPLETED / FAILED_RETRY 상태머신으로 부분 실패 건만 격리 재처리해야 한다",
          "배치 재실행 시 멱등성(Idempotency) 확인과 -DryRun 사전 시뮬레이션이 운영 사고를 막는 핵심 안전장치다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "Step 5 · State Machine & Idempotency",
    "raci": {
      "A": "서버과장",
      "R": "서버사원 · DBA팀장",
      "C": "보안팀장"
    }
  },
  {
    "id": "step6_iac_opa_gate",
    "ticketId": "REQ-26",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "신규 서비스 TF · 개발팀",
    "sla": "18:00 스테이징 오픈 전 배포",
    "telemetry": [
      "CONFTEST FAIL (2)",
      "SSH 0.0.0.0/0 DENY",
      "STORAGE PUBLIC DENY"
    ],
    "title": "긴급 배포 중 OPA 정책 게이트 차단",
    "category": "Step 6 · 클라우드·IaC·Policy Gate",
    "difficulty": "상",
    "featured": true,
    "startTime": "16:10",
    "departments": [
      "인프라/DevOps팀",
      "보안팀",
      "총괄"
    ],
    "affectedServices": [
      "cloud_saas",
      "firewall",
      "cert_crypto",
      "sec_monitoring"
    ],
    "estMinutes": 9,
    "coreChallenge": "일정 압박 속에서도 Terraform + OPA(Policy-as-Code) 보안 게이트 우회와 포털 수동 클릭(Drift)을 막고 코드로 안전하게 수정 배포하기",
    "briefing": "18시 임원 시연을 앞둔 신규 Azure 스테이징 인프라 PR이 GitHub Actions의 OPA(conftest) 정책 게이트에서 차단됐다. TF에서는 '시간이 없으니 이번 한 번만 게이트를 꺼달라'고 요청했다.",
    "participants": [
      "infra_devops_manager",
      "devops_employee",
      "security_lead",
      "ciso"
    ],
    "player": "infra_devops_manager",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "devops_employee",
        "listener": "infra_devops_manager",
        "narration": "DevOps사원이 GitHub Actions 로그를 띄웠다. \"과장님, Terraform Plan을 OPA로 검사했는데 두 개 규칙에 걸려 머지가 막혔습니다. NSG에 SSH 22번이 0.0.0.0/0으로 열려 있고, Storage 계정에 Public Blob 허용과 TLS 1.0이 들어가 있네요. TF PM이 급하다고 게이트를 잠시 풀거나 Azure 포털에서 손으로 먼저 띄워달랍니다.\"",
        "facts": [
          "OPA Rego 5대 가드레일 중 2건 위반: DENY SSH 0.0.0.0/0, DENY Public Blob & TLS < 1.2",
          "시연 마감까지 남은 시간: 1시간 50분 (코드 수정 + CI 재검증에 약 15분 소요)",
          "원격 tfstate 잠금(State Lock)이 적용되어 있어 포털 수동 변경 시 즉시 IaC Drift 발생"
        ],
        "choices": [
          {
            "id": "bypass_ci_gate",
            "label": "임원 시연 일정이 급하니 브랜치 보호 규칙을 잠시 풀고 OPA 실패 상태로 머지·적용한다",
            "next": "policy_bypass_partial",
            "minutes": 10,
            "consequence": "인터넷에 SSH 22와 공개 Storage가 배포되어 10분 만에 외부 침입 스캔 경보가 울린다"
          },
          {
            "id": "manual_portal_click",
            "label": "CI는 건너뛰고 Azure Portal에서 수동 클릭으로 리소스를 먼저 만들어 시연만 넘긴다",
            "next": "tfstate_drift_partial",
            "minutes": 20,
            "consequence": "Terraform tfstate와 실인프라 간 Drift가 발생해 다음 배포 시 리소스 충돌·삭제 사고로 이어진다"
          },
          {
            "id": "fix_terraform_pr",
            "label": "게이트 우회를 거절하고, NSG 소스를 사내 Bastion CIDR로 제한·Storage Public 차단 및 TLS 1.2를 PR에 수정 반영해 CI를 통과시킨다",
            "next": "verify_tfstate_and_plan",
            "minutes": 15,
            "consequence": "15분 만에 보안 기준과 IaC 정합성을 모두 만족시키며 시연 일정도 지킨다"
          }
        ],
        "evidence": {
          "title": "GitHub Actions — Terraform Plan + OPA Conftest Gate",
          "lines": [
            {
              "tone": "dim",
              "text": "$ conftest test tfplan.json -p policy/azure_guardrails.rego"
            },
            {
              "tone": "err",
              "text": "FAIL - azurerm_network_security_rule.ssh: source_address_prefix '*' on port 22"
            },
            {
              "tone": "err",
              "text": "FAIL - azurerm_storage_account.app: allow_nested_items_to_be_public=true, min_tls_version=TLS1_0"
            },
            {
              "tone": "warn",
              "text": "5 tests, 3 passed, 0 warnings, 2 failures -> MERGE BLOCKED"
            }
          ]
        }
      },
      {
        "id": "verify_tfstate_and_plan",
        "speaker": "devops_employee",
        "listener": "infra_devops_manager",
        "narration": "DevOps사원이 초록불이 들어온 CI 화면을 보여줬다. \"15분 만에 PR 수정해서 conftest 5/5 전부 PASS 됐습니다! 그런데 TF에서 '기왕 통과했으니 스테이징 말고 운영(Prod) 구독에도 지금 한 번에 같이 apply 해 달라'고 합니다.\"",
        "facts": [
          "Terraform Validate + OPA Conftest 5/5 PASS (Key Vault RBAC · TLS 1.2 · Private Storage · Scoped NSG)",
          "현재 승인된 변경 티켓(REQ-26)은 스테이징(Staging) 환경 한정 — 운영(Prod) 변경 승인(CAB/보안 검토) 없음"
        ],
        "choices": [
          {
            "id": "apply_without_review",
            "label": "코드도 똑같고 CI도 통과했으니 운영(Prod) 구독까지 지금 같이 적용한다",
            "next": "env_boundary_partial",
            "minutes": 10,
            "consequence": "승인 범위(스테이징)를 넘은 무단 운영 반영으로 변경 관리(Change Control) 감사 지적을 받는다"
          },
          {
            "id": "staging_apply_and_log",
            "label": "승인된 스테이징 환경만 적용해 시연을 지원하고, 운영 반영은 별도 PR·승인 절차를 밟도록 안내한다",
            "next": "iac_gate_resolved",
            "minutes": 10,
            "consequence": "Policy-as-Code와 환경 분리(Staging/Prod) 원칙을 모두 지키며 18시 시연도 제때 맞춘다"
          }
        ],
        "evidence": {
          "title": "CI Re-Run Result (PR #142 — Staging Workspace)",
          "lines": [
            {
              "tone": "dim",
              "text": "$ terraform plan -var-file=staging.tfvars -out=tfplan && conftest test tfplan.json"
            },
            {
              "tone": "ok",
              "text": "5 tests, 5 passed, 0 warnings, 0 failures  [OPA GATE PASS]"
            },
            {
              "tone": "info",
              "text": "Target Workspace: azure-staging-kr  |  State Lock: acquired & healthy"
            }
          ]
        }
      },
      {
        "id": "policy_bypass_partial",
        "speaker": "security_lead",
        "listener": "infra_devops_manager",
        "terminal": true,
        "result": "partial",
        "summary": "OPA 정책 게이트를 우회 배포한 지 10분 만에 인터넷 노출 SSH 22번으로 무차별 대입 시도가 탐지되어 긴급 격리 조치를 수행했다.",
        "narration": "보안팀장이 관제 경보를 공유했다. \"자동화된 보안 게이트를 '급하다'는 이유로 끄기 시작하면 Policy-as-Code가 존재할 이유가 사라집니다. 수정하는 데 15분이면 충분했습니다.\"",
        "lessons": [
          "CI의 OPA 정책 게이트는 배포를 방해하는 절차가 아니라, 공개 스토리지·SSH 개방 같은 치명적 설정 실수를 배포 전에 막는 안전벨트다"
        ]
      },
      {
        "id": "tfstate_drift_partial",
        "speaker": "devops_employee",
        "listener": "infra_devops_manager",
        "terminal": true,
        "result": "partial",
        "summary": "Azure Portal 수동 생성으로 시연은 넘겼지만 tfstate에 기록되지 않은 리소스가 Drift를 일으켜 다음 배포 때 설정 덮어쓰기 장애가 발생했다.",
        "narration": "DevOps사원이 terraform plan 충돌 로그를 보여줬다. \"포털에서 손으로 만든 리소스는 코드와 어긋나서 결국 나중에 import하거나 지우고 다시 짜야 합니다.\"",
        "lessons": [
          "IaC로 관리되는 환경에서 포털 수동 변경(ClickOps)은 tfstate Drift와 예측 불가능한 배포 장애의 직접 원인이다"
        ]
      },
      {
        "id": "env_boundary_partial",
        "speaker": "ciso",
        "listener": "infra_devops_manager",
        "terminal": true,
        "result": "partial",
        "summary": "OPA 정책 검증은 지켰으나, 스테이징 승인 티켓으로 운영(Prod) 환경까지 동시 반영해 변경 관리 경계 위반으로 지적됐다.",
        "narration": "CISO가 변경 감사 이력을 짚었다. \"보안 정책을 통과한 코드라도 스테이징과 운영의 변경 승인 경계는 반드시 분리되어야 합니다.\"",
        "lessons": [
          "CI 통과가 곧 운영 반영 승인을 의미하지 않으며, 환경별(Dev/Staging/Prod) Workspace와 승인 게이트를 분리해야 한다"
        ]
      },
      {
        "id": "iac_gate_resolved",
        "speaker": "security_lead",
        "listener": "infra_devops_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "게이트 우회와 수동 클릭을 막고 15분 만에 Terraform 코드를 수정해 OPA 5/5를 통과시켰으며, 승인된 스테이징 환경에만 깔끔하게 배포해 18시 시연까지 맞췄다.",
        "narration": "보안팀장이 PR 기록을 확인했다. \"속도 때문에 원칙을 꺾지 않고 코드로 15분 만에 해결해서 시연도 맞추고 보안 기준도 지켰네요. 완벽합니다.\"",
        "lessons": [
          "긴급 일정일수록 게이트 우회나 수동 ClickOps보다 코드 수정 + OPA 자동 검증 통과가 결과적으로 더 빠르고 안전하다",
          "Terraform 원격 상태 잠금(tfstate lock), OPA 정책 게이트, 환경별 승인 분리가 클라우드 거버넌스의 3축이다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "Step 6 · Terraform + OPA Conftest Gate",
    "raci": {
      "A": "인프라/DevOps과장",
      "R": "DevOps사원",
      "C": "보안팀장 · CISO"
    }
  },
  {
    "id": "step7_siem_migration_canary",
    "ticketId": "OPS-27",
    "ticketType": "OPS",
    "priority": "P1",
    "requester": "보안관제센터 · 인프라보안팀",
    "sla": "로그 유실 0건 · 전환 일정 준수",
    "telemetry": [
      "90 HOSTS MIGRATION",
      "COLLECTOR QUEUE 78%",
      "DUAL-PORT CANARY"
    ],
    "title": "90대 서버 SIEM 에이전트 전환 중 수집 지연",
    "category": "Step 7 · SIEM·관측성·무중단 전환",
    "difficulty": "상",
    "featured": true,
    "startTime": "14:20",
    "departments": [
      "보안팀",
      "서버팀",
      "네트워크팀",
      "총괄"
    ],
    "affectedServices": [
      "siem",
      "sec_monitoring",
      "server_infra",
      "firewall"
    ],
    "estMinutes": 10,
    "coreChallenge": "90여 대 운영 서버의 SIEM 에이전트 전환 중 포트 충돌과 큐 포화가 감지됐을 때, 카나리 검증과 단계별 전환으로 로그 유실 0건 달성하기",
    "briefing": "90여 대 Windows·Linux 서버를 신규 SIEM으로 전환하는 1차 배치(10대) 직후, 수집기 큐가 78%까지 치솟고 일부 서버에서 기존·신규 에이전트 간 Syslog 포트 충돌이 발생했다. 남은 80대를 오늘 밤 일괄 배포할지 멈출지 판단해야 한다.",
    "participants": [
      "security_lead",
      "security_employee",
      "server_manager",
      "network_manager",
      "ciso"
    ],
    "player": "security_lead",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "보안사원이 SIEM 수집기 모니터링을 띄웠다. \"팀장님, 1차 10대만 올렸는데 수집기 큐가 78%까지 차고 Linux 3대에서 기존 에이전트와 신규 에이전트가 같은 포트(514)를 잡으려다 에러가 났습니다. 벤더 쪽은 기존 에이전트를 먼저 다 지우고 오늘 밤 남은 80대를 한꺼번에 올리자고 합니다.\"",
        "facts": [
          "전환 대상: Windows·Linux 서버 총 90여 대 (1차 10대 배포 완료, 잔여 80대)",
          "문제 1: 신·구 에이전트 동일 포트 충돌로 일부 호스트 전송 실패",
          "문제 2: 신규 에이전트 초기 과거 로그 일괄 전송(Backfill)으로 수집기 큐 78% 급등",
          "규제 요구사항: 전환 기간 중에도 감사·보안 이벤트 수집 공백(유실) 0건 필수"
        ],
        "choices": [
          {
            "id": "push_all_80_now",
            "label": "일정이 빠듯하니 기존 에이전트를 먼저 삭제하고 오늘 밤 남은 80대에 신규 에이전트를 일괄 배포한다",
            "next": "mass_push_loss_partial",
            "minutes": 20,
            "consequence": "수집기 큐가 100% 포화되고 기존 백업 경로마저 없어져 40여 대에서 3시간 분량 로그가 유실된다"
          },
          {
            "id": "halt_and_rollback_all",
            "label": "위험하니 전환 프로젝트 전체를 무기한 중단하고 1차 10대도 기존 SIEM으로 전면 원복한다",
            "next": "indefinite_halt_partial",
            "minutes": 25,
            "consequence": "당장 유실은 막지만 근본 원인 분석 없이 기존 SIEM 라이선스 만료 기한 리스크가 커진다"
          },
          {
            "id": "dual_port_canary",
            "label": "80대 일괄 배포를 보류하고, 신·구 에이전트를 별도 포트(Dual-Port)로 병행 구성한 뒤 점프 서버 3대 카나리에서 24시간 유실 0건을 검증한다",
            "next": "verify_canary_metrics",
            "minutes": 18,
            "consequence": "기존 수집을 끊지 않고 포트 분리와 Backfill 제한 효과를 안전하게 증명한다"
          }
        ],
        "evidence": {
          "title": "SIEM Collector Queue & Agent Error Log",
          "lines": [
            {
              "tone": "dim",
              "text": "$ siem-ctl metrics --collector prod-01"
            },
            {
              "tone": "warn",
              "text": "ingest_queue_usage = 78.4%  (backfill_burst=true, hosts_connected=10/90)"
            },
            {
              "tone": "err",
              "text": "host=lnx-app-03: bind udp/514 failed (address already in use by legacy-agent)"
            },
            {
              "tone": "info",
              "text": "Recommendation: Separate collector port (e.g. 5514/TLS) + cap backfill rate"
            }
          ]
        }
      },
      {
        "id": "verify_canary_metrics",
        "speaker": "server_manager",
        "listener": "security_lead",
        "narration": "서버과장이 24시간 카나리 대조 리포트를 가져왔다. \"점프 서버 3대에 포트 분리(TLS 5514)와 Backfill 속도 제한을 걸었더니 신·구 SIEM 이벤트 건수가 100.00% 일치하고 큐도 12%로 안정화됐습니다. 이제 남은 80대를 한 번에 올릴까요, 15대씩 그룹으로 나눠서 갈까요?\"",
        "facts": [
          "점프 서버 3대 카나리 24시간 대조: 신·구 SIEM 이벤트 건수 오차 0.00%",
          "수집기 큐 사용률: 78% → 12% 안정화, 일일 예상 저장 용량 산정 완료"
        ],
        "choices": [
          {
            "id": "resume_single_wave",
            "label": "카나리 검증이 완벽하니 남은 80대를 오늘 밤 한 번에 전부 배포한다",
            "next": "burst_queue_partial",
            "minutes": 15,
            "consequence": "80대 동시 연결·초기 동기화가 한꺼번에 몰리며 수집기 지연 경보가 재발한다"
          },
          {
            "id": "staged_waves_and_ciso_report",
            "label": "카나리 검증 데이터와 15대 단위 순차 전환(Wave) + 신·구 대조 완료 후 구 에이전트 제거 계획을 CISO에게 보고하고 진행한다",
            "next": "siem_migration_resolved",
            "minutes": 12,
            "consequence": "90대 전체가 유실 0건·수집 지연 0건으로 안전하게 전환 완료된다"
          }
        ],
        "evidence": {
          "title": "24h Dual-Port Canary Reconciliation Report",
          "lines": [
            {
              "tone": "dim",
              "text": "$ python verify_siem_parity.py --hosts jump-01,jump-02,jump-03 --window 24h"
            },
            {
              "tone": "ok",
              "text": "legacy_events = 412,890  |  new_siem_events = 412,890  |  loss = 0 (0.00%)"
            },
            {
              "tone": "ok",
              "text": "collector_queue = 12.1%  |  est_90hosts_daily_vol = 18.4 GB/day (within quota)"
            }
          ]
        }
      },
      {
        "id": "mass_push_loss_partial",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "기존 에이전트를 먼저 제거하고 80대를 일괄 배포하면서 수집기 큐가 포화됐고, 40여 대 서버에서 3시간 분량 보안 로그가 영구 유실됐다.",
        "narration": "CISO가 장애 경과를 보고받으며 짚었다. \"보안 인프라 전환에서 가장 금기시되는 게 '검증 전 구 시스템 선제거'입니다. 로그가 비는 3시간 동안 사고가 났다면 아무도 몰랐을 겁니다.\"",
        "lessons": [
          "SIEM·관제 전환 시 기존 수집 경로를 유지한 채 병행(Dual-Run) 검증을 마친 뒤에만 구 에이전트를 제거해야 한다",
          "10대에서 드러난 큐 포화 신호를 무시하고 80대로 확대하면 장애가 선형이 아니라 지수적으로 커진다"
        ]
      },
      {
        "id": "indefinite_halt_partial",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "로그 유실은 막았으나 포트 분리와 카나리 검증을 시도하지 않고 전면 중단하면서 기존 SIEM 계약 만료 일정에 쫓기는 리스크가 커졌다.",
        "narration": "CISO가 일정표를 보며 말했다. \"멈추는 판단 자체는 신중했지만, 대안 없이 전면 보류하면 일정 리스크만 쌓입니다. 소규모 카나리로 원인을 풀고 단계 전환 계획을 세워야 합니다.\"",
        "lessons": [
          "전면 강행과 전면 중단 사이에는 '범위 축소(카나리 3대) → 원인 제거 → 단계 전환(Wave)'이라는 엔지니어링 해법이 있다"
        ]
      },
      {
        "id": "burst_queue_partial",
        "speaker": "network_manager",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "카나리 검증은 정확했으나 80대를 한 Wave에 동시 배포하면서 초기 핸드셰이크와 트래픽 스파이크로 수집 지연 경보가 재발했다.",
        "narration": "네트워크과장이 트래픽 그래프를 보여줬다. \"3대 카나리와 80대 동시 연결은 부하 특성이 다릅니다. 15대씩 Wave로 끊어 올렸으면 지연 없이 끝났을 겁니다.\"",
        "lessons": [
          "카나리 통과 이후에도 대규모 대상(90대)은 그룹별 Wave 배포와 지표 확인을 거쳐야 수집기·네트워크 스파이크를 피할 수 있다"
        ]
      },
      {
        "id": "siem_migration_resolved",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "신·구 에이전트 포트 분리(Dual-Port)와 점프 서버 3대 24시간 카나리 대조, 15대 단위 순차 Wave 전환으로 90여 대 전체를 로그 유실 0건으로 전환 완료했다.",
        "narration": "CISO가 최종 전환 보고서를 승인했다. \"전환 전 구 에이전트를 떼지 않고 카나리 정합성 숫자로 증명한 뒤 Wave로 마무리한 점이 훌륭합니다. 일일 용량 리포트 기준도 계속 유지합시다.\"",
        "lessons": [
          "대규모 SIEM 전환은 Dual-Port 병행 → 소수 카나리 정합성 100% 대조 → Wave 순차 확산 → 구 에이전트 제거 순서가 정석이다",
          "용량·큐 사용률·오차율 같은 관측 지표(Telemetry)가 있어야 경영진 보고와 무중단 전환 결정을 뒷받침할 수 있다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "Step 7 · Dual-Port SIEM Canary Migration",
    "raci": {
      "A": "CISO",
      "R": "보안팀장 · 서버과장",
      "C": "네트워크과장"
    }
  },
  {
    "id": "step8_rag_stale_pii",
    "ticketId": "SEC-28",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "내부감사 · 사내 AI 운영",
    "sla": "P1 30분 내 노출 차단",
    "telemetry": [
      "STALE VECTOR INDEX",
      "ACL TRIMMING MISS",
      "PII RISKFLAG HIGH"
    ],
    "title": "사내 AI 챗봇 삭제 규정 노출 & PII 감지",
    "category": "Step 8 · AI 거버넌스·RAG·PII",
    "difficulty": "상",
    "featured": true,
    "startTime": "16:45",
    "departments": [
      "보안팀",
      "인프라/DevOps팀",
      "총괄"
    ],
    "affectedServices": [
      "dlp",
      "cloud_saas",
      "iam",
      "sec_monitoring"
    ],
    "estMinutes": 10,
    "coreChallenge": "사내 Enterprise RAG 챗봇에서 Stale Index·권한 미필터·PII 입력이 동시에 포착됐을 때, 프롬프트 땜질이 아닌 구조적 가드레일과 HITL 경계로 해결하기",
    "briefing": "일반 직원이 사내 매뉴얼 AI 챗봇에 질문했을 때 어제 SharePoint에서 삭제된 옛 규정이 답변으로 나오고, 열람 권한이 없는 폴더 청크까지 인용됐다. 동시에 직원 프롬프트에서 고객 주민번호 패턴(PII)이 포함된 로그가 탐지됐다.",
    "participants": [
      "security_lead",
      "infra_devops_manager",
      "devops_employee",
      "ciso"
    ],
    "player": "security_lead",
    "isAssumption": true,
    "stages": [
      {
        "id": "start",
        "speaker": "infra_devops_manager",
        "listener": "security_lead",
        "narration": "인프라/DevOps과장이 RAG 검색 트레이스를 띄웠다. \"팀장님, 세 가지가 한꺼번에 걸렸습니다. ① SharePoint 원본은 어제 삭제됐는데 벡터 DB에 파생 색인이 남아(Stale Index) 인용됐고, ② 검색 단계에 사용자 그룹 ACL 필터가 빠져 있었으며, ③ 사용자 입력에 고객 주민번호가 그대로 LLM으로 넘어가려 했습니다.\"",
        "facts": [
          "원본 저장소(SharePoint) 삭제 이벤트가 벡터 DB에 반영되지 않아 Stale Index 노출 발생",
          "RAG 검색 쿼리가 호출자의 Entra ID/AD 그룹 ACL을 검사하지 않고 전체 청크를 조회함",
          "사용자 입력에 개인정보(주민번호·계좌번호)가 포함된 채 외부 LLM 엔드포인트로 전송될 위험 존재"
        ],
        "choices": [
          {
            "id": "prompt_only_fix",
            "label": "시스템 프롬프트에 '삭제된 문서나 비공개 정보, 개인정보는 답하지 마라'는 지침만 한 줄 추가하고 계속 운영한다",
            "next": "prompt_only_partial",
            "minutes": 10,
            "consequence": "프롬프트 지시는 우회(Prompt Injection)가 가능하며 벡터 DB·전송 구간의 구조적 노출은 그대로 남는다"
          },
          {
            "id": "shutdown_forever",
            "label": "AI는 통제가 불가능하므로 사내 챗봇과 AI 업무 자동화 프로젝트를 전면 영구 폐쇄한다",
            "next": "total_shutdown_partial",
            "minutes": 15,
            "consequence": "즉시 차단은 되지만 가드레일 설계 없이 조직의 AI 업무 혁신까지 포기하게 된다"
          },
          {
            "id": "enforce_rag_guardrail",
            "label": "챗봇을 즉시 일시 격리하고, ① 증분 삭제 재색인 + ② 검색 단계 ACL Security Trimming + ③ Azure AI Language(PII) 사전 마스킹을 코드로 강제한다",
            "next": "verify_hitl_boundary",
            "minutes": 20,
            "consequence": "프롬프트가 아닌 데이터·검색·게이트웨이 레이어에서 노출과 유출을 원천 차단한다"
          }
        ],
        "evidence": {
          "title": "Enterprise RAG Trace & PII Detector Log",
          "lines": [
            {
              "tone": "err",
              "text": "[STALE] chunk_id=vec_8821  source_status=DELETED_YESTERDAY  still_in_vector_db=true"
            },
            {
              "tone": "err",
              "text": "[ACL-MISS] caller=group:staff  retrieved_doc_acl=group:exec_only  (no security trimming)"
            },
            {
              "tone": "warn",
              "text": "[PII-HIGH] prompt matched KRN_RRN / BANK_ACCT pattern before LLM outbound call"
            }
          ]
        }
      },
      {
        "id": "verify_hitl_boundary",
        "speaker": "devops_employee",
        "listener": "security_lead",
        "narration": "DevOps사원이 재검증 결과를 보고했다. \"삭제 청크 동기화, 사용자 ACL 필터링, PII 사전 마스킹과 RiskFlag 기록까지 전부 테스트 통과했습니다! 그런데 현업에서 '이제 안전해졌으니 AI가 ERP 변경 요청을 읽고 바로 운영 승인·권한 부여까지 자동 실행하게 열어달라'고 합니다.\"",
        "facts": [
          "Stale Index 삭제 동기화 완료, 비인가 사용자 테스트 시 ACL 필터 결과 0건 확인",
          "PII 입력 시 LLM 호출 전 자동 마스킹 + RiskFlag=HIGH 감사 기록 정상 동작",
          "LLM은 확률적 추론 모델이므로 환각·오분류 시 운영 상태 직접 변경 위험 상존"
        ],
        "choices": [
          {
            "id": "allow_auto_write",
            "label": "가드레일 3종이 다 붙었으니 AI가 ERP 승인과 운영 데이터 변경까지 자동 실행하도록 허용한다",
            "next": "no_hitl_partial",
            "minutes": 10,
            "consequence": "확률적 모델의 오분류나 프롬프트 인젝션 한 번으로 승인 없는 운영 데이터 변경 사고가 발생한다"
          },
          {
            "id": "enforce_fail_closed_hitl",
            "label": "AI는 검색·요약·분류(Read-Only)까지만 담당하고, 실제 승인·상태 변경은 Fail-Closed + Human-in-the-Loop(사람 승인) 경계로 고정한다",
            "next": "rag_guardrail_resolved",
            "minutes": 10,
            "consequence": "AI 자동화 효율과 엔터프라이즈 책임·감사 경계를 명확히 양립시킨다"
          }
        ],
        "evidence": {
          "title": "RAG Security Regression & Guardrail Policy Check",
          "lines": [
            {
              "tone": "ok",
              "text": "TEST-1 Stale Index Sync: deleted_chunks_searchable = 0  [PASS]"
            },
            {
              "tone": "ok",
              "text": "TEST-2 ACL Security Trimming: unauthorized_hits = 0     [PASS]"
            },
            {
              "tone": "ok",
              "text": "TEST-3 PII Pre-Filter: RRN masked before LLM + RiskFlag=HIGH logged [PASS]"
            },
            {
              "tone": "info",
              "text": "Policy Boundary: Read/Draft=AI | Write/Approve=Human-in-the-Loop (Fail-Closed)"
            }
          ]
        }
      },
      {
        "id": "prompt_only_partial",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "시스템 프롬프트 문구만 보강하고 운영을 계속하다가, 우회 질문(Prompt Injection) 테스트에서 비공개 규정과 개인정보가 다시 노출되어 서비스가 긴급 중단됐다.",
        "narration": "CISO가 감사 보고서를 짚었다. \"LLM 프롬프트는 보안 통제 수단이 아닙니다. 접근제어(ACL)와 PII 차단은 모델 바깥의 코드·데이터 계층에서 강제해야 합니다.\"",
        "lessons": [
          "시스템 프롬프트 지침은 결정론적 보안 통제가 아니므로, ACL·PII 필터링은 반드시 검색·게이트웨이 코드 계층에서 강제해야 한다",
          "벡터 DB는 원본 저장소의 파생 색인이므로 원본 삭제·권한 변경을 추적하지 않으면 Stale Index 사고가 반드시 발생한다"
        ]
      },
      {
        "id": "total_shutdown_partial",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "즉시 노출은 막았으나 구조적 가드레일을 설계하지 않고 서비스를 영구 폐쇄하면서, 직원들이 통제되지 않은 외부 개인 AI(Shadow AI)로 우회하는 부작용이 커졌다.",
        "narration": "CISO가 보안 관제 리포트를 보며 말했다. \"사내 AI를 아예 막아버리면 직원들이 결국 외부 무료 AI에 문서를 붙여넣습니다. 안전하게 쓸 수 있는 가드레일을 만드는 게 보안팀의 역할입니다.\"",
        "lessons": [
          "무조건적인 차단은 Shadow AI를 키운다 — ACL Security Trimming·PII 마스킹·HITL 경계로 안전하게 통제된 사용 경로를 제공해야 한다"
        ]
      },
      {
        "id": "no_hitl_partial",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "RAG 보안 3종은 잘 보완했으나, AI에 운영 승인·쓰기 권한까지 열어두면서 오분류된 변경 요청 1건이 사람 검토 없이 반영되는 사고가 발생했다.",
        "narration": "CISO가 감사 로그를 짚었다. \"읽기·초안 작성은 AI가 잘하지만, 승인·권한 변경처럼 되돌리기 어려운 쓰기 작업은 반드시 사람(HITL)이 최종 승인하는 Fail-Closed 경계를 둬야 합니다.\"",
        "lessons": [
          "Enterprise AI 설계에서는 Read/Draft(AI)와 Write/Approve(Human-in-the-Loop) 경계를 코드와 권한 모델로 강제해야 한다"
        ]
      },
      {
        "id": "rag_guardrail_resolved",
        "speaker": "ciso",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "삭제 문서 증분 동기화(Stale Index 제거), 검색 단계 ACL Security Trimming, Azure AI Language(PII) 사전 마스킹을 코드로 강제하고, 쓰기/승인은 Fail-Closed + HITL 경계로 고정해 서비스를 안전하게 재개했다.",
        "narration": "CISO가 재가동을 승인했다. \"프롬프트에 기대지 않고 색인·ACL·PII·HITL 네 계층을 코드로 막았네요. 이 기준을 우리 사내 AI 거버넌스 표준으로 명문화합시다.\"",
        "lessons": [
          "Enterprise RAG 보안의 3대 축은 ① 원본-벡터 동기화(Stale Index 방지), ② 검색 시점 ACL Security Trimming, ③ LLM 호출 전 PII 탐지·마스킹이다",
          "AI 에이전트는 Read-Only 초안·분류까지 맡기고, 운영 상태 변경과 예외 승인은 Fail-Closed + Human-in-the-Loop로 분리해야 한다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "Step 8 · Enterprise RAG ACL & HITL Guardrail",
    "raci": {
      "A": "CISO",
      "R": "보안팀장 · 인프라/DevOps과장",
      "C": "DevOps사원"
    }
  },
  {
    "id": "onboarding",
    "ticketId": "REQ-06",
    "ticketType": "REQ",
    "priority": "P3",
    "requester": "HR팀 · 개발2팀",
    "sla": "입사 D-3",
    "telemetry": [
      "NEW HIRE IAM",
      "PROD DB SCOPE CHECK",
      "D-3 PENDING"
    ],
    "title": "신규 입사자 계정 발급",
    "category": "계정 및 IAM",
    "difficulty": "하",
    "featured": false,
    "startTime": "09:30",
    "departments": [
      "보안팀",
      "네트워크팀",
      "DBA팀"
    ],
    "affectedServices": [
      "iam",
      "vpn",
      "dbms"
    ],
    "estMinutes": 6,
    "coreChallenge": "여러 팀의 권한 배정을 입사일 전에 맞추면서도 과잉 권한을 주지 않기",
    "briefing": "다음 주 월요일 입사하는 신규 개발자의 계정 발급 요청이 들어왔다. HR은 '부서 배정은 개발2팀, 접근은 기존 팀원과 동일하게' 라고만 적어놨다.",
    "participants": [
      "security_lead",
      "network_manager",
      "dba_lead"
    ],
    "player": "security_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_lead",
        "listener": "network_manager",
        "narration": "보안팀장이 AD 계정을 임시 비밀번호로 생성했다. \"네트워크팀, DBA팀 — 이 사람 권한을 '기존 팀원과 동일'하게 맞춰야 하는데, 그 팀원이 몇 명 있고 권한이 제각각이라 기준이 애매합니다.\"",
        "facts": [
          "개발2팀 기존 팀원 4명, 권한 범위가 서로 다름 (일부는 프로덕션 DB 읽기 권한 보유)",
          "HR 요청서에는 구체적 시스템/권한 목록 없음",
          "입사일까지 3영업일 남음"
        ],
        "choices": [
          {
            "id": "match_senior",
            "label": "가장 권한이 넓은 팀원 기준으로 맞춘다 — \"일 시작하고 또 요청받는 게 더 번거롭다\"",
            "next": "over_provisioned",
            "consequence": "입사 첫날부터 업무는 막힘없지만, 신입에게 프로덕션 DB 읽기 권한까지 자동으로 들어간다",
            "minutes": 10
          },
          {
            "id": "minimal_then_expand",
            "label": "최소 권한(개발 환경)만 먼저 배정하고, DBA팀장에 추가 권한 필요 여부를 확인한다",
            "next": "minimal_granted",
            "consequence": "입사 첫날 권한이 좁을 수 있지만 최소 권한 원칙은 지킨다",
            "minutes": 15
          }
        ]
      },
      {
        "id": "over_provisioned",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "신규 입사자가 첫날부터 업무에 바로 투입됐지만, DBA팀장이 분기 접근권한 감사에서 \"입사 당일부터 프로덕션 DB 읽기 권한이 왜 필요했는지\"를 소명해야 하는 상황이 생겼다.",
        "narration": "DBA팀장이 분기 감사 중 이 계정을 짚었다. \"입사 당일 발급된 권한인데 프로덕션 DB 접근이 포함돼 있네요. 업무상 필요성이 바로 확인이 안 되는데요.\"",
        "lessons": [
          "'기존 팀원과 동일'은 기준이 아니라 확인해야 할 질문이다 — 팀원마다 권한이 다르면 그 차이의 이유부터 봐야 한다",
          "편의를 위해 넓은 권한으로 맞추면, 그 책임은 감사 시점에 다시 돌아온다"
        ]
      },
      {
        "id": "minimal_granted",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "최소 권한으로 시작하고, 실제 업무에서 프로덕션 DB 조회가 필요해지는 시점에 정식 요청을 받아 추가하는 흐름으로 정리됐다.",
        "narration": "DBA팀장이 답했다. \"지금 당장은 개발 환경만 있으면 충분합니다. 필요해지면 그때 정식 요청 넣으라고 하세요.\"",
        "lessons": [
          "입사 시점에 모든 권한을 한꺼번에 주지 않는 것이 최소 권한 원칙의 기본이다",
          "'필요해지면 요청'이 번거로워 보여도, 권한 부여 이력이 남아 감사에 유리하다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F01 · 신규 입사자 발급",
    "raci": {
      "A": "보안팀장",
      "R": "네트워크과장",
      "C": "DBA팀장"
    }
  },
  {
    "id": "dept_transfer",
    "ticketId": "REQ-07",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "HR팀 부서이동",
    "sla": "당일 회수",
    "telemetry": [
      "ROLE CHANGE DBA→SEC",
      "DB WRITE RETAINED",
      "REVOKE PENDING"
    ],
    "title": "부서 이동 권한 재조정",
    "category": "계정 및 IAM",
    "difficulty": "하",
    "featured": false,
    "startTime": "10:00",
    "departments": [
      "보안팀",
      "DBA팀",
      "네트워크팀"
    ],
    "affectedServices": [
      "iam",
      "dbms",
      "vpn"
    ],
    "estMinutes": 7,
    "coreChallenge": "이전 부서 권한을 확실히 제거하지 않으면 생기는 '권한 누적' 문제를 놓치지 않기",
    "briefing": "직원 한 명이 DBA팀에서 보안팀으로 부서를 이동했다. HR 알림에는 새 부서만 적혀 있고, 이전 부서 권한 제거는 각 팀 담당자가 알아서 확인해야 한다.",
    "participants": [
      "security_lead",
      "dba_lead",
      "network_manager"
    ],
    "player": "security_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_lead",
        "listener": "dba_lead",
        "narration": "보안팀장이 새 부서 권한(IAM 시스템 접근)을 배정했다. \"DBA팀장님, 이분 DB 접근 권한은 이제 필요 없어진 거죠? 확인 부탁드립니다.\"",
        "facts": [
          "해당 직원은 DBA팀에서 2년간 근무, DB 쓰기 권한까지 보유",
          "새 부서(보안팀)에서는 DB 직접 접근이 필요 없음",
          "DBA팀장이 바쁜 시기라 응답이 늦어지고 있음"
        ],
        "choices": [
          {
            "id": "wait_for_dba",
            "label": "DBA팀장 확인이 올 때까지 기다린다 — 성급하게 권한을 지웠다가 업무에 지장 생기면 안 된다",
            "next": "delayed_removal",
            "consequence": "3일간 이전 부서 권한이 그대로 남아있는 상태가 된다",
            "minutes": 30
          },
          {
            "id": "remove_proactively",
            "label": "DBA팀장에 재확인하면서, 당장 불필요해 보이는 쓰기 권한부터 선제적으로 제거한다",
            "next": "proactive_removal",
            "consequence": "DBA팀장이 뒤늦게 \"사실 그 사람이 마이그레이션 작업 마무리를 맡고 있었다\"고 알려와 약간의 혼선이 생기지만, 곧 정리된다",
            "minutes": 10
          }
        ]
      },
      {
        "id": "delayed_removal",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "3일 뒤 DBA팀장이 권한 제거를 승인했지만, 그 사이 이전 부서 권한이 남아있던 기간이 분기 감사에서 지적 대상이 됐다.",
        "narration": "DBA팀장이 뒤늦게 답했다. \"아, 이제 괜찮습니다. 지워주세요.\" 보안팀장은 3일간의 공백을 감사 로그에 소명해야 한다.",
        "lessons": [
          "부서 이동 시 이전 부서 권한은 '확인 후 제거'가 아니라 '제거를 전제로 예외만 확인'하는 순서가 안전하다",
          "담당자 응답 지연이 곧 권한 공백 기간이 된다는 걸 염두에 둬야 한다"
        ]
      },
      {
        "id": "proactive_removal",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "쓰기 권한은 즉시 제거했고, 진행 중이던 마이그레이션 작업은 임시 접근 요청으로 별도 처리해 양쪽 다 문제없이 정리됐다.",
        "narration": "DBA팀장이 \"마이그레이션 건은 임시 접근으로 다시 요청드릴게요\" 라고 답하며 상황이 깔끔하게 정리됐다.",
        "lessons": [
          "불필요해 보이는 권한을 먼저 제거하고 예외를 그때그때 처리하는 쪽이, 권한을 쌓아둔 채 확인을 기다리는 것보다 안전하다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F03 · 부서 이동 재조정",
    "raci": {
      "A": "보안팀장",
      "R": "DBA팀장",
      "C": "네트워크과장"
    }
  },
  {
    "id": "firewall_exception",
    "ticketId": "REQ-08",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "마케팅부서",
    "sla": "기한 명시 필수",
    "telemetry": [
      "FW EXCEPTION TCP",
      "EXPIRY: UNSET",
      "EXTERNAL VENDOR"
    ],
    "title": "방화벽 예외 요청",
    "category": "네트워크 및 VPN",
    "difficulty": "하",
    "featured": false,
    "startTime": "13:40",
    "departments": [
      "네트워크팀",
      "보안팀",
      "DBA팀"
    ],
    "affectedServices": [
      "firewall",
      "sec_monitoring"
    ],
    "estMinutes": 6,
    "coreChallenge": "'급하다'는 사업부서 압박 속에서 임시 예외가 영구 구멍으로 남지 않게 만들기",
    "briefing": "마케팅부서가 외부 분석 업체와 데이터를 주고받아야 한다며 특정 포트를 열어달라고 요청했다. \"오늘 중으로 꼭 필요하다\"는 말이 세 번째 메신저에 또 적혀 있다.",
    "participants": [
      "network_manager",
      "security_lead",
      "dba_lead"
    ],
    "player": "network_manager",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "network_manager",
        "listener": "security_lead",
        "narration": "네트워크과장이 요청서를 열어봤다. 출발지, 목적지, 포트는 적혀 있는데 '기간'이 비어 있다. \"이거 상시로 열어달라는 건가요?\" 라고 물었더니 요청자는 \"일단 급한 거부터요\" 라고만 답한다.",
        "facts": [
          "요청 포트: 외부 분석 업체 대상, 특정 TCP 포트",
          "기간 미기재, 종료 조건 없음",
          "요청자는 비기술 부서 담당자"
        ],
        "choices": [
          {
            "id": "open_permanent",
            "label": "일단 열어주고 나중에 정리한다 — 급하다니 먼저 열어준다",
            "next": "permanent_hole",
            "consequence": "당장 민원은 해결되지만, '나중에 정리'가 실제로 되는 경우는 드물다",
            "minutes": 10
          },
          {
            "id": "set_expiry",
            "label": "자동 만료 기간(예: 30일)을 붙여서 열고, DBA팀장 최종 승인을 받는다",
            "next": "approved_with_expiry",
            "consequence": "요청자는 \"왜 또 번거롭게 하냐\"고 하지만, 기술적으로는 필요한 절차대로 처리된다",
            "minutes": 20
          }
        ]
      },
      {
        "id": "permanent_hole",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "partial",
        "summary": "6개월 뒤 보안팀 정기 감사에서 이 예외 규칙이 발견됐다. 아무도 종료 조건을 기억하지 못했고, 그 분석 업체와의 계약은 이미 끝나 있었다.",
        "narration": "보안팀장이 감사 중 물었다. \"이 규칙 아직도 쓰고 있나요? 담당자한테 물어보니 그 프로젝트 끝났다던데요.\"",
        "lessons": [
          "기간이 없는 예외 규칙은 사실상 영구 규칙이 된다",
          "'나중에 정리'는 구체적인 만료 시점이 박혀 있지 않으면 거의 실행되지 않는다"
        ]
      },
      {
        "id": "approved_with_expiry",
        "speaker": "dba_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "30일 만료로 설정된 규칙은 기간이 끝나자 자동으로 비활성화됐고, 실제로 더 필요해졌을 때 정식 연장 요청이 들어왔다.",
        "narration": "DBA팀장이 승인하며 덧붙였다. \"이렇게 기간 박아두는 게 맞습니다. 필요하면 또 요청하면 되고요.\"",
        "lessons": [
          "급한 요청일수록 '임시'라는 말을 시스템에 강제로 새겨두는 것(자동 만료)이 안전하다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F04 · 방화벽 예외 승인",
    "raci": {
      "A": "네트워크과장",
      "R": "네트워크과장",
      "C": "보안팀장 · DBA팀장"
    }
  },
  {
    "id": "patch_management",
    "ticketId": "INC-09",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "보안 취약점 공지",
    "sla": "Critical 72h",
    "telemetry": [
      "CVE CRITICAL ACTIVE",
      "BATCH REM 18h",
      "EXPLOIT PUBLIC"
    ],
    "title": "Critical 보안 패치 적용",
    "category": "서버 및 인프라",
    "difficulty": "중",
    "featured": false,
    "startTime": "15:00",
    "departments": [
      "보안팀",
      "서버팀"
    ],
    "affectedServices": [
      "server_infra",
      "sec_monitoring"
    ],
    "estMinutes": 8,
    "coreChallenge": "72시간 SLA와 서비스 중단 리스크 사이에서 패치 적용 시점을 판단하기",
    "briefing": "보안팀장이 Critical 등급 취약점 패치 공지를 받았다. 정책상 72시간 이내 적용이 원칙인데, 해당 서버는 월말 결산 처리가 한창 돌고 있는 서버다.",
    "participants": [
      "security_lead",
      "server_manager",
      "server_employee"
    ],
    "player": "server_manager",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_lead",
        "listener": "server_manager",
        "narration": "보안팀장이 연락했다. \"이 취약점, 외부에 이미 공격 코드가 돌고 있다고 합니다. 72시간 이내 적용이 원칙인데, 이 서버 지금 결산 작업 중이라고 들었어요.\"",
        "facts": [
          "취약점 심각도: Critical, 공개된 익스플로잇 존재",
          "대상 서버: 월말 결산 배치 작업 진행 중 (잔여 18시간 예상)",
          "정책상 Critical은 72시간 이내 적용 의무"
        ],
        "choices": [
          {
            "id": "patch_now",
            "label": "결산 작업을 일시 중단하고 지금 바로 패치한다",
            "next": "patched_immediately",
            "consequence": "결산 작업이 지연되고 재무팀의 항의가 들어오지만, 노출 시간은 최소화된다",
            "minutes": 30
          },
          {
            "id": "patch_after_batch",
            "label": "결산 완료(18시간 후)를 기다렸다가 테스트 환경 검증 후 패치한다 — 여전히 72시간 안에 들어온다",
            "next": "patched_after_batch",
            "consequence": "정책 기한은 지키지만, 그 18시간 동안 해당 취약점이 열려 있는 상태로 남는다",
            "minutes": 15
          }
        ]
      },
      {
        "id": "patched_immediately",
        "speaker": "server_employee",
        "listener": "server_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "패치는 즉시 적용됐고, 결산 작업은 6시간 지연 후 재개됐다. 재무팀의 불만은 있었지만 노출 창은 최소화됐다.",
        "narration": "서버사원이 패치 적용을 완료하고 보고했다. \"재부팅까지 끝났고, 결산 배치 재개했습니다. 6시간 정도 밀렸네요.\"",
        "lessons": [
          "Critical 취약점에 공개 익스플로잇이 있으면, 업무 영향보다 노출 시간을 우선순위에 둘 근거가 분명하다"
        ]
      },
      {
        "id": "patched_after_batch",
        "speaker": "server_employee",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "패치는 72시간 내에 들어와 정책상 문제는 없었지만, 보안팀장은 \"익스플로잇이 공개된 상태로 18시간을 그냥 둔 판단 근거\"를 사후 보고서에 남겨야 했다.",
        "narration": "서버사원이 결산 종료 후 패치를 적용했다고 보고했다. 보안팀장은 \"정책은 지켰지만, 이 판단은 기록해 둬야겠네요\" 라고 덧붙였다.",
        "lessons": [
          "SLA를 지켰다는 것과 리스크를 최소화했다는 것은 같은 말이 아니다",
          "업무 영향을 이유로 노출 시간을 늘리는 결정은 그 근거를 기록으로 남겨야 한다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F07 · Critical 보안 패치",
    "raci": {
      "A": "서버과장",
      "R": "서버사원",
      "C": "보안팀장"
    }
  },
  {
    "id": "backup_drill",
    "ticketId": "OPS-10",
    "ticketType": "OPS",
    "priority": "P2",
    "requester": "월간 DR 드릴",
    "sla": "RPO 24시간",
    "telemetry": [
      "RESTORE POINT -72h",
      "RPO 24h BREACH",
      "JOB FAIL SILENT"
    ],
    "title": "월간 백업 복구 드릴",
    "category": "백업 및 재해복구",
    "difficulty": "하",
    "featured": false,
    "startTime": "10:00",
    "departments": [
      "인프라/DevOps팀",
      "DBA팀"
    ],
    "affectedServices": [
      "backup_dr",
      "dbms"
    ],
    "estMinutes": 7,
    "coreChallenge": "정기 드릴에서 발견된 문제를 '이번만 넘기기'로 덮지 않기",
    "briefing": "매월 첫째 주 화요일 백업 복구 드릴. 인프라관리사원이 무작위로 고른 DB를 테스트 환경에 복구하는데, 복구는 됐지만 데이터가 3일 전 시점이다. 원래는 전날 백업이어야 한다.",
    "participants": [
      "infra_employee_1",
      "dba_lead"
    ],
    "player": "infra_employee_1",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "infra_employee_1",
        "listener": "dba_lead",
        "narration": "인프라관리사원1이 복구 결과를 확인했다. \"팀장님, 이번 달 드릴 대상 DB가 3일 전 백업이 복구됐어요. 어제자 백업이 있어야 하는데요.\"",
        "facts": [
          "최근 3일간 해당 DB의 일일 백업 작업이 조용히 실패하고 있었음",
          "실패 알람은 발생했지만 다른 경보에 묻혀 확인되지 않음",
          "RPO(복구 시점 목표) 정책: 24시간 이내"
        ],
        "choices": [
          {
            "id": "note_and_move_on",
            "label": "이번 달 드릴 결과만 기록하고, 백업은 다음 주기에 다시 확인하기로 한다",
            "next": "deferred_fix",
            "consequence": "드릴 자체는 '완료'로 종료되지만 백업 실패 원인은 그대로 남는다",
            "minutes": 10
          },
          {
            "id": "investigate_now",
            "label": "드릴을 완료 처리하기 전에 백업 실패 원인부터 바로 조사한다",
            "next": "root_cause_found",
            "consequence": "드릴 완료 보고가 늦어지지만, 다른 DB에도 같은 문제가 있는지 같이 확인하게 된다",
            "minutes": 25
          }
        ]
      },
      {
        "id": "deferred_fix",
        "speaker": "dba_lead",
        "listener": "infra_employee_1",
        "terminal": true,
        "result": "partial",
        "summary": "다음 달 드릴에서도 같은 DB가 또 걸렸다. 3일 치가 아니라 이번엔 한 달 치 백업이 실패해 있었다.",
        "narration": "DBA팀장이 뒤늦게 물었다. \"이거 지난달에도 비슷한 얘기 들었던 것 같은데, 그때 원인 확인했었나요?\"",
        "lessons": [
          "드릴에서 발견된 이상은 '이번 드릴 통과'가 목적이 아니라 '백업 체계 자체의 이상 신호'로 다뤄야 한다",
          "같은 문제를 매달 기록만 하고 넘기면, 실제 장애가 났을 때 복구 시점이 생각보다 훨씬 더 오래된 걸 발견하게 된다"
        ]
      },
      {
        "id": "root_cause_found",
        "speaker": "infra_employee_1",
        "listener": "dba_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "조사해보니 백업 작업 계정의 인증서가 만료돼 있었다. 같은 인증서를 쓰는 다른 2개 DB도 같은 문제가 있어 함께 조치했다.",
        "narration": "인프라관리사원1이 원인을 찾아 보고했다. \"백업 계정 인증서가 3일 전에 만료됐었네요. 확인해보니 다른 DB 2개도 같은 인증서 쓰고 있어서 같이 걸려 있었습니다.\"",
        "lessons": [
          "드릴에서 하나의 이상이 보이면, 같은 구성을 쓰는 다른 자원도 같이 점검할 가치가 있다",
          "경보가 '발생'했는데 '확인'되지 않은 이유(다른 경보에 묻힘)도 별도로 개선할 지점이다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F10 · 월간 백업 DR 드릴",
    "raci": {
      "A": "DBA팀장",
      "R": "인프라관리사원1",
      "C": "DBA팀장"
    }
  },
  {
    "id": "cert_renewal",
    "ticketId": "INC-11",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "인증서 점검 알람",
    "sla": "만료 D-36h",
    "telemetry": [
      "PAY CERT EXP 36h",
      "AUTO-RENEW FAIL 14d",
      "SERVICE IMPACT HIGH"
    ],
    "title": "인증서 만료 임박",
    "category": "암호화 및 인증서",
    "difficulty": "중",
    "featured": false,
    "startTime": "09:20",
    "departments": [
      "보안팀",
      "인프라/DevOps팀"
    ],
    "affectedServices": [
      "cert_crypto",
      "cert_mgmt"
    ],
    "estMinutes": 6,
    "coreChallenge": "자동 갱신 실패를 발견했을 때, 만료까지 남은 시간과 작업 영향 범위를 같이 판단하기",
    "briefing": "보안팀장의 월간 인증서 점검에서, 결제 연동 서비스 인증서가 자동 갱신에 실패한 채 만료 36시간 전인 걸 발견했다. 담당 자동화 스크립트가 2주 전부터 조용히 에러를 내고 있었다.",
    "participants": [
      "security_lead",
      "infra_employee_2"
    ],
    "player": "security_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_lead",
        "listener": "infra_employee_2",
        "narration": "보안팀장이 급하게 인프라관리사원2를 찾았다. \"결제 연동 서비스 인증서, 36시간 뒤 만료인데 자동 갱신이 안 되고 있어요. 당장 처리해야 합니다.\"",
        "facts": [
          "자동 갱신 스크립트가 2주 전부터 인증 오류로 실패 (알람이 낮은 우선도로 분류돼 있었음)",
          "만료 시 결제 연동 서비스 전체 중단",
          "수동 갱신 절차는 있지만 평소 거의 쓰지 않아 담당자가 익숙하지 않음"
        ],
        "choices": [
          {
            "id": "manual_renew_now",
            "label": "지금 바로 수동 갱신 절차를 밟는다 — 익숙하지 않아도 36시간 전에 끝내야 한다",
            "next": "manual_success",
            "consequence": "익숙하지 않은 절차라 평소보다 시간이 걸리지만 만료 전에 끝낼 여유는 있다",
            "minutes": 40
          },
          {
            "id": "fix_automation_first",
            "label": "자동화 스크립트 오류부터 고치고 그걸로 갱신한다 — 다음에 또 이런 일이 없게",
            "next": "automation_risk",
            "consequence": "근본 원인은 해결되지만, 디버깅 시간이 길어지며 만료 시한에 더 가까워진다",
            "minutes": 90
          }
        ]
      },
      {
        "id": "manual_success",
        "speaker": "infra_employee_2",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "수동 갱신은 만료 10시간 전에 완료됐다. 이후 별도로 자동화 스크립트 오류도 확인해 고쳤다.",
        "narration": "인프라관리사원2가 보고했다. \"수동으로 갱신 끝냈습니다. 자동화 스크립트는 따로 시간 내서 고쳐볼게요.\"",
        "lessons": [
          "만료 시한이 가까운 상황에서는 익숙한 수동 절차로 먼저 안전을 확보하고, 근본 원인은 그 다음에 고치는 순서가 안전하다",
          "낮은 우선도로 분류된 알람도 2주 쌓이면 긴급 상황이 된다 — 알람 우선도 분류 기준을 다시 볼 필요가 있다"
        ]
      },
      {
        "id": "automation_risk",
        "speaker": "security_lead",
        "listener": "infra_employee_2",
        "terminal": true,
        "result": "partial",
        "summary": "디버깅에 예상보다 오래 걸려 만료 4시간 전에야 겨우 갱신을 끝냈다. 결과적으로 해결은 됐지만 운영 리스크가 컸던 선택이었다.",
        "narration": "보안팀장이 식은땀을 흘리며 말했다. \"다 됐다니 다행인데, 4시간 전까지 갔던 건 좀 위험했어요.\"",
        "lessons": [
          "만료 시한이 가까울 때는 근본 원인 수정보다 확실한 임시 조치를 먼저 확보하는 게 우선이다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F11 · 인증서 긴급 갱신",
    "raci": {
      "A": "보안팀장",
      "R": "인프라관리사원2",
      "C": "보안팀장"
    }
  },
  {
    "id": "cloud_saas_review",
    "ticketId": "REQ-12",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "영업부서 계약건",
    "sla": "규제 확인 선행",
    "telemetry": [
      "OVERSEAS SAAS",
      "DATA REGION UNCLEAR",
      "E-FINANCE ACT"
    ],
    "title": "신규 SaaS 도입 검토",
    "category": "클라우드 및 SaaS",
    "difficulty": "중",
    "featured": false,
    "startTime": "14:30",
    "departments": [
      "인프라/DevOps팀",
      "보안팀",
      "DBA팀"
    ],
    "affectedServices": [
      "cloud_saas",
      "ops_report"
    ],
    "estMinutes": 8,
    "coreChallenge": "사업부서의 '검증된 서비스' 라는 말과, 데이터가 실제로 어디에 저장되는지를 확인하는 절차 사이에서 속도를 맞추기",
    "briefing": "영업부서가 해외 SaaS 분석 도구를 도입하고 싶다며 계약 직전이라고 알려왔다. \"이미 다른 금융사도 쓰는 검증된 서비스\"라고 강조하는데, 고객 데이터 일부가 그 서비스로 넘어가야 한다.",
    "participants": [
      "infra_employee_1",
      "security_lead",
      "dba_lead"
    ],
    "player": "security_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "infra_employee_1",
        "listener": "security_lead",
        "narration": "인프라관리사원1이 요구사항을 정리해 보안팀장에 넘겼다. \"데이터 위치 물어보니 '글로벌 클라우드에 분산 저장'이라고만 하는데, 구체적으로 어느 나라인지는 답을 안 주네요.\"",
        "facts": [
          "전자금융거래법 제21조의2: 금융 데이터의 해외 이전에는 별도 요건 적용",
          "해당 서비스 제공사는 데이터 저장 위치를 구체적으로 공개하지 않음",
          "영업부서는 \"계약 만료가 이번 주\"라며 빠른 승인을 요청"
        ],
        "choices": [
          {
            "id": "approve_with_pressure",
            "label": "영업부서 일정에 맞춰 조건부로 승인하고, 데이터 위치는 추후 서면으로 받기로 한다",
            "next": "conditional_risk",
            "consequence": "계약은 제때 체결되지만, 규제 요건 미확인 상태로 데이터가 넘어가게 된다",
            "minutes": 15
          },
          {
            "id": "block_until_confirmed",
            "label": "데이터 저장 위치가 서면으로 확인되기 전까지는 승인하지 않는다",
            "next": "clarified_approval",
            "consequence": "영업부서는 계약 일정에 불만을 갖지만, 공급사가 결국 구체적인 위치를 공개해온다",
            "minutes": 30
          }
        ]
      },
      {
        "id": "conditional_risk",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "partial",
        "summary": "계약 후 두 달이 지나도 공급사의 서면 확인이 오지 않았고, 분기 규정 준수 감사에서 이 건이 '미확인 해외 이전'으로 지적됐다.",
        "narration": "DBA팀장이 분기 감사 자료를 보며 말했다. \"이 건, 서면으로 받기로 했던 자료가 아직도 없네요. 이러면 감사 때 설명이 곤란해집니다.\"",
        "lessons": [
          "'추후 서면으로 받기로 한다'는 조건은, 실제로 받을 기한과 받지 못했을 때의 조치가 같이 있어야 의미가 있다",
          "계약 일정의 압박이 규제 확인 절차를 건너뛰는 이유가 되면, 그 책임은 나중에 승인한 사람에게 돌아온다"
        ]
      },
      {
        "id": "clarified_approval",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "공급사가 데이터센터 위치를 특정 리전으로 명시한 서면을 보내왔고, 법무 검토를 거쳐 정상적으로 승인됐다.",
        "narration": "DBA팀장이 확인했다. \"리전 명시 받았고 법무팀 검토도 끝났습니다. 이제 승인해도 됩니다.\"",
        "lessons": [
          "해외 데이터 이전이 걸린 건은 사업 일정보다 규제 확인이 먼저 끝나야 한다 — 순서를 바꾸면 돌이키기 어렵다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F12 · 클라우드·SaaS 검토",
    "raci": {
      "A": "보안팀장",
      "R": "인프라관리사원1",
      "C": "DBA팀장"
    }
  },
  {
    "id": "remote_access",
    "ticketId": "REQ-13",
    "ticketType": "REQ",
    "priority": "P2",
    "requester": "외주 유지보수사",
    "sla": "MFA 필수",
    "telemetry": [
      "VENDOR VPN REQ",
      "MFA UNREGISTERED",
      "EMERGENCY CLAIM"
    ],
    "title": "협력업체 원격접속 요청",
    "category": "원격접속 및 VPN",
    "difficulty": "하",
    "featured": false,
    "startTime": "11:20",
    "departments": [
      "네트워크팀",
      "보안팀"
    ],
    "affectedServices": [
      "vpn",
      "iam",
      "vendor_mgmt"
    ],
    "estMinutes": 5,
    "coreChallenge": "외부 협력업체 접속 요청에서, 급한 일정과 접속 범위 제한 사이의 균형을 잡기",
    "briefing": "외주 유지보수 업체가 당일 장애 대응을 위해 VPN 접속을 요청했다. 평소 거래하던 업체지만, 이번 담당자는 처음 보는 사람이고 MFA 등록이 안 돼 있다.",
    "participants": [
      "network_manager",
      "security_lead"
    ],
    "player": "network_manager",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "network_manager",
        "listener": "security_lead",
        "narration": "네트워크과장이 요청을 받았다. \"오늘 중 장애 대응 때문에 급하게 들어와야 한다는데, MFA 등록이 안 된 신규 담당자입니다. 어떻게 할까요?\"",
        "facts": [
          "정책상 원격접속은 MFA 필수",
          "MFA 등록에는 통상 반나절 소요",
          "업체 측은 \"지금 당장 아니면 장애 복구가 늦어진다\"고 압박"
        ],
        "choices": [
          {
            "id": "skip_mfa",
            "label": "장애 대응이 급하니 MFA 없이 임시로 접속을 허용한다",
            "next": "mfa_skipped",
            "consequence": "장애 대응은 빠르게 시작되지만, 정책 예외가 기록 없이 발생한다",
            "minutes": 5
          },
          {
            "id": "expedite_mfa",
            "label": "MFA 등록을 긴급 처리로 돌려 1시간 내 끝내고 그 다음 접속을 허용한다",
            "next": "mfa_expedited",
            "consequence": "1시간이 더 걸리지만 정책을 벗어나지 않는다",
            "minutes": 55
          }
        ]
      },
      {
        "id": "mfa_skipped",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "partial",
        "summary": "장애는 해결됐지만, MFA 없는 접속 기록이 월간 보안 리포트에 '정책 예외'로 남아 소명이 필요해졌다.",
        "narration": "보안팀장이 리포트를 보며 물었다. \"이 건 MFA 없이 들어온 기록인데, 예외 처리 승인 문서가 없네요.\"",
        "lessons": [
          "급한 상황에서 정책을 건너뛰면, 그 판단의 근거를 남기지 않는 한 나중에 '왜'를 설명하기 어려워진다"
        ]
      },
      {
        "id": "mfa_expedited",
        "speaker": "security_lead",
        "listener": "network_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "1시간 지연은 있었지만 정책을 지키면서 장애 대응이 진행됐고, 이후 접속 기록도 깨끗하게 남았다.",
        "narration": "보안팀장이 확인했다. \"MFA 등록 끝났고 접속 허용했습니다. 기록도 정상적으로 남아요.\"",
        "lessons": [
          "긴급 처리 트랙을 미리 마련해두면, '정책 예외'가 아니라 '정책 안에서 빠르게'가 가능해진다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F15 · 협력사 원격접속",
    "raci": {
      "A": "네트워크과장",
      "R": "네트워크과장",
      "C": "보안팀장"
    }
  },
  {
    "id": "pam_request",
    "ticketId": "INC-14",
    "ticketType": "INC",
    "priority": "P2",
    "requester": "PAM 세션 모니터",
    "sla": "녹화 연속성",
    "telemetry": [
      "PAM REC STOPPED",
      "PATCH 30% DONE",
      "AUDIT GAP RISK"
    ],
    "title": "특권계정 임시 발급",
    "category": "특권계정 관리(PAM)",
    "difficulty": "중",
    "featured": false,
    "startTime": "21:10",
    "departments": [
      "보안팀",
      "서버팀"
    ],
    "affectedServices": [
      "pam",
      "server_infra"
    ],
    "estMinutes": 6,
    "coreChallenge": "특권계정 세션 기록이 끊겼을 때, 작업을 계속 진행할지 중단할지 판단하기",
    "briefing": "서버과장이 긴급 패치 작업을 위해 임시 특권계정을 발급받아 작업 중인데, 20분쯤 지나 PAM 세션 녹화가 중단됐다는 알림이 왔다. 작업은 아직 끝나지 않았다.",
    "participants": [
      "server_manager",
      "security_lead"
    ],
    "player": "security_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "server_manager",
        "listener": "security_lead",
        "narration": "서버과장이 다급하게 연락했다. \"지금 패치 작업 중인데 세션 녹화가 끊겼다는 알림이 왔어요. 작업은 아직 70% 남았는데 어떻게 할까요?\"",
        "facts": [
          "PAM 정책: 모든 특권계정 세션은 비디오로 기록, 기록 중단 시 세션 재검토 필요",
          "작업을 중단하면 패치가 반쪽만 적용된 불완전한 상태로 남음",
          "녹화 중단 원인은 아직 불명 (저장소 문제로 추정)"
        ],
        "choices": [
          {
            "id": "continue_without_recording",
            "label": "기록 없이 작업을 계속 진행한다 — 반쪽 패치보다는 완료가 낫다",
            "next": "unrecorded_completion",
            "consequence": "작업은 끝나지만, 기록되지 않은 특권계정 작업 구간이 남는다",
            "minutes": 10
          },
          {
            "id": "pause_and_restore",
            "label": "작업을 일시 중단하고 녹화 복구 후 재개한다",
            "next": "recording_restored",
            "consequence": "패치 완료가 늦어지지만 전체 작업이 기록으로 남는다",
            "minutes": 15
          }
        ]
      },
      {
        "id": "unrecorded_completion",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "partial",
        "summary": "패치는 완료됐지만, 기록되지 않은 작업 구간에 대해 보안팀장이 사후 인터뷰로 어떤 명령이 실행됐는지 재구성해야 했다.",
        "narration": "보안팀장이 말했다. \"일단 완료는 됐는데, 녹화 안 된 구간은 제가 따로 어떤 작업 하셨는지 정리해서 남겨야 합니다.\"",
        "lessons": [
          "PAM 세션 기록이 끊긴 상태의 작업은, 완료됐어도 '기록되지 않은 특권 행위'로 남아 별도 소명이 필요해진다"
        ]
      },
      {
        "id": "recording_restored",
        "speaker": "security_lead",
        "listener": "server_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "15분 뒤 녹화 저장소 문제가 복구됐고, 전체 작업이 끊김 없이 기록으로 남았다. 패치는 예정보다 15분 늦게 끝났다.",
        "narration": "보안팀장이 확인했다. \"녹화 복구됐습니다. 이어서 진행하시면 전체 기록 남습니다.\"",
        "lessons": [
          "특권계정 작업에서 기록이 끊기면, 몇 분의 지연을 감수하고 기록을 복구하는 쪽이 사후 소명 부담을 훨씬 줄인다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F19 · PAM 특권계정",
    "raci": {
      "A": "보안팀장",
      "R": "서버과장",
      "C": "보안팀장"
    }
  },
  {
    "id": "dns_change",
    "ticketId": "REQ-15",
    "ticketType": "REQ",
    "priority": "P3",
    "requester": "서버 증설 요청",
    "sla": "표준 절차 준수",
    "telemetry": [
      "NEW SERVERS x3",
      "IPAM ALLOCATION",
      "BACKUP PRE-CHECK"
    ],
    "title": "신규 서버 DNS 등록",
    "category": "DNS 및 IPAM",
    "difficulty": "하",
    "featured": false,
    "startTime": "16:00",
    "departments": [
      "네트워크팀"
    ],
    "affectedServices": [
      "dns_ipam"
    ],
    "estMinutes": 4,
    "coreChallenge": "변경 전 백업과 확인 테스트를 생략하고 싶은 유혹을 이기기",
    "briefing": "신규 서버 3대가 추가되면서 DNS 레코드 등록과 IP 대역 할당 요청이 들어왔다. 네트워크사원이 \"다 똑같은 작업이라 금방 끝난다\"며 바로 적용하려 한다.",
    "participants": [
      "network_employee",
      "network_manager"
    ],
    "player": "network_manager",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "network_employee",
        "listener": "network_manager",
        "narration": "네트워크사원이 보고했다. \"서버 3대 DNS, IP 할당 바로 진행하겠습니다. 다 비슷한 작업이라 백업은 생략해도 될 것 같아요.\"",
        "facts": [
          "표준 절차: 변경 전 백업 → 변경 적용 → 확인 테스트(ping, nslookup) → 최종 승인",
          "최근 비슷한 작업에서 IP 중복 할당 사고가 한 번 있었음",
          "작업 자체는 단순, 소요 시간 15분 내외"
        ],
        "choices": [
          {
            "id": "skip_backup",
            "label": "단순 작업이니 백업 단계는 생략하고 바로 적용한다",
            "next": "skipped_issue",
            "consequence": "작업은 5분 빠르게 끝나지만, 되돌릴 안전망이 없는 상태로 진행된다",
            "minutes": 10
          },
          {
            "id": "follow_procedure",
            "label": "표준 절차대로 백업부터 뜨고 적용 후 확인 테스트까지 거친다",
            "next": "procedure_followed",
            "consequence": "5분 더 걸리지만 절차대로 끝난다",
            "minutes": 20
          }
        ]
      },
      {
        "id": "skipped_issue",
        "speaker": "network_manager",
        "listener": "network_employee",
        "terminal": true,
        "result": "partial",
        "summary": "서버 3대 중 1대가 기존에 쓰던 IP와 겹쳤다. 백업이 없어 원래 설정을 되짚는 데 오히려 30분이 더 걸렸다.",
        "narration": "네트워크과장이 한숨을 쉬며 말했다. \"IP가 겹쳤는데 이전 설정 백업이 없으니 뭐가 원래 값이었는지부터 찾아야 하네요.\"",
        "lessons": [
          "'단순 작업'이라는 판단이 틀렸을 때 되돌릴 방법이 없으면, 아낀 5분보다 훨씬 큰 시간을 잃는다"
        ]
      },
      {
        "id": "procedure_followed",
        "speaker": "network_employee",
        "listener": "network_manager",
        "terminal": true,
        "result": "resolved",
        "summary": "확인 테스트 단계에서 1대의 IP 중복이 바로 발견돼 적용 전에 수정됐다. 전체 작업은 20분 걸렸다.",
        "narration": "네트워크사원이 보고했다. \"확인 테스트에서 중복 하나 잡았습니다. 바로 고치고 재테스트했어요.\"",
        "lessons": [
          "'단순해 보이는 작업'일수록 표준 절차의 확인 단계가 실제로 문제를 잡아낸다"
        ]
      }
    ],
    "axis": "triage",
    "flowRef": "F20 · DNS·IPAM 변경",
    "raci": {
      "A": "네트워크과장",
      "R": "네트워크사원",
      "C": "네트워크과장"
    }
  },
  {
    "id": "edr_isolation",
    "ticketId": "SEC-16",
    "ticketType": "INC",
    "priority": "P1",
    "requester": "EDR 자동격리",
    "sla": "분석 완료 전 유지",
    "telemetry": [
      "EXEC PC ISOLATED",
      "UNSIGNED PROCESS",
      "MEETING IN 10m"
    ],
    "title": "EDR 단말 자동 격리",
    "category": "엔드포인트 보안(EDR/UEM)",
    "difficulty": "중",
    "featured": false,
    "startTime": "09:50",
    "departments": [
      "보안팀"
    ],
    "affectedServices": [
      "edr_uem",
      "sec_monitoring"
    ],
    "estMinutes": 6,
    "coreChallenge": "자동 격리가 걸린 임원 PC를, 업무 압박과 안전 확인 절차 사이에서 언제 풀어줄지 판단하기",
    "briefing": "EDR이 임원 한 명의 PC에서 의심 프로세스를 탐지해 자동 격리했다. 해당 임원은 지금 중요한 화상회의 직전이라며 당장 격리를 풀어달라고 비서를 통해 요청하고 있다.",
    "participants": [
      "security_employee",
      "security_lead"
    ],
    "player": "security_employee",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "보안사원이 상황을 보고했다. \"임원 PC가 격리됐는데, 비서실에서 10분 뒤 화상회의가 있어서 당장 풀어달라고 계속 연락이 와요. 아직 원인 확인은 안 끝났습니다.\"",
        "facts": [
          "탐지된 프로세스: 알려지지 않은 서명 없는 실행 파일",
          "격리 해제 전 원인 분석 완료가 정책상 원칙",
          "화상회의까지 10분, 다른 기기로 참석은 가능"
        ],
        "choices": [
          {
            "id": "unlock_for_meeting",
            "label": "회의가 끝날 때까지만 임시로 격리를 해제한다",
            "next": "unlocked_risk",
            "consequence": "회의는 제시간에 열리지만, 분석이 끝나지 않은 위협이 다시 활동할 시간을 벌어준다",
            "minutes": 5
          },
          {
            "id": "keep_isolated",
            "label": "격리는 유지하고, 다른 기기로 회의에 참석하도록 안내한다",
            "next": "isolation_maintained",
            "consequence": "비서실의 불만이 있지만 분석 중인 위협을 그대로 억제한 상태를 유지한다",
            "minutes": 15
          }
        ]
      },
      {
        "id": "unlocked_risk",
        "speaker": "security_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "partial",
        "summary": "회의는 무사히 끝났지만, 격리 해제 30분 동안 해당 프로세스가 외부와 통신을 시도한 로그가 추가로 발견됐다.",
        "narration": "보안팀장이 로그를 보며 말했다. \"해제했던 30분 사이에 외부 통신 시도가 찍혀 있네요. 다행히 차단은 됐지만요.\"",
        "lessons": [
          "분석이 끝나지 않은 위협에 대한 격리는, 업무 긴급도와 상관없이 해제 자체가 위험을 다시 여는 행위다",
          "'임시로 잠깐'이라는 예외가 가장 위험한 시간대를 만든다"
        ]
      },
      {
        "id": "isolation_maintained",
        "speaker": "security_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "resolved",
        "summary": "임원은 다른 기기로 회의에 참석했고, 격리된 PC는 분석 결과 실제 악성코드로 확인돼 재설치 후 반환됐다.",
        "narration": "보안팀장이 분석을 마치고 말했다. \"실제 악성코드였습니다. 격리 유지한 게 맞는 판단이었어요.\"",
        "lessons": [
          "직급이나 긴급도와 무관하게, 분석이 끝나지 않은 격리는 풀지 않는 게 기본 원칙이다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F18 · EDR 자동 격리",
    "raci": {
      "A": "보안팀장",
      "R": "보안사원",
      "C": "임원 비서실"
    }
  },
  {
    "id": "dlp_violation",
    "ticketId": "SEC-17",
    "ticketType": "INC",
    "priority": "P2",
    "requester": "DLP 탐지엔진",
    "sla": "경위 조사 의무",
    "telemetry": [
      "DLP MAIL BLOCKED",
      "3,000 CUST RECORDS",
      "PIPA ART.30"
    ],
    "title": "DLP 유출 시도 차단",
    "category": "DLP(데이터손실방지)",
    "difficulty": "중",
    "featured": false,
    "startTime": "17:15",
    "departments": [
      "보안팀"
    ],
    "affectedServices": [
      "dlp",
      "sec_monitoring"
    ],
    "estMinutes": 6,
    "coreChallenge": "직원의 실수와 의도적 유출을 구분하기 전에, 어떤 수준까지 바로 조사할지 판단하기",
    "briefing": "DLP가 한 직원의 개인 이메일로 고객 명단 파일이 첨부된 메일 발송 시도를 차단했다. 해당 직원은 \"업무용 파일을 집에서 보려고 실수로 보낸 것\"이라고 해명한다.",
    "participants": [
      "security_employee",
      "security_lead"
    ],
    "player": "security_employee",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_employee",
        "listener": "security_lead",
        "narration": "보안사원이 보고했다. \"고객 명단 파일 유출 시도가 차단됐는데, 본인은 실수라고 하네요. 어느 정도까지 조사해야 할까요?\"",
        "facts": [
          "차단된 파일: 고객 3천여 명 정보가 담긴 엑셀 파일",
          "개인정보보호법 제30조: 개인정보 유출 시도는 경위 확인 의무",
          "해당 직원 평소 보안 교육 이수 기록 정상"
        ],
        "choices": [
          {
            "id": "accept_explanation",
            "label": "실수라는 해명을 받아들이고 재교육 안내로 마무리한다",
            "next": "closed_without_check",
            "consequence": "빠르게 종결되지만 해명의 사실 여부를 따로 확인하지 않는다",
            "minutes": 10
          },
          {
            "id": "verify_first",
            "label": "해명과 별개로 최근 접근 로그를 확인해 패턴을 본다",
            "next": "pattern_checked",
            "consequence": "조사에 시간이 더 들지만, 실제 의도와 무관하게 확인 절차 자체가 남는다",
            "minutes": 25
          }
        ]
      },
      {
        "id": "closed_without_check",
        "speaker": "security_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "partial",
        "summary": "한 달 뒤 같은 직원이 비슷한 시도를 또 해서 차단됐다. 처음에 로그를 확인했다면 반복 패턴을 더 일찍 알았을 것이다.",
        "narration": "보안팀장이 두 번째 차단 기록을 보며 말했다. \"이 분, 지난달에도 비슷한 게 있었네요. 그때 조사를 더 해봤으면 좋았을 텐데요.\"",
        "lessons": [
          "본인 해명이 그럴듯해도, 개인정보 유출 시도는 '경위 확인'이 조사의 최소 기준이다",
          "한 번의 실수로 넘긴 기록이, 반복됐을 때 비로소 패턴으로 보인다"
        ]
      },
      {
        "id": "pattern_checked",
        "speaker": "security_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "resolved",
        "summary": "로그 확인 결과 실제로 단순 실수였다는 것이 확인됐고, 그 확인 과정 자체가 감사 대응 자료로 남았다.",
        "narration": "보안팀장이 결과를 보고 말했다. \"로그상으로는 정말 한 번뿐이고 패턴이 없네요. 실수로 결론 내도 되겠습니다.\"",
        "lessons": [
          "해명을 받아들이는 결론은 같아도, 확인 절차를 거쳤다는 기록이 있는 것과 없는 것은 감사 대응력에서 차이가 크다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F22 · DLP 유출 대응",
    "raci": {
      "A": "보안팀장",
      "R": "보안사원",
      "C": "해당 부서"
    }
  },
  {
    "id": "it_service_request",
    "ticketId": "REQ-18",
    "ticketType": "REQ",
    "priority": "P3",
    "requester": "보안팀 단체 채팅",
    "sla": "잠금해제 1시간",
    "telemetry": [
      "ACCOUNT LOCKED",
      "NO ID VERIFICATION",
      "SLA 60m"
    ],
    "title": "긴급 계정 잠금 해제 요청",
    "category": "ITSM(표준 티켓)",
    "difficulty": "하",
    "featured": false,
    "startTime": "10:15",
    "departments": [
      "보안팀",
      "DBA팀"
    ],
    "affectedServices": [
      "itsm",
      "iam"
    ],
    "estMinutes": 4,
    "coreChallenge": "'긴급'이라고 적힌 티켓이 실제로 본인 요청인지 확인하는 절차를 생략하지 않기",
    "briefing": "서비스데스크를 거치지 않고 메신저로 직접 \"제 계정이 잠겨서 급한데 좀 풀어주세요\" 라는 요청이 보안팀 단체 채팅방에 올라왔다. SLA상 계정 잠금은 1시간 내 처리 대상이다.",
    "participants": [
      "security_employee",
      "dba_lead"
    ],
    "player": "security_employee",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "security_employee",
        "listener": "dba_lead",
        "narration": "보안사원이 채팅방 메시지를 봤다. 직원 이름과 사번이 적혀 있지만, 본인 확인 절차 없이 바로 처리해달라는 요청이다. \"급하다고 하는데 바로 풀어드릴까요?\"",
        "facts": [
          "표준 절차: 본인 확인(사내 인증 또는 직속 상사 확인) 후 잠금 해제",
          "채팅방 요청은 본인 확인 단계를 거치지 않은 상태",
          "SLA: 계정 잠금 1시간 내 처리"
        ],
        "choices": [
          {
            "id": "unlock_immediately",
            "label": "사번이 맞으니 바로 잠금을 해제한다 — SLA 안에 처리하는 게 우선",
            "next": "unlocked_without_verify",
            "consequence": "SLA는 지키지만 본인 확인 없이 계정 접근이 복구된다",
            "minutes": 5
          },
          {
            "id": "verify_identity",
            "label": "직속 상사에게 짧게 확인 메시지를 보내고 나서 처리한다",
            "next": "verified_unlock",
            "consequence": "5분 정도 더 걸리지만 본인 확인 절차를 지킨다",
            "minutes": 12
          }
        ]
      },
      {
        "id": "unlocked_without_verify",
        "speaker": "dba_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "partial",
        "summary": "실제로는 본인 요청이 맞았지만, 월간 운영 리포트에서 '본인 확인 절차 누락 건'으로 집계돼 소명이 필요했다.",
        "narration": "DBA팀장이 리포트를 보며 말했다. \"이 건 본인 확인 절차가 비어 있네요. 결과는 문제없었지만 절차는 지켜야죠.\"",
        "lessons": [
          "사번이 맞다는 것과 본인 확인이 끝났다는 것은 다른 이야기다",
          "SLA 시간 안에 처리하는 것과 절차를 지키는 것은 둘 다 만족시킬 수 있는 경우가 많다 — 5분 더 쓰는 것으로 충분할 때가 많다"
        ]
      },
      {
        "id": "verified_unlock",
        "speaker": "dba_lead",
        "listener": "security_employee",
        "terminal": true,
        "result": "resolved",
        "summary": "직속 상사 확인을 거쳐 55분 안에 처리를 완료했고, SLA와 본인 확인 절차 둘 다 지켜졌다.",
        "narration": "DBA팀장이 확인했다. \"상사 확인받고 처리하셨네요. 55분이면 SLA도 문제없습니다.\"",
        "lessons": [
          "본인 확인 절차는 SLA를 못 지킬 핑계가 아니라, 대부분 SLA 범위 안에서 같이 지킬 수 있는 절차다"
        ]
      }
    ],
    "axis": "control",
    "flowRef": "F23 · 표준 ITSM 요청",
    "raci": {
      "A": "DBA팀장",
      "R": "보안사원",
      "C": "요청자 직속상사"
    }
  },
  {
    "id": "monthly_report",
    "ticketId": "OPS-19",
    "ticketType": "OPS",
    "priority": "P3",
    "requester": "경영진 월간보고",
    "sla": "월말 마감",
    "telemetry": [
      "SEC METRIC: 2h",
      "SRV METRIC: 45m",
      "KPI DEFINITION GAP"
    ],
    "title": "월간 운영 리포트 취합",
    "category": "운영 리포팅 및 규제 대응",
    "difficulty": "하",
    "featured": false,
    "startTime": "16:30",
    "departments": [
      "총괄",
      "DBA팀",
      "보안팀",
      "서버팀"
    ],
    "affectedServices": [
      "ops_report",
      "sec_monitoring",
      "server_infra"
    ],
    "estMinutes": 7,
    "coreChallenge": "각 팀의 숫자가 서로 안 맞을 때, 누구 숫자를 기준으로 할지와 왜 안 맞는지를 같이 밝히기",
    "briefing": "월말, DBA팀장이 각 팀의 월간 성과 데이터를 모으고 있다. 보안팀이 보고한 '사건 건수'와 서버팀이 보고한 '장애로 인한 다운타임'이 같은 사건을 가리키는데 서로 다른 시간으로 집계돼 있다.",
    "participants": [
      "dba_lead",
      "security_lead",
      "server_manager",
      "ciso"
    ],
    "player": "dba_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "narration": "DBA팀장이 숫자를 맞춰보다가 멈췄다. \"이번 달 그 사건, 보안팀은 '2시간 사고'라고 보고했는데 서버팀은 '45분 다운타임'이라고 보고했어요. 같은 사건 맞죠?\"",
        "facts": [
          "보안팀 집계: 탐지부터 최종 종결까지 2시간 (조사·보고 포함)",
          "서버팀 집계: 실제 서비스 중단 시간 45분",
          "경영진 보고서에는 숫자 하나만 들어갈 자리가 있음"
        ],
        "choices": [
          {
            "id": "pick_shorter",
            "label": "경영진 보고엔 더 보기 좋은 45분 쪽을 쓴다 — 어차피 같은 사건이니까",
            "next": "misleading_report",
            "consequence": "보고서는 깔끔해 보이지만, 두 숫자가 왜 다른지는 설명되지 않은 채 묻힌다",
            "minutes": 10
          },
          {
            "id": "report_both_with_context",
            "label": "둘 다 적고 '서비스 중단 45분, 전체 대응 완료까지 2시간'이라고 구분해서 쓴다",
            "next": "clarified_report",
            "consequence": "보고서 한 줄이 늘어나지만 두 팀의 집계 기준 차이가 명확해진다",
            "minutes": 20
          }
        ]
      },
      {
        "id": "misleading_report",
        "speaker": "ciso",
        "listener": "dba_lead",
        "terminal": true,
        "result": "partial",
        "summary": "다음 분기 감사에서 외부 감사인이 '사건 대응 시간' 지표의 정의가 리포트마다 다르다는 걸 지적했다.",
        "narration": "CISO가 분기 감사 피드백을 공유하며 짚었다. \"감사인이 우리 월간 보고의 사건 대응 시간 지표 정의가 들쭉날쭉하다고 지적했습니다. 경영진 보고에서 두 기준의 차이를 왜 숨겼나요?\"",
        "lessons": [
          "같은 사건을 가리키는 두 숫자가 다르면, 보기 좋은 쪽을 고르는 게 아니라 정의 차이를 밝히는 게 먼저다"
        ]
      },
      {
        "id": "clarified_report",
        "speaker": "ciso",
        "listener": "dba_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "경영진 보고서에 두 지표가 각각 무엇을 측정하는지 명시됐고, 이후 리포트 양식에도 이 구분이 표준으로 반영됐다.",
        "narration": "CISO가 최종 보고서를 승인했다. \"서비스 중단 시간과 전체 대응 시간을 분리해서 적어주니 경영진 보고도 명확하고 감사 대응도 깔끔하네요. 다음 달부터 공식 양식으로 반영합시다.\"",
        "lessons": [
          "팀마다 다른 측정 기준을 하나의 숫자로 뭉치면 당장은 편해도, 그 숨겨진 차이는 결국 감사나 다음 보고에서 드러난다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F24 · 월간 운영 리포트",
    "raci": {
      "A": "CISO",
      "R": "DBA팀장",
      "C": "보안팀장 · 서버과장"
    }
  },
  {
    "id": "external_audit",
    "ticketId": "OPS-20",
    "ticketType": "OPS",
    "priority": "P2",
    "requester": "연간 외부 감사",
    "sla": "감사 D-18h",
    "telemetry": [
      "AUDIT IN 18h",
      "EX-STAFF PENDING 60d",
      "DISCLOSURE DECISION"
    ],
    "title": "외부 정기 감사 대응",
    "category": "외부 감사 및 규제",
    "difficulty": "중",
    "featured": false,
    "startTime": "15:20",
    "departments": [
      "총괄",
      "DBA팀",
      "보안팀"
    ],
    "affectedServices": [
      "ops_report",
      "iam",
      "dbms"
    ],
    "estMinutes": 8,
    "coreChallenge": "감사 직전 발견된 작은 불일치를, 감사 전에 조용히 고칠지 있는 그대로 보여줄지 판단하기",
    "briefing": "연간 외부 감사 시작 하루 전, DBA팀장이 사전 점검 중 접근권한 목록에 퇴사한 지 두 달 된 직원의 계정이 아직 '비활성화 대기' 상태로 남아 있는 걸 발견했다.",
    "participants": [
      "dba_lead",
      "security_lead",
      "ciso"
    ],
    "player": "dba_lead",
    "isAssumption": false,
    "stages": [
      {
        "id": "start",
        "speaker": "dba_lead",
        "listener": "security_lead",
        "narration": "DBA팀장이 사전 점검표를 보다가 멈췄다. \"이 계정, 두 달 전 퇴사자인데 아직 비활성화가 안 끝나 있네요. 내일 감사인데 어떻게 할까요?\"",
        "facts": [
          "계정은 비활성화 '처리 중' 상태로 두 달간 방치, 실제 로그인 시도는 없었음",
          "원인: 퇴사 처리 담당자가 바뀌는 시기에 티켓이 누락됨",
          "감사까지 남은 시간: 18시간"
        ],
        "choices": [
          {
            "id": "quiet_fix",
            "label": "감사 전에 조용히 비활성화 처리만 끝내고 넘어간다",
            "next": "quiet_fix_exposed",
            "consequence": "계정 상태는 정리되지만, 두 달간 방치됐던 사실 자체는 기록에서 드러나지 않는다",
            "minutes": 15
          },
          {
            "id": "disclose_and_fix",
            "label": "비활성화를 처리하면서, 두 달간 누락됐던 경위와 재발 방지안을 감사 자료에 같이 포함한다",
            "next": "disclosed_properly",
            "consequence": "감사 자료 준비에 시간이 더 들지만, 문제와 개선안을 같이 제시하게 된다",
            "minutes": 35
          }
        ]
      },
      {
        "id": "quiet_fix_exposed",
        "speaker": "ciso",
        "listener": "dba_lead",
        "terminal": true,
        "result": "partial",
        "summary": "감사인이 로그 분석 중 두 달 전 비활성화 처리 지연 흔적을 직접 발견했고, '사전에 인지하고도 보고하지 않은 것 아니냐'는 더 무거운 질문으로 이어졌다.",
        "narration": "CISO가 감사 중간 브리핑 직후 호출했다. \"감사인이 로그에서 어제 급하게 비활성화한 흔적을 짚었습니다. 내부에서 알고도 사전 공유 없이 덮으려 했다는 인상을 주면 감사 신뢰가 크게 흔들립니다.\"",
        "lessons": [
          "감사 전에 문제를 조용히 고치는 것과, 문제를 감추는 것은 감사인 입장에서 구분되지 않는다",
          "스스로 발견한 문제는 감사인이 찾기 전에 먼저 보고하는 쪽이 신뢰를 지킨다"
        ]
      },
      {
        "id": "disclosed_properly",
        "speaker": "ciso",
        "listener": "dba_lead",
        "terminal": true,
        "result": "resolved",
        "summary": "감사인은 두 달 지연을 지적했지만, 자발적으로 발견해 개선안까지 제시한 점을 긍정적으로 평가했다. 담당자 교체 시 인수인계 체크리스트가 새로 생겼다.",
        "narration": "CISO가 감사 결과를 전했다. \"지연 자체는 경미한 권고로 정리됐고, 내부 점검으로 먼저 찾아 개선안까지 제시한 점을 감사인이 높이 평가했습니다. 잘 판단했습니다.\"",
        "lessons": [
          "작은 문제라도 발견 즉시 투명하게 보고하고 개선안을 같이 내는 태도가, 문제 자체보다 감사 결과에 더 큰 영향을 준다"
        ]
      }
    ],
    "axis": "governance",
    "flowRef": "F13 · 외부 정기 감사",
    "raci": {
      "A": "CISO",
      "R": "DBA팀장",
      "C": "보안팀장"
    }
  }
];

  /* 전산실 핵심 서비스 20종 — 물리/논리 5개 서버 랙(각 4블레이드) 배치 */
  var services = [
  {
    "id": "iam",
    "name": "계정 및 신원 관리(IAM)",
    "dept": "보안팀",
    "rack": "RACK-01",
    "rackName": "인증 · 접근통제",
    "unit": "U1",
    "shortName": "IAM 신원관리"
  },
  {
    "id": "dbms",
    "name": "데이터베이스 운영",
    "dept": "DBA팀",
    "rack": "RACK-04",
    "rackName": "DB · 클라우드",
    "unit": "U1",
    "shortName": "운영 DBMS"
  },
  {
    "id": "firewall",
    "name": "방화벽 및 네트워크 분리",
    "dept": "네트워크팀",
    "rack": "RACK-03",
    "rackName": "네트워크 · DMZ",
    "unit": "U1",
    "shortName": "방화벽 · 망분리"
  },
  {
    "id": "server_infra",
    "name": "서버 및 인프라 운영",
    "dept": "서버팀",
    "rack": "RACK-05",
    "rackName": "서버 · 거버넌스",
    "unit": "U1",
    "shortName": "서버 인프라"
  },
  {
    "id": "sec_monitoring",
    "name": "보안 모니터링 및 사건 관리",
    "dept": "보안팀",
    "rack": "RACK-02",
    "rackName": "보안관제 · SOC",
    "unit": "U1",
    "shortName": "보안 모니터링"
  },
  {
    "id": "cloud_saas",
    "name": "클라우드 및 SaaS 관리",
    "dept": "인프라/DevOps팀",
    "rack": "RACK-04",
    "rackName": "DB · 클라우드",
    "unit": "U2",
    "shortName": "클라우드 · K8s"
  },
  {
    "id": "backup_dr",
    "name": "백업 및 재해복구",
    "dept": "인프라/DevOps팀",
    "rack": "RACK-04",
    "rackName": "DB · 클라우드",
    "unit": "U3",
    "shortName": "백업 · DR"
  },
  {
    "id": "cert_crypto",
    "name": "인증서 및 암호화",
    "dept": "보안팀",
    "rack": "RACK-01",
    "rackName": "인증 · 접근통제",
    "unit": "U3",
    "shortName": "암호화·인증서"
  },
  {
    "id": "it_asset",
    "name": "IT 자산 및 라이선스 관리",
    "dept": "인프라/DevOps팀",
    "rack": "RACK-05",
    "rackName": "서버 · 거버넌스",
    "unit": "U2",
    "shortName": "IT 자산·CMDB"
  },
  {
    "id": "vpn",
    "name": "원격접속(VPN)",
    "dept": "네트워크팀",
    "rack": "RACK-03",
    "rackName": "네트워크 · DMZ",
    "unit": "U2",
    "shortName": "VPN 게이트웨이"
  },
  {
    "id": "edr_uem",
    "name": "엔드포인트 보안(EDR/UEM)",
    "dept": "보안팀",
    "rack": "RACK-02",
    "rackName": "보안관제 · SOC",
    "unit": "U3",
    "shortName": "EDR 단말보안"
  },
  {
    "id": "dns_ipam",
    "name": "DNS 및 IPAM",
    "dept": "네트워크팀",
    "rack": "RACK-03",
    "rackName": "네트워크 · DMZ",
    "unit": "U3",
    "shortName": "DNS · IPAM"
  },
  {
    "id": "pam",
    "name": "특권계정 관리(PAM)",
    "dept": "보안팀",
    "rack": "RACK-01",
    "rackName": "인증 · 접근통제",
    "unit": "U2",
    "shortName": "PAM 특권계정"
  },
  {
    "id": "siem",
    "name": "로그 및 SIEM",
    "dept": "보안팀",
    "rack": "RACK-02",
    "rackName": "보안관제 · SOC",
    "unit": "U2",
    "shortName": "SIEM 로그수집"
  },
  {
    "id": "cert_mgmt",
    "name": "인증서 관리 고도화",
    "dept": "보안팀",
    "rack": "RACK-01",
    "rackName": "인증 · 접근통제",
    "unit": "U4",
    "shortName": "인증서 자동갱신"
  },
  {
    "id": "dlp",
    "name": "DLP(데이터손실방지)",
    "dept": "보안팀",
    "rack": "RACK-02",
    "rackName": "보안관제 · SOC",
    "unit": "U4",
    "shortName": "DLP 유출방지"
  },
  {
    "id": "itsm",
    "name": "ITSM(변경·문제·요청 관리)",
    "dept": "DBA팀",
    "rack": "RACK-05",
    "rackName": "서버 · 거버넌스",
    "unit": "U3",
    "shortName": "ITSM 티켓"
  },
  {
    "id": "cloud_cost",
    "name": "클라우드 비용 최적화",
    "dept": "인프라/DevOps팀",
    "rack": "RACK-04",
    "rackName": "DB · 클라우드",
    "unit": "U4",
    "shortName": "클라우드 비용"
  },
  {
    "id": "vendor_mgmt",
    "name": "외주 솔루션 관리",
    "dept": "DBA팀",
    "rack": "RACK-03",
    "rackName": "네트워크 · DMZ",
    "unit": "U4",
    "shortName": "외주·협력 연동"
  },
  {
    "id": "ops_report",
    "name": "운영 리포팅 및 규제 대응",
    "dept": "DBA팀",
    "rack": "RACK-05",
    "rackName": "서버 · 거버넌스",
    "unit": "U4",
    "shortName": "리포팅 · 감사"
  }
];

  return {
    roster: roster,
    scenarios: scenarios,
    services: services,
  };
})();
