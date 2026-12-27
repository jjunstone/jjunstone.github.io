#!/usr/bin/env python3
"""
Project #9 (Classic ASP 보안 현대화) v2.2 업데이트 원클릭 패치 스크립트
- etc/Images/Classic_ASP_Modernization.svg: Entra ID(OIDC·보안 그룹 RBAC) + Razor Pages 자산 관리 CRUD 데모(사내 테스트 IIS 검증 중) 반영
- portfolio/projects.html: Project #9 카드·태그·추천문구·상세문서(01~06)·ADR-005(Entra ID 전환) 반영
- career.html & etc/files/resume.html: 설계 단계 → 자산 관리 CRUD 데모 파일럿 & Entra ID 연동 기준으로 정합성 통일

Usage (레포 최상위 폴더 jjunstone.github.io 에서 실행):
    python update_project9_entra_razor.py
"""
import json
import os
import re
import sys

NEW_SVG = json.loads("\"<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" viewBox=\\\"0 0 1280 760\\\" width=\\\"1280\\\" height=\\\"760\\\" font-family=\\\"Pretendard, 'Malgun Gothic', -apple-system, BlinkMacSystemFont, sans-serif\\\">\\n  <defs>\\n    <linearGradient id=\\\"bgGrad\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"1\\\" y2=\\\"1\\\">\\n      <stop offset=\\\"0%\\\" stop-color=\\\"#070e1d\\\"/>\\n      <stop offset=\\\"50%\\\" stop-color=\\\"#0b1529\\\"/>\\n      <stop offset=\\\"100%\\\" stop-color=\\\"#091324\\\"/>\\n    </linearGradient>\\n    <linearGradient id=\\\"cardGrad\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"0\\\" y2=\\\"1\\\">\\n      <stop offset=\\\"0%\\\" stop-color=\\\"#111f38\\\"/>\\n      <stop offset=\\\"100%\\\" stop-color=\\\"#0c172c\\\"/>\\n    </linearGradient>\\n    <linearGradient id=\\\"accentCardGrad\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"0\\\" y2=\\\"1\\\">\\n      <stop offset=\\\"0%\\\" stop-color=\\\"#14294a\\\"/>\\n      <stop offset=\\\"100%\\\" stop-color=\\\"#0e1e38\\\"/>\\n    </linearGradient>\\n    <linearGradient id=\\\"greenCardGrad\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"0\\\" y2=\\\"1\\\">\\n      <stop offset=\\\"0%\\\" stop-color=\\\"#0f2b2e\\\"/>\\n      <stop offset=\\\"100%\\\" stop-color=\\\"#0b1f26\\\"/>\\n    </linearGradient>\\n    <marker id=\\\"arrowBlue\\\" viewBox=\\\"0 0 10 10\\\" refX=\\\"8\\\" refY=\\\"5\\\" markerWidth=\\\"7\\\" markerHeight=\\\"7\\\" orient=\\\"auto-start-reverse\\\">\\n      <path d=\\\"M 1 1.5 L 8.5 5 L 1 8.5 z\\\" fill=\\\"#38bdf8\\\"/>\\n    </marker>\\n    <marker id=\\\"arrowGreen\\\" viewBox=\\\"0 0 10 10\\\" refX=\\\"8\\\" refY=\\\"5\\\" markerWidth=\\\"7\\\" markerHeight=\\\"7\\\" orient=\\\"auto-start-reverse\\\">\\n      <path d=\\\"M 1 1.5 L 8.5 5 L 1 8.5 z\\\" fill=\\\"#34d399\\\"/>\\n    </marker>\\n    <marker id=\\\"arrowPurple\\\" viewBox=\\\"0 0 10 10\\\" refX=\\\"8\\\" refY=\\\"5\\\" markerWidth=\\\"7\\\" markerHeight=\\\"7\\\" orient=\\\"auto-start-reverse\\\">\\n      <path d=\\\"M 1 1.5 L 8.5 5 L 1 8.5 z\\\" fill=\\\"#818cf8\\\"/>\\n    </marker>\\n    <marker id=\\\"arrowAmber\\\" viewBox=\\\"0 0 10 10\\\" refX=\\\"8\\\" refY=\\\"5\\\" markerWidth=\\\"7\\\" markerHeight=\\\"7\\\" orient=\\\"auto-start-reverse\\\">\\n      <path d=\\\"M 1 1.5 L 8.5 5 L 1 8.5 z\\\" fill=\\\"#fbbf24\\\"/>\\n    </marker>\\n  </defs>\\n\\n  <rect width=\\\"1280\\\" height=\\\"760\\\" fill=\\\"url(#bgGrad)\\\"/>\\n\\n  <!-- HEADER -->\\n  <text x=\\\"36\\\" y=\\\"34\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" letter-spacing=\\\"1.4\\\" fill=\\\"#fbbf24\\\">APP SECURITY · PILOT DEMO</text>\\n  <rect x=\\\"1098\\\" y=\\\"16\\\" width=\\\"146\\\" height=\\\"24\\\" rx=\\\"5\\\" fill=\\\"#2a2217\\\" stroke=\\\"#d97706\\\" stroke-width=\\\"1\\\"/>\\n  <text x=\\\"1171\\\" y=\\\"32\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" font-weight=\\\"600\\\" fill=\\\"#fde68a\\\">APP-SEC-009 (v2.2)</text>\\n  <text x=\\\"640\\\" y=\\\"46\\\" text-anchor=\\\"middle\\\" font-size=\\\"21\\\" font-weight=\\\"700\\\" fill=\\\"#f8fafc\\\">Classic ASP → .NET 10 LTS · Entra ID 보안 현대화 아키텍처</text>\\n  <text x=\\\"640\\\" y=\\\"72\\\" text-anchor=\\\"middle\\\" font-size=\\\"13\\\" fill=\\\"#94a3b8\\\">Classic ASP 125파일 · web.config 33개 분석 → Razor Pages + Entra ID(보안 그룹 RBAC) 자산 관리 CRUD 데모 · 사내 테스트 IIS 검증 중</text>\\n\\n  <!-- LEFT PANEL: 접속 · Entra ID 인증 · IIS 병행 라우팅 -->\\n  <rect x=\\\"28\\\" y=\\\"96\\\" width=\\\"248\\\" height=\\\"500\\\" rx=\\\"12\\\" fill=\\\"url(#cardGrad)\\\" stroke=\\\"#1e3a5f\\\" stroke-width=\\\"1.4\\\"/>\\n  <text x=\\\"152\\\" y=\\\"124\\\" text-anchor=\\\"middle\\\" font-size=\\\"13.5\\\" font-weight=\\\"700\\\" fill=\\\"#e2e8f0\\\">접속 · Entra ID · IIS 라우팅</text>\\n  <line x1=\\\"46\\\" y1=\\\"136\\\" x2=\\\"258\\\" y2=\\\"136\\\" stroke=\\\"#1e3a5f\\\" stroke-width=\\\"1\\\"/>\\n\\n  <!-- Browser -->\\n  <rect x=\\\"44\\\" y=\\\"148\\\" width=\\\"216\\\" height=\\\"84\\\" rx=\\\"9\\\" fill=\\\"#0a1528\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"58\\\" y=\\\"170\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#7dd3fc\\\">사내 Browser (Client)</text>\\n  <text x=\\\"58\\\" y=\\\"189\\\" font-size=\\\"11\\\" fill=\\\"#cbd5e1\\\">• 기존 HTML/CSS/JS UI 유지</text>\\n  <text x=\\\"58\\\" y=\\\"206\\\" font-size=\\\"11\\\" fill=\\\"#cbd5e1\\\">• UTF-8 전면 통일 (EUC-KR 제거)</text>\\n  <text x=\\\"58\\\" y=\\\"223\\\" font-size=\\\"11\\\" fill=\\\"#34d399\\\">• Anti-Forgery (CSRF) 토큰 적용</text>\\n\\n  <line x1=\\\"152\\\" y1=\\\"232\\\" x2=\\\"152\\\" y2=\\\"250\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.8\\\" marker-end=\\\"url(#arrowBlue)\\\"/>\\n\\n  <!-- Microsoft Entra ID (NEW) -->\\n  <rect x=\\\"44\\\" y=\\\"254\\\" width=\\\"216\\\" height=\\\"104\\\" rx=\\\"9\\\" fill=\\\"#102542\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.5\\\"/>\\n  <text x=\\\"58\\\" y=\\\"276\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#f8fafc\\\">Microsoft Entra ID (OIDC)</text>\\n  <text x=\\\"58\\\" y=\\\"295\\\" font-size=\\\"10.5\\\" font-weight=\\\"600\\\" fill=\\\"#7dd3fc\\\">인증 전환 · 데모 모듈 연동 검증 중</text>\\n  <line x1=\\\"58\\\" y1=\\\"303\\\" x2=\\\"244\\\" y2=\\\"303\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"58\\\" y=\\\"320\\\" font-size=\\\"10.8\\\" fill=\\\"#e2e8f0\\\">• 보안 그룹(Security Group) RBAC</text>\\n  <text x=\\\"58\\\" y=\\\"336\\\" font-size=\\\"10.8\\\" fill=\\\"#cbd5e1\\\">• SSO · MFA · Conditional Access</text>\\n  <text x=\\\"58\\\" y=\\\"352\\\" font-size=\\\"10.2\\\" fill=\\\"#34d399\\\">• 앱 할당 그룹 필터링 (Overage 방지)</text>\\n\\n  <line x1=\\\"152\\\" y1=\\\"358\\\" x2=\\\"152\\\" y2=\\\"376\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.8\\\" marker-end=\\\"url(#arrowBlue)\\\"/>\\n\\n  <!-- IIS Strangler Fig -->\\n  <rect x=\\\"44\\\" y=\\\"380\\\" width=\\\"216\\\" height=\\\"106\\\" rx=\\\"9\\\" fill=\\\"url(#accentCardGrad)\\\" stroke=\\\"#60a5fa\\\" stroke-width=\\\"1.3\\\"/>\\n  <text x=\\\"58\\\" y=\\\"402\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#f8fafc\\\">IIS (사내 테스트 · 병행 배포)</text>\\n  <text x=\\\"58\\\" y=\\\"421\\\" font-size=\\\"11\\\" font-weight=\\\"700\\\" fill=\\\"#34d399\\\">Strangler Fig 점진 전환</text>\\n  <text x=\\\"58\\\" y=\\\"439\\\" font-size=\\\"10.8\\\" fill=\\\"#cbd5e1\\\">• 자산 CRUD 데모 → .NET 10 호스팅</text>\\n  <text x=\\\"58\\\" y=\\\"456\\\" font-size=\\\"10.8\\\" fill=\\\"#cbd5e1\\\">• 기존 .asp URL 호환 리다이렉트</text>\\n  <text x=\\\"58\\\" y=\\\"473\\\" font-size=\\\"10.5\\\" fill=\\\"#fbbf24\\\">• 장애 시 구버전 즉시 원복 경로 확보</text>\\n\\n  <line x1=\\\"152\\\" y1=\\\"486\\\" x2=\\\"152\\\" y2=\\\"504\\\" stroke=\\\"#94a3b8\\\" stroke-width=\\\"1.5\\\" stroke-dasharray=\\\"4 3\\\" marker-end=\\\"url(#arrowAmber)\\\"/>\\n\\n  <!-- Legacy Classic ASP -->\\n  <rect x=\\\"44\\\" y=\\\"508\\\" width=\\\"216\\\" height=\\\"74\\\" rx=\\\"9\\\" fill=\\\"#131624\\\" stroke=\\\"#64748b\\\" stroke-width=\\\"1.2\\\" stroke-dasharray=\\\"5 3\\\"/>\\n  <text x=\\\"58\\\" y=\\\"529\\\" font-size=\\\"12\\\" font-weight=\\\"700\\\" fill=\\\"#cbd5e1\\\">기존 Classic ASP (AS-IS)</text>\\n  <text x=\\\"58\\\" y=\\\"547\\\" font-size=\\\"10.5\\\" fill=\\\"#94a3b8\\\">• 125파일 · 33 config 미전환 병행 유지</text>\\n  <text x=\\\"58\\\" y=\\\"564\\\" font-size=\\\"10.5\\\" fill=\\\"#fbbf24\\\">• 롤백 안전망 &amp; CRUD 1:1 결과 대조</text>\\n\\n  <!-- Main horizontal arrow into TO-BE -->\\n  <line x1=\\\"260\\\" y1=\\\"432\\\" x2=\\\"306\\\" y2=\\\"432\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"2.2\\\" marker-end=\\\"url(#arrowBlue)\\\"/>\\n\\n  <!-- CENTER PANEL: TO-BE .NET 10 LTS -->\\n  <rect x=\\\"310\\\" y=\\\"96\\\" width=\\\"654\\\" height=\\\"500\\\" rx=\\\"12\\\" fill=\\\"url(#cardGrad)\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.5\\\"/>\\n  <rect x=\\\"328\\\" y=\\\"110\\\" width=\\\"136\\\" height=\\\"22\\\" rx=\\\"5\\\" fill=\\\"#12315c\\\"/>\\n  <text x=\\\"396\\\" y=\\\"125\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" font-weight=\\\"700\\\" fill=\\\"#7dd3fc\\\">TO-BE · .NET 10 LTS</text>\\n  <text x=\\\"478\\\" y=\\\"126\\\" font-size=\\\"14.5\\\" font-weight=\\\"700\\\" fill=\\\"#f8fafc\\\">IntranetApp 단일 통합 앱 (Modular Monolith · ADR 11건)</text>\\n\\n  <!-- Program.cs Middleware -->\\n  <rect x=\\\"328\\\" y=\\\"146\\\" width=\\\"618\\\" height=\\\"82\\\" rx=\\\"9\\\" fill=\\\"#132345\\\" stroke=\\\"#60a5fa\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"346\\\" y=\\\"169\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#93c5fd\\\">Program.cs — Microsoft.Identity.Web (Entra ID OIDC) &amp; Default Deny 인가 계층</text>\\n  <rect x=\\\"346\\\" y=\\\"180\\\" width=\\\"184\\\" height=\\\"36\\\" rx=\\\"6\\\" fill=\\\"#0b172d\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"438\\\" y=\\\"202\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" fill=\\\"#e2e8f0\\\">보안 헤더(CSP) · 전역 예외 은닉</text>\\n  <rect x=\\\"542\\\" y=\\\"180\\\" width=\\\"194\\\" height=\\\"36\\\" rx=\\\"6\\\" fill=\\\"#0b172d\\\" stroke=\\\"#38bdf8\\\"/>\\n  <text x=\\\"639\\\" y=\\\"202\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" font-weight=\\\"600\\\" fill=\\\"#7dd3fc\\\">FallbackPolicy (Default Deny)</text>\\n  <rect x=\\\"748\\\" y=\\\"180\\\" width=\\\"182\\\" height=\\\"36\\\" rx=\\\"6\\\" fill=\\\"#0b172d\\\" stroke=\\\"#34d399\\\"/>\\n  <text x=\\\"839\\\" y=\\\"202\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" font-weight=\\\"600\\\" fill=\\\"#6ee7b7\\\">Entra 보안 그룹 [Authorize]</text>\\n\\n  <line x1=\\\"637\\\" y1=\\\"228\\\" x2=\\\"637\\\" y2=\\\"250\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"1.8\\\" marker-end=\\\"url(#arrowBlue)\\\"/>\\n\\n  <!-- Razor Pages -->\\n  <rect x=\\\"328\\\" y=\\\"254\\\" width=\\\"302\\\" height=\\\"108\\\" rx=\\\"9\\\" fill=\\\"#0a1528\\\" stroke=\\\"#34d399\\\" stroke-width=\\\"1.4\\\"/>\\n  <text x=\\\"344\\\" y=\\\"277\\\" font-size=\\\"13\\\" font-weight=\\\"700\\\" fill=\\\"#6ee7b7\\\">Pages/ (Razor Pages · 데모 구현 중)</text>\\n  <text x=\\\"344\\\" y=\\\"297\\\" font-size=\\\"11.2\\\" fill=\\\"#e2e8f0\\\">• 기존 .asp 화면 → .cshtml + .cshtml.cs 전환</text>\\n  <text x=\\\"344\\\" y=\\\"316\\\" font-size=\\\"11.2\\\" font-weight=\\\"700\\\" fill=\\\"#34d399\\\">• Admin/ 자산 관리 CRUD 데모 완성 · 테스트 중</text>\\n  <text x=\\\"344\\\" y=\\\"335\\\" font-size=\\\"11.2\\\" fill=\\\"#cbd5e1\\\">• SelfService/ (전사 셀프서비스 확산 대상)</text>\\n  <text x=\\\"344\\\" y=\\\"352\\\" font-size=\\\"10.5\\\" fill=\\\"#7dd3fc\\\">• Razor 자동 HTML 인코딩 (XSS 원천 방어)</text>\\n\\n  <!-- Minimal APIs -->\\n  <rect x=\\\"644\\\" y=\\\"254\\\" width=\\\"302\\\" height=\\\"108\\\" rx=\\\"9\\\" fill=\\\"#0a1528\\\" stroke=\\\"#818cf8\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"660\\\" y=\\\"277\\\" font-size=\\\"13\\\" font-weight=\\\"700\\\" fill=\\\"#a5b4fc\\\">Endpoints/ (Minimal APIs)</text>\\n  <text x=\\\"660\\\" y=\\\"297\\\" font-size=\\\"11.2\\\" fill=\\\"#cbd5e1\\\">• 기존 AJAX 운영 API 41개 단계적 대체</text>\\n  <text x=\\\"660\\\" y=\\\"316\\\" font-size=\\\"11.2\\\" fill=\\\"#cbd5e1\\\">• 기존 AJAX JSON 응답 포맷 100% 호환</text>\\n  <text x=\\\"660\\\" y=\\\"335\\\" font-size=\\\"11.2\\\" fill=\\\"#cbd5e1\\\">• 엔드포인트별 Entra 보안 그룹 정책 강제</text>\\n  <text x=\\\"660\\\" y=\\\"352\\\" font-size=\\\"10.5\\\" fill=\\\"#94a3b8\\\">• wwwroot/ 정적 리소스(CSS·JS) 그대로 이식</text>\\n\\n  <line x1=\\\"479\\\" y1=\\\"362\\\" x2=\\\"479\\\" y2=\\\"384\\\" stroke=\\\"#34d399\\\" stroke-width=\\\"1.8\\\" marker-end=\\\"url(#arrowGreen)\\\"/>\\n  <line x1=\\\"795\\\" y1=\\\"362\\\" x2=\\\"795\\\" y2=\\\"384\\\" stroke=\\\"#818cf8\\\" stroke-width=\\\"1.8\\\" marker-end=\\\"url(#arrowPurple)\\\"/>\\n\\n  <!-- Common 5 -->\\n  <rect x=\\\"328\\\" y=\\\"388\\\" width=\\\"618\\\" height=\\\"102\\\" rx=\\\"9\\\" fill=\\\"url(#greenCardGrad)\\\" stroke=\\\"#34d399\\\" stroke-width=\\\"1.3\\\"/>\\n  <text x=\\\"346\\\" y=\\\"411\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#6ee7b7\\\">Common/ — 전 모듈이 공유하는 중앙 보안·운영 기반 5종</text>\\n  <rect x=\\\"344\\\" y=\\\"422\\\" width=\\\"112\\\" height=\\\"54\\\" rx=\\\"6\\\" fill=\\\"#0a1822\\\" stroke=\\\"#10b981\\\"/>\\n  <text x=\\\"400\\\" y=\\\"443\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">DbHelper</text>\\n  <text x=\\\"400\\\" y=\\\"460\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#a7f3d0\\\">연결 팩토리·시크릿분리</text>\\n  <rect x=\\\"463\\\" y=\\\"422\\\" width=\\\"112\\\" height=\\\"54\\\" rx=\\\"6\\\" fill=\\\"#0a1822\\\" stroke=\\\"#38bdf8\\\"/>\\n  <text x=\\\"519\\\" y=\\\"443\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">UserHelper</text>\\n  <text x=\\\"519\\\" y=\\\"460\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#7dd3fc\\\">Entra 클레임·IP 추출</text>\\n  <rect x=\\\"582\\\" y=\\\"422\\\" width=\\\"112\\\" height=\\\"54\\\" rx=\\\"6\\\" fill=\\\"#0a1822\\\" stroke=\\\"#10b981\\\"/>\\n  <text x=\\\"638\\\" y=\\\"443\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">AuditLogHelper</text>\\n  <text x=\\\"638\\\" y=\\\"460\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#a7f3d0\\\">모든 쓰기 작업 감사</text>\\n  <rect x=\\\"701\\\" y=\\\"422\\\" width=\\\"112\\\" height=\\\"54\\\" rx=\\\"6\\\" fill=\\\"#0a1822\\\" stroke=\\\"#10b981\\\"/>\\n  <text x=\\\"757\\\" y=\\\"443\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">MailHelper</text>\\n  <text x=\\\"757\\\" y=\\\"460\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#a7f3d0\\\">DBMail·수신처 외부화</text>\\n  <rect x=\\\"820\\\" y=\\\"422\\\" width=\\\"112\\\" height=\\\"54\\\" rx=\\\"6\\\" fill=\\\"#0a1822\\\" stroke=\\\"#10b981\\\"/>\\n  <text x=\\\"876\\\" y=\\\"443\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">ConfigCode</text>\\n  <text x=\\\"876\\\" y=\\\"460\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#a7f3d0\\\">공통 코드 조회 공용화</text>\\n\\n  <!-- Data Access & Secret Isolation -->\\n  <rect x=\\\"328\\\" y=\\\"504\\\" width=\\\"618\\\" height=\\\"76\\\" rx=\\\"9\\\" fill=\\\"#0a1324\\\" stroke=\\\"#254975\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"346\\\" y=\\\"527\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#38bdf8\\\">Data Access &amp; Secret Isolation</text>\\n  <text x=\\\"346\\\" y=\\\"548\\\" font-size=\\\"11.2\\\" fill=\\\"#e2e8f0\\\">• Dapper + Microsoft.Data.SqlClient — @param 100% 강제 · VARCHAR DbString(IsAnsi=true) · 동적 정렬 화이트리스트</text>\\n  <text x=\\\"346\\\" y=\\\"567\\\" font-size=\\\"11.2\\\" fill=\\\"#cbd5e1\\\">• appsettings.Production.json / 환경변수 분리(.gitignore) · Entra ID 앱 시크릿·그룹 매핑 설정 외부화</text>\\n\\n  <!-- Arrow to Right Panel -->\\n  <line x1=\\\"964\\\" y1=\\\"450\\\" x2=\\\"994\\\" y2=\\\"450\\\" stroke=\\\"#38bdf8\\\" stroke-width=\\\"2\\\" marker-end=\\\"url(#arrowBlue)\\\"/>\\n\\n  <!-- RIGHT PANEL: DB 격리 · 파일럿 진행 현황 -->\\n  <rect x=\\\"998\\\" y=\\\"96\\\" width=\\\"254\\\" height=\\\"500\\\" rx=\\\"12\\\" fill=\\\"url(#cardGrad)\\\" stroke=\\\"#1e3a5f\\\" stroke-width=\\\"1.4\\\"/>\\n  <text x=\\\"1125\\\" y=\\\"124\\\" text-anchor=\\\"middle\\\" font-size=\\\"14\\\" font-weight=\\\"700\\\" fill=\\\"#e2e8f0\\\">DB 격리 · 파일럿 현황</text>\\n  <line x1=\\\"1016\\\" y1=\\\"136\\\" x2=\\\"1234\\\" y2=\\\"136\\\" stroke=\\\"#1e3a5f\\\" stroke-width=\\\"1\\\"/>\\n\\n  <!-- SQL Server -->\\n  <rect x=\\\"1014\\\" y=\\\"152\\\" width=\\\"222\\\" height=\\\"148\\\" rx=\\\"9\\\" fill=\\\"#0a1528\\\" stroke=\\\"#6366f1\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"1028\\\" y=\\\"175\\\" font-size=\\\"13\\\" font-weight=\\\"700\\\" fill=\\\"#a5b4fc\\\">SQL Server 환경 분리</text>\\n  <rect x=\\\"1028\\\" y=\\\"188\\\" width=\\\"194\\\" height=\\\"46\\\" rx=\\\"6\\\" fill=\\\"#0f2b2e\\\" stroke=\\\"#34d399\\\"/>\\n  <text x=\\\"1040\\\" y=\\\"207\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#6ee7b7\\\">테스트 DB (테스트 IIS 연동)</text>\\n  <text x=\\\"1040\\\" y=\\\"224\\\" font-size=\\\"10.2\\\" fill=\\\"#cbd5e1\\\">자산 CRUD 데모 · 회귀 대조 중</text>\\n  <rect x=\\\"1028\\\" y=\\\"242\\\" width=\\\"194\\\" height=\\\"46\\\" rx=\\\"6\\\" fill=\\\"#1b182c\\\" stroke=\\\"#818cf8\\\"/>\\n  <text x=\\\"1040\\\" y=\\\"261\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#c7d2fe\\\">운영 SQL Server (격리)</text>\\n  <text x=\\\"1040\\\" y=\\\"278\\\" font-size=\\\"10.2\\\" fill=\\\"#94a3b8\\\">설계 고도화·검수 후 단계 컷오버</text>\\n\\n  <!-- Roadmap -->\\n  <rect x=\\\"1014\\\" y=\\\"316\\\" width=\\\"222\\\" height=\\\"264\\\" rx=\\\"9\\\" fill=\\\"#0a1426\\\" stroke=\\\"#254975\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"1028\\\" y=\\\"340\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#fbbf24\\\">진행 현황 (데모 검증 중)</text>\\n  <line x1=\\\"1028\\\" y1=\\\"350\\\" x2=\\\"1222\\\" y2=\\\"350\\\" stroke=\\\"#1e3a5f\\\"/>\\n\\n  <rect x=\\\"1028\\\" y=\\\"360\\\" width=\\\"194\\\" height=\\\"38\\\" rx=\\\"5\\\" fill=\\\"#0f2b2e\\\" stroke=\\\"#34d399\\\"/>\\n  <text x=\\\"1038\\\" y=\\\"376\\\" font-size=\\\"10.8\\\" font-weight=\\\"700\\\" fill=\\\"#6ee7b7\\\">✓ Stage 0 · 전수 분석·1차 설계</text>\\n  <text x=\\\"1038\\\" y=\\\"391\\\" font-size=\\\"9.8\\\" fill=\\\"#cbd5e1\\\">125파일·33 config · ADR 11건</text>\\n\\n  <rect x=\\\"1028\\\" y=\\\"406\\\" width=\\\"194\\\" height=\\\"44\\\" rx=\\\"5\\\" fill=\\\"#102542\\\" stroke=\\\"#38bdf8\\\"/>\\n  <text x=\\\"1038\\\" y=\\\"422\\\" font-size=\\\"10.8\\\" font-weight=\\\"700\\\" fill=\\\"#7dd3fc\\\">▶ Stage 1~2 · 기반·Entra ID</text>\\n  <text x=\\\"1038\\\" y=\\\"438\\\" font-size=\\\"9.8\\\" fill=\\\"#cbd5e1\\\">OIDC 로그인 · 보안 그룹 RBAC 연동</text>\\n\\n  <rect x=\\\"1028\\\" y=\\\"458\\\" width=\\\"194\\\" height=\\\"52\\\" rx=\\\"5\\\" fill=\\\"#2a2217\\\" stroke=\\\"#fbbf24\\\" stroke-width=\\\"1.3\\\"/>\\n  <text x=\\\"1038\\\" y=\\\"475\\\" font-size=\\\"10.8\\\" font-weight=\\\"700\\\" fill=\\\"#fde68a\\\">★ Stage 3 · 자산 CRUD 데모</text>\\n  <text x=\\\"1038\\\" y=\\\"490\\\" font-size=\\\"9.8\\\" fill=\\\"#e2e8f0\\\">Razor Pages 1개 모듈 완성</text>\\n  <text x=\\\"1038\\\" y=\\\"503\\\" font-size=\\\"9.8\\\" fill=\\\"#fbbf24\\\">사내 테스트 IIS 통합 검증 중</text>\\n\\n  <rect x=\\\"1028\\\" y=\\\"518\\\" width=\\\"194\\\" height=\\\"48\\\" rx=\\\"5\\\" fill=\\\"#0f1d36\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"1038\\\" y=\\\"535\\\" font-size=\\\"10.8\\\" font-weight=\\\"600\\\" fill=\\\"#e2e8f0\\\">Stage 4~5 · 설계 고도화·확산</text>\\n  <text x=\\\"1038\\\" y=\\\"550\\\" font-size=\\\"9.8\\\" fill=\\\"#94a3b8\\\">내부(75)→셀프(29)→운영 컷오버</text>\\n\\n  <!-- BOTTOM BAR: 7 Security Pillars -->\\n  <rect x=\\\"28\\\" y=\\\"614\\\" width=\\\"1224\\\" height=\\\"106\\\" rx=\\\"10\\\" fill=\\\"#0b1528\\\" stroke=\\\"#1e3a5f\\\" stroke-width=\\\"1.2\\\"/>\\n  <text x=\\\"48\\\" y=\\\"640\\\" font-size=\\\"12.5\\\" font-weight=\\\"700\\\" fill=\\\"#60a5fa\\\">7대 보안 아키텍처 강화 기준 (자산 관리 CRUD 데모 적용 · AI 보조 개발 검증 게이트)</text>\\n\\n  <rect x=\\\"48\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"129\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">① SQLi 차단</text>\\n  <text x=\\\"129\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#94a3b8\\\">Dapper @param 100%</text>\\n\\n  <rect x=\\\"219\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"300\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">② 시크릿 분리</text>\\n  <text x=\\\"300\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#94a3b8\\\">환경변수 · .gitignore</text>\\n\\n  <rect x=\\\"390\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#38bdf8\\\"/>\\n  <text x=\\\"471\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#7dd3fc\\\">③ 신뢰 경계</text>\\n  <text x=\\\"471\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#cbd5e1\\\">Entra 클레임 · IP 추출</text>\\n\\n  <rect x=\\\"561\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"642\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">④ XSS·CSRF·CSP</text>\\n  <text x=\\\"642\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#94a3b8\\\">Razor · 프레임워크 방어</text>\\n\\n  <rect x=\\\"732\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#34d399\\\"/>\\n  <text x=\\\"813\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#6ee7b7\\\">⑤ Default Deny</text>\\n  <text x=\\\"813\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#cbd5e1\\\">Entra 보안그룹 RBAC</text>\\n\\n  <rect x=\\\"903\\\" y=\\\"654\\\" width=\\\"162\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"984\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">⑥ 알림 외부화</text>\\n  <text x=\\\"984\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#94a3b8\\\">Notifications 설정 분리</text>\\n\\n  <rect x=\\\"1074\\\" y=\\\"654\\\" width=\\\"158\\\" height=\\\"50\\\" rx=\\\"6\\\" fill=\\\"#101f38\\\" stroke=\\\"#254975\\\"/>\\n  <text x=\\\"1153\\\" y=\\\"675\\\" text-anchor=\\\"middle\\\" font-size=\\\"11.5\\\" font-weight=\\\"700\\\" fill=\\\"#f1f5f9\\\">⑦ 감사·예외 은닉</text>\\n  <text x=\\\"1153\\\" y=\\\"693\\\" text-anchor=\\\"middle\\\" font-size=\\\"10\\\" fill=\\\"#94a3b8\\\">AuditLog · 오류 은닉</text>\\n\\n  <text x=\\\"640\\\" y=\\\"744\\\" text-anchor=\\\"middle\\\" font-size=\\\"11\\\" fill=\\\"#64748b\\\">※ 본 도식은 전체 설계 고도화 및 Razor Pages·Entra ID 기반 자산 관리 CRUD 데모(사내 테스트 IIS 검증 중) 기준이며, 도메인·경로·테이블명은 일반화 표기되었습니다.</text>\\n</svg>\"")

NEW_CARD_9 = """  {
    id: 9,
    priority: 11,
    domain: 'Application Architecture',
    status: 'In Progress',
    title: 'Classic ASP 보안 현대화',
    tags: ['.NET 10 LTS', 'Razor Pages', 'Entra ID', 'C#', 'Dapper', 'SQL Server', 'IIS', 'Classic ASP'],
    desc: '사내 인트라넷 Classic ASP 125개 파일·33개 web.config를 전수 분석하고, .NET 10 LTS(Razor Pages)·Entra ID 보안 그룹 기반 RBAC으로 전체 설계를 고도화하는 한편 자산 관리 CRUD 데모 모듈을 완성해 사내 테스트 IIS에서 검증 중입니다.',
    icon: 'security'
  },"""

NEW_DOCS_9 = """  mkDoc(9, '01', [
    { type: 'metaTable', rows: [
      ['문서명', 'Classic ASP 레거시 보안 현대화 — 마스터 설계 및 파일럿 검증서 (v2.2)'],
      ['프로젝트명', '사내 인트라넷 Classic ASP 보안 현대화'],
      ['문서번호', 'APP-SEC-009'],
      ['프로젝트 상태', 'In Progress (전체 설계 고도화 병행 · 자산 관리 CRUD 데모 사내 테스트 IIS 검증 중)'],
      ['목표 기술 스택', 'ASP.NET Core 10 (LTS) · C# · Razor Pages · Entra ID (OIDC · 보안 그룹 RBAC) · Minimal APIs · Dapper · IIS · SQL Server'],
      ['전수 조사 · 파일럿', 'ASP 125개 · web.config 33개 전수 분류 완료 / 자산 관리 CRUD 데모 1종 구현 · Entra ID 연동 테스트 IIS 검증 중'],
    ]},
    { type: 'text', content: '전 직원이 사용하는 사내 Classic ASP(VBScript) 인트라넷을 **보안 강화**와 **기술 스택 최신화(.NET 10 LTS / C# / Razor Pages)**를 목표로 단계적 무중단 전환하는 현대화 프로젝트입니다. 전체 125개 파일·33개 web.config 분석과 1차 마스터 설계를 완료한 데 이어, 인증 체계를 **Microsoft Entra ID(OIDC · 보안 그룹 기반 RBAC)**로 전환 설계하고 **자산 관리 CRUD 데모 모듈 1종을 Razor Pages로 구현해 사내 테스트 IIS에서 통합 검증 중**입니다.' },
    { type: 'heading', text: '추진 배경' },
    { type: 'text', content: '오래된 Classic ASP 기반 사내 시스템은 유지보수성과 보안 통제 측면에서 구조적 개선 수요가 누적되어 있었습니다. 다만 오랜 기간 쌓인 사내 운영 규칙과 자산·대여·권한 관리 흐름이 코드 전반에 녹아 있어 단순 문법 변환이나 일괄 재개발로는 업무 연속성을 보장할 수 없었습니다. 따라서 기존 동작을 100% 이해한 뒤, 현대적인 보안 통제와 Entra ID 기반 인증·인가 체계를 내재화하면서 안전하게 전환하는 **점진적 현대화(Strangler Fig)** 전략을 수립하고 파일럿 데모로 먼저 검증하고 있습니다.' },
    { type: 'heading', text: '현황 및 문제점' },
    { type: 'flow', steps: ['Classic ASP 125개 · 분산 web.config 33개 (AS-IS)', '레거시 스택 유지보수 한계 · 분산 권한 관리 · 인코딩 혼재 (과제)', '.NET 10 LTS(Razor Pages) · Entra ID 보안 그룹 RBAC · 데모 파일럿 검증 (진행 중)'] },
    { type: 'heading', text: '현재 완료된 조사·설계 및 데모 파일럿 범위' },
    { type: 'list', items: [
      '사내 인트라넷 전체 **Classic ASP 125개 파일** 및 폴더별 **web.config 33개** 전수 인벤토리 분류 완료',
      '1차 파일럿 대상 **자산 관리 화면 8개**(단독 조회형 3개 · 복합 CRUD형 5개) 및 **운영 API 42개** 코드 구조 분석 완료',
      '인증·권한 체계를 **Microsoft Entra ID(OIDC) + Entra ID 보안 그룹 기반 RBAC**으로 전환하는 아키텍처 설계 반영 (ADR 11건 · 7대 보안 강화)',
      '**Razor Pages 기반 자산 관리 CRUD 데모 모듈 1종**을 구현 완료하고, Entra ID 로그인 및 보안 그룹 권한 제어를 연동해 **사내 테스트 IIS 환경에서 통합 테스트 진행 중**',
    ]},
  ]),
  mkDoc(9, '02', [
    { type: 'heading', text: '목표 및 개선 경계선' },
    { type: 'text', content: '프로젝트 목표인 **보안 강화 + 런타임·인증 체계 최신화**에 정확히 집중하기 위해 개선 경계선을 명확히 그었습니다. 보안·인증(Entra ID)·안정성 항목은 신규 구조에서 필수 개선하되, **1차 전환에서는 기존 UI(HTML/CSS/JS)·비즈니스 동작·DB 스키마·삭제 정책·AJAX 응답 포맷을 100% 호환 유지**해 리팩터링 버그 혼입을 원천 차단합니다.' },
    { type: 'heading', text: '핵심 설계 결정 요약 (ADR 11건)' },
    { type: 'table', headers: ['결정 영역', '확정 내용 (v2.2)', '핵심 근거'], rows: [
      ['운영 · 호스팅 환경', '기존 Windows + IIS + SQL Server 내부망 기반 병행 배포', '기존 사내 인프라 및 Classic ASP와의 Strangler Fig 병행 운영 마찰 최소화'],
      ['기술 스택', 'ASP.NET Core 10 (LTS) + Razor Pages + Minimal APIs + Dapper', '.NET 9(STS)은 2026-11-10 지원 종료 → 2028-11-14까지 지원되는 LTS 채택 필수'],
      ['인증 · 인가 체계', 'Microsoft Entra ID (OIDC) + Entra ID 보안 그룹 기반 RBAC', '기존 Windows 인증의 도메인 PC 종속성 해소, M365 SSO·MFA·조건부 액세스 일원화 및 33개 web.config 통합'],
      ['화면 · 인코딩', 'Razor Pages 기반 기존 HTML / CSS / JS 최대한 유지, UTF-8 전면 통일', '사용자 혼란 0, 불필요한 SPA 재개발 배제, 기존 EUC-KR/UTF-8 혼재 해소'],
      ['앱 구성', '단일 통합 앱(Modular Monolith) + 경로별 Entra 보안 그룹 정책 분리', '공통 유틸·정적 리소스·전역 보안 정책 일괄 강제 및 1인 유지보수 최적화'],
      ['개발 · 테스트 DB', '운영 DB와 격리된 테스트 DB + 사내 테스트 IIS 연동 검증', '운영 DB 직접 조작 사고 원천 방지, 안전한 CRUD 데모 회귀 테스트 환경 확보'],
      ['접근 통제 기본값', 'FallbackPolicy(Default Deny) + 앱 할당 보안 그룹 필터링 + #if DEBUG 이중 잠금', '미지정 경로 차단, Group Overage 토큰 크기 제한 예방, 로컬 시뮬레이션 운영 빌드 차단'],
      ['URL · 전환 방식', '신규 깔끔한 URL 기본 + 기존 .asp 호환/리다이렉트, 별도 경로/포트 병행 검증', '기존 사내 즐겨찾기·미전환 링크 보존 및 장애 시 신속한 원복 경로 확보'],
      ['공용화 범위', '공통 유틸 5종(Db · User · AuditLog · Mail · ConfigCode) + 설정 통합', 'Entra ID 클레임 기반 주체 식별, 메일·공통 코드·DB 연결 일괄 공용화'],
      ['형상관리 · 배포', '로컬 Git 1인 버전 관리 + 모듈 단위 검수 후 테스트 IIS → 운영 단계 배포', '시크릿 파일 .gitignore 제외, 파일별 검증 커밋으로 이력·롤백 안전망 확보'],
      ['개선 경계선', '보안·인증 필수 개선 + 1차 비즈니스·DB·삭제 방식 100% 호환 유지', '범위 팽창(Scope Creep) 방지 및 기존 ASP 대비 결과 일치 검증 용이성 확보'],
    ]},
    { type: 'heading', text: '비기능 요구사항 (NFR)' },
    { type: 'list', items: [
      '신뢰 경계(Trust Boundary) 재확립: 클라이언트 폼에서 넘어온 작성자 ID·IP 값을 신뢰하지 않고 서버 측 Entra ID 인증 클레임과 Remote IP에서 직접 추출',
      '최소 권한(Least Privilege): Entra ID로 인증된 사용자라도 경로·모듈별 명시적 Entra ID 보안 그룹 정책이 없으면 화면·API 호출을 기본 차단(Default Deny)',
      '운영 연속성: 운영 시스템을 덮어쓰지 않고 사내 테스트 IIS 병행 검증을 거쳐 승인된 모듈부터 전환하며, 백업 기반 원복 절차를 실측 검증',
    ]},
  ]),
  mkDoc(9, '03', [
    { type: 'heading', text: 'End-to-End 요청 및 보안 통제 흐름 (TO-BE)' },
    { type: 'architecture', image: '../etc/Images/Classic_ASP_Modernization.svg' },
    { type: 'flow', steps: ['Browser (UTF-8 · CSRF 토큰)', 'Microsoft Entra ID (OIDC · SSO · MFA)', 'IIS (URL Rewrite · 사내 테스트/병행 라우팅)', 'Middleware (보안 헤더 · 전역 예외)', 'Authorization Policy (Default Deny · Entra 보안 그룹)', 'Razor Pages / Minimal APIs', 'Common 5종 (Dapper @param · AuditLog)', 'SQL Server (테스트/운영 분리)'] },
    { type: 'heading', text: '단일 통합 앱 4폴더 구조 (Modular Monolith)' },
    { type: 'code', code: `IntranetApp/
├── .gitignore                   # appsettings.Development/Production.json, bin/, obj/, publish/ 제외
├── Program.cs                   # Microsoft.Identity.Web(Entra ID OIDC), Default Deny, 보안 그룹 RBAC, 보안 헤더
├── appsettings.json             # 공통 기본 설정 (ClientSecret·DB 비밀번호·운영 수신자 제외)
├── Common/                      # ★ 전 모듈이 공유하는 공통 기반 5종
│   ├── DbHelper.cs              # SQL Server 연결 팩토리 (레거시 평문 연결 파일 대체)
│   ├── UserHelper.cs            # Entra ID 인증 클레임(UPN/ObjectId) & 실제 Remote IP 서버 측 추출
│   ├── AuditLogHelper.cs        # 감사 로그 테이블 기록 공용 함수
│   ├── MailHelper.cs            # SQL Server DBMail 저장 프로시저 파라미터 호출 공용화
│   └── ConfigCodeHelper.cs      # 공통 코드 테이블 조회 공용화
├── Pages/                       # 기존 화면(.asp → .cshtml + .cshtml.cs, Razor Pages)
│   ├── Shared/                  # 공통 레이아웃 및 모달 컴포넌트
│   ├── Admin/                   # ★ 자산 관리 CRUD 데모 구현 완료(사내 테스트 IIS 검증 중) · 내부 관리 도구
│   └── SelfService/             # 전사 타 부서 셀프서비스 확산 대상 화면
├── Endpoints/                   # 기존 AJAX 운영 엔드포인트 41개 단계적 대체 (Minimal APIs)
└── wwwroot/                     # 기존 정적 리소스(CSS · JS · 이미지 · 폰트) 그대로 이식`, caption: '기존 Classic ASP 파일 구조와 1:1 매핑되면서 Entra ID 인증·공통 보안·DB·감사 기반을 중앙 통제하는 4폴더 구조 (경로·도메인 일반화).' },
    { type: 'heading', text: '전환 시 적용하는 7대 보안 아키텍처 강화 설계' },
    { type: 'table', headers: ['보안 영역', '레거시 구조적 개선 목표', 'ASP.NET Core 10 해결 설계 (TO-BE)'], rows: [
      ['① 쿼리 보안 (SQLi 차단)', '레거시 동적 문자열 쿼리 패턴의 구조적 제거', 'Dapper @param 파라미터 바인딩 100% 강제 (동적 정렬·연산자는 화이트리스트 switch만 허용)'],
      ['② 설정·시크릿 분리', '애플리케이션 코드와 DB·Entra ID 설정의 물리적 분리', 'appsettings.Production.json 또는 IIS 환경변수로 분리하고 .gitignore로 저장소 유출 차단'],
      ['③ 신뢰 경계 (Trust Boundary)', '클라이언트 요청 값에 의존하지 않는 서버 측 주체 식별 확립', '서버 측 UserHelper가 Entra ID OIDC 인증 클레임(UPN/ObjectId)과 실제 Remote IP 직접 추출'],
      ['④ 웹 방어 (XSS·CSRF·헤더)', '출력 인코딩·요청 위조 방지·보안 헤더의 프레임워크 일괄 통제', 'Razor 자동 HTML 인코딩(XSS) + Anti-Forgery 토큰(CSRF) + 전역 보안 헤더 미들웨어(CSP 등)'],
      ['⑤ 권한 정책 통합 (Default Deny)', '33개 폴더에 분산된 web.config 규칙의 중앙화 및 최소 권한 적용', 'FallbackPolicy(Default Deny) + 경로별 Entra ID 보안 그룹 정책([Authorize(Policy)]) 일괄 적용 · 앱 할당 그룹 필터링으로 Group Overage 방지'],
      ['⑥ 알림 설정 외부화', '코드 내 고정 수신처 대신 환경별 알림 설정 일원화', '모든 알림 수신처를 설정 파일의 Notifications 섹션으로 분리해 개발/운영 전환 용이화'],
      ['⑦ 감사 추적 · 예외 은닉', '쓰기 작업 감사 로그 일관성 확보 및 내부 시스템 오류 은닉', '모든 쓰기·메일 작업에서 AuditLogHelper 일관 호출 + 전역 예외 핸들러로 내부 오류 은닉'],
    ]},
    { type: 'heading', text: '로컬 개발 시뮬레이션 이중 안전장치' },
    { type: 'text', content: '로컬 개발 PC에서 권한별 화면을 테스트하기 위한 가상 사용자 시뮬레이션 기능은 **#if DEBUG 전처리기와 IsDevelopment() 환경 체크의 이중 조건**으로 감싸, 운영용 Release 빌드(dotnet publish) 산출물에는 해당 코드 자체가 포함되지 않도록 설계했습니다.' },
  ]),
  mkDoc(9, '04', [
    { type: 'text', content: '현재 프로젝트는 **전체 확산 설계 고도화와 파일럿 데모 검증을 병행**하는 단계입니다. **Razor Pages + Entra ID(보안 그룹 RBAC) + Dapper** 기반으로 **자산 관리 CRUD 데모 모듈 1종을 완성해 사내 테스트 IIS에 배포하고 통합 테스트 중**이며, 전체 125개 파일의 운영 전환은 데모 검증 결과와 설계 고도화를 반영해 단계적으로 추진합니다.' },
    { type: 'heading', text: '단계별 전환 및 파일럿 검증 현황' },
    { type: 'table', headers: ['단계', '대상 범위', '핵심 검증 포인트 및 현황'], rows: [
      ['Stage 0 · 전수 분석·설계 (완료 / 고도화 병행)', 'ASP 125개·web.config 33개 분류, 테스트 DB·SDK 확보, Entra ID 전환 설계 반영', '전수 분석 및 1차 합의 완료 · 전체 모듈용 Entra ID 보안 그룹 매트릭스 고도화 병행'],
      ['Stage 1~2 · 공통 기반 & Entra ID 연동 (데모 적용)', 'IntranetApp 골조, Common 5종, Entra ID(OIDC) 로그인·보안 그룹 RBAC, 전역 보안 미들웨어', 'Entra ID 로그인 → 보안 그룹 클레임 인가(Default Deny) → DB 조회 End-to-End 동작 확인'],
      ['Stage 3 · 자산 관리 CRUD 데모 (사내 테스트 IIS 검증 중)', 'Razor Pages 기반 자산 관리 CRUD 모듈 1종 완성 및 사내 테스트 IIS 배포', 'Entra ID 로그인·보안 그룹별 접근통제·조회/등록/수정/삭제·감사로그 동작을 기존 ASP와 대조 테스트 중'],
      ['Stage 4~5 · 확산 및 운영 컷오버 (예정)', '팀 내부 관리 도구(75개) → 전사 셀프서비스(29개) → 구버전 단계적 종료', '모듈별 검수·병행 배포 및 백업 기반 원복 절차 실측 검증 후 운영 전환'],
    ]},
    { type: 'heading', text: 'AI 보조 개발 통제 프로세스 (AI Engineering Harness)' },
    { type: 'flow', steps: ['레거시 코드·SQL 분석', 'Blueprint 규칙 기반 Razor Pages/C# 변환', '보안·Entra ID 권한 리뷰', '테스트 IIS 배포 및 기존 ASP 결과 대조', '엔지니어 최종 검수 · 파일 단위 Git 커밋'] },
    { type: 'checklist', items: [
      '모든 SQL 쿼리에 Dapper 파라미터 바인딩(@param) · 동적 정렬 화이트리스트 적용 및 VARCHAR 컬럼 조회 시 DbString(IsAnsi = true)으로 NVARCHAR 암시적 형변환(Index Scan 강등) 방지 확인',
      '외부 API 연동 시 IHttpClientFactory 사용으로 소켓 고갈(TIME_WAIT) 방지 및 클라이언트 폼의 사용자 ID·IP 입력 제거(서버 측 Entra ID 클레임 UserHelper 추출) 확인',
      '모든 쓰기·메일 작업의 AuditLogHelper 호출 및 페이지·엔드포인트별 Entra ID 보안 그룹 [Authorize(Policy)] 적용 확인',
      'DB 접속 정보·Entra ID ClientSecret·알림 수신처·그룹 ID 매핑의 설정 파일/환경변수 분리 확인',
      '빌드 통과, 테스트 IIS 내 Entra ID 로그인·CRUD 회귀 검증, 기존 ASP 결과 일치 확인 후 파일 단위 Git 커밋',
    ]},
    { type: 'heading', text: '테스트 환경 및 데모 배포 구성' },
    { type: 'text', content: '**.NET 10 LTS SDK** 개발 환경과 운영 DB에서 분리된 테스트 DB 구성을 마친 뒤, **자산 관리 CRUD 데모 모듈을 사내 테스트 IIS에 배포**해 실제 브라우저 환경에서 Entra ID OIDC 로그인, 보안 그룹 기반 메뉴·기능 접근통제, CRUD 및 감사 로그 적재까지 통합 테스트하고 있습니다.' },
  ]),
  mkDoc(9, '05', [
    { type: 'heading', text: '주요 아키텍처 의사결정 (ADR)' },
    { type: 'decision', qid: 'ADR-001', question: '왜 로컬에 이미 설치된 .NET 9 대신 .NET 10 (LTS)을 확정했는가?', alternative: '개발 PC에 설치된 .NET 9(STS) SDK를 그대로 사용해 즉시 구현에 착수', chosen: '.NET 10 (LTS, 2028-11-14 공식 지원) 채택', reason: '.NET 9은 2026-11-10 지원이 종료되는 STS 버전이므로, 보안 강화를 목적으로 하는 신규 전환에서 지원 종료 런타임을 채택하는 리스크를 사전에 차단하기 위함' },
    { type: 'decision', qid: 'ADR-002', question: '왜 ORM(EF Core) 대신 Dapper를 데이터 접근 계층으로 선택했는가?', alternative: 'Entity Framework Core로 기존 레거시 테이블 전체를 엔티티 모델링', chosen: 'Dapper + Microsoft.Data.SqlClient', reason: '수십 개 레거시 테이블의 역설계 비용을 피하고, 기존 다중 결과셋(QueryMultipleAsync) 및 조건부 쿼리 패턴과 호환되면서도 @param 바인딩으로 SQL Injection을 100% 차단하기 위함' },
    { type: 'decision', qid: 'ADR-003', question: '왜 Node.js/Python 백엔드나 React/Vue SPA 재개발 대신 Razor Pages를 택했는가?', alternative: '백엔드를 Node.js/Python으로 전환하거나 프론트엔드를 SPA로 전면 재구축', chosen: 'ASP.NET Core Razor Pages + 기존 HTML/CSS/JS 유지', reason: '기존 Classic ASP 페이지 구조(.asp → .cshtml + .cshtml.cs)와 1:1 대응되어 전환 공수와 현업 사용자 혼란을 최소화하면서도, 서버 측 렌더링·자동 XSS 인코딩·CSRF 토큰 방어를 프레임워크 차원에서 기본 제공받기 위함' },
    { type: 'decision', qid: 'ADR-004', question: '왜 모듈별 다중 앱이나 일괄 교체가 아닌 단일 앱 + Strangler Fig인가?', alternative: '기능별 개별 웹 앱 분리 또는 전체 125개 파일 일괄 빅뱅(Big-Bang) 전환', chosen: '단일 통합 앱(Modular Monolith) + IIS 병행 점진 전환', reason: '공통 유틸 5종·정적 리소스·전역 보안 정책을 한 곳에서 일괄 강제해 1인 유지보수 복잡도를 낮추고, 장애 시 기존 ASP로 즉시 복구할 수 있는 안전망을 확보하기 위함' },
    { type: 'decision', qid: 'ADR-005', question: '왜 초기 IIS Windows 통합 인증에서 Microsoft Entra ID(OIDC) + 보안 그룹 RBAC으로 전환했는가?', alternative: '기존 IIS Windows 통합 인증(Kerberos/NTLM)과 온프레미스 AD 그룹만 그대로 유지', chosen: 'Microsoft Entra ID (OIDC / Microsoft.Identity.Web) + Entra ID 보안 그룹 기반 RBAC', reason: '사내 도메인 조인 PC에만 종속되는 Windows 인증의 한계를 해소하고, 전사 M365 SSO·MFA·조건부 액세스(Conditional Access) 정책으로 인증 보안을 일원화하며 향후 클라우드 확장 시 인증 재설계 비용을 없애기 위함 (앱 할당 보안 그룹 필터링으로 JWT Group Overage 토큰 크기 제한도 함께 대응)' },
    { type: 'heading', text: '설계 고도화 · 파일럿 과정에서 추적 중인 오픈 이슈' },
    { type: 'issue', problem: '전체 125개 파일 중 구버전·백업 추정 파일과 폴더 간 중복 추정 파일이 혼재해 불필요한 전환 공수와 혼선 위험이 존재함', resolution: 'PowerShell 전체 참조 스캔 및 IIS 접속 로그 대조를 통해 실사용 여부를 확인한 뒤, 검토 승인을 거쳐 미사용 파일은 폐기([SKIP])로 확정할 계획' },
    { type: 'issue', problem: '기존 Classic ASP(Windows 인증)와 신규 .NET 10(Entra ID OIDC)을 Strangler Fig로 병행 운영하는 과도기 동안 인증 세션과 사용자 식별자 정합성 유지가 필요함', resolution: '전환 모듈 단위로 진입 경로를 분리해 독립 세션을 유지하고, DB 감사 로그·작성자 식별은 Entra ID 클레임과 사내 공통 사용자 ID 매핑으로 일관성을 맞추도록 데모에서 검증 중' },
    { type: 'issue', problem: '33개 폴더별 web.config 권한 규칙을 Entra ID 보안 그룹 체계로 재매핑하고, 사용자 소속 그룹 과다 시 발생하는 토큰 크기 제한(Group Overage)을 예방해야 함', resolution: '자산 관리 CRUD 데모에서 Entra ID 보안 그룹 기반 RBAC 동작을 우선 검증 중이며, 앱에 할당된 보안 그룹만 클레임에 발행하도록 구성해 전 모듈 확산 기준을 정비하고 있음' },
  ]),
  mkDoc(9, '06', [
    { type: 'heading', text: '현재까지의 진척 현황 (데모 파일럿 테스트 중)' },
    { type: 'metric', items: [
      { value: '125개 · 33개', label: 'Classic ASP 파일 및 폴더별 web.config 전수 분류 완료' },
      { value: 'CRUD 데모 1종', label: 'Razor Pages 자산 관리 CRUD 구현 · 사내 테스트 IIS 검증 중' },
      { value: 'Entra ID 연동', label: 'OIDC 로그인 · 보안 그룹 RBAC 데모 적용 및 확산 설계 중' },
      { value: '7대 보안 · 11대 ADR', label: '보안 아키텍처 강화 설계 및 단계적 전환 기준 정립' },
    ]},
    { type: 'heading', text: '향후 검증 및 성과 측정 계획' },
    { type: 'text', content: '데모 테스트 완료 범위와 운영 환경 확산 완료 범위를 명확히 구분해 관리합니다. 사내 테스트 IIS 데모 검증을 마친 뒤 Stage 4~5 진행에 따라 아래 항목의 **운영 실측 수치**를 확보해 문서를 갱신할 예정입니다.' },
    { type: 'list', items: [
      '전환·검증 지표: 모듈별 전환 완료 파일 수, 기존 ASP 대비 조회·CRUD 회귀 테스트 통과율',
      '인증·보안 검증 지표: Entra ID 보안 그룹별 비인가 접근 차단(Default Deny) 부정 테스트 및 7대 보안 강화 항목 적용률',
      '운영 안정성 지표: IIS 병행 배포 소요 시간 및 백업 기반 구버전 롤백 실측 소요 시간 (설계 목표 1분 내 원복 검증)',
      '클라우드 확장 검토: 이미 반영한 Entra ID 인증 기반 위에 향후 Azure App Service · Key Vault 등 PaaS 전환 시 대안 아키텍처 비교 정리 병행',
    ]},
    { type: 'heading', text: '회고 (설계 고도화 · 데모 파일럿 단계)' },
    { type: 'retro', content: '코드를 바로 뜯어고치지 않고 125개 파일과 33개 권한 설정을 먼저 전수 조사한 덕분에, 설계 중간에 **인증 체계를 Windows Auth에서 Entra ID(OIDC · 보안 그룹 RBAC)로 격상**하는 요구가 들어왔을 때도 Common 5종과 Middleware 경계 안에서 깔끔하게 수용할 수 있었습니다. 특히 설계서에 그치지 않고 **Razor Pages + Entra ID 기반 자산 관리 CRUD 데모 모듈을 직접 구현해 사내 테스트 IIS에 올려 검증**하면서, 실제 인증 클레임 매핑과 레거시 호환성 이슈를 확산 전에 조기에 잡아낼 수 있다는 확신을 얻었습니다.' },
  ]),"""


def detect_eol(raw_bytes):
    return "\r\n" if b"\r\n" in raw_bytes else "\n"


def write_preserving_eol(path, text, eol):
    norm = text.replace("\r\n", "\n")
    if eol == "\r\n":
        norm = norm.replace("\n", "\r\n")
    with open(path, "wb") as f:
        f.write(norm.encode("utf-8"))


def main():
    root = os.getcwd()
    f_svg = os.path.join(root, "etc", "Images", "Classic_ASP_Modernization.svg")
    f_proj = os.path.join(root, "portfolio", "projects.html")
    f_career = os.path.join(root, "career.html")
    f_resume = os.path.join(root, "etc", "files", "resume.html")

    for p in (f_proj, f_career, f_resume):
        if not os.path.isfile(p):
            print("[ERROR] 레포 최상위 폴더(jjunstone.github.io)에서 실행해 주세요.")
            print(f"        찾을 수 없는 파일: {p}")
            sys.exit(1)

    # 1. Update Classic_ASP_Modernization.svg
    os.makedirs(os.path.dirname(f_svg), exist_ok=True)
    with open(f_svg, "w", encoding="utf-8", newline="\n") as f:
        f.write(NEW_SVG)
    print(f"[1/4] etc/Images/Classic_ASP_Modernization.svg 업데이트 완료 ({len(NEW_SVG.encode('utf-8'))/1024:.1f} KB)")

    # 2. Update portfolio/projects.html
    raw = open(f_proj, "rb").read()
    eol = detect_eol(raw)
    txt = raw.decode("utf-8").replace("\r\n", "\n")

    card_pat = re.compile(r"  \{\n    id: 9,\n[\s\S]*?\n  \},")
    assert card_pat.search(txt), "id: 9 card block not found in portfolio/projects.html"
    txt, n_card = card_pat.subn(lambda _: NEW_CARD_9, txt, count=1)

    docs_pat = re.compile(r"  mkDoc\(9, '01', \[[\s\S]*?mkDoc\(9, '06', \[[\s\S]*?\n  \]\),")
    assert docs_pat.search(txt), "mkDoc(9, '01'..'06') block not found in portfolio/projects.html"
    txt, n_docs = docs_pat.subn(lambda _: NEW_DOCS_9, txt, count=1)

    old_rec = "{ id: 9, reason: 'Classic ASP 125개 파일의 .NET 10 LTS 보안 현대화 아키텍처를 설계한 경험입니다.' }"
    new_rec = "{ id: 9, reason: 'Classic ASP 125개 파일의 .NET 10 LTS(Razor Pages)·Entra ID 보안 현대화 설계 및 자산 관리 CRUD 데모를 구축한 경험입니다.' }"
    n_rec = 0
    if old_rec in txt:
        txt = txt.replace(old_rec, new_rec, 1)
        n_rec = 1
    elif new_rec in txt:
        n_rec = 1

    write_preserving_eol(f_proj, txt, eol)
    print(f"[2/4] portfolio/projects.html 업데이트 완료 (카드={n_card}, 상세문서01~06={n_docs}, 추천문구={n_rec})")

    # 3. Update career.html
    raw_c = open(f_career, "rb").read()
    eol_c = detect_eol(raw_c)
    txt_c = raw_c.decode("utf-8").replace("\r\n", "\n")
    career_pairs = [
        (
            "Classic ASP 125개 파일·33개 web.config의 .NET 10 LTS 현대화 아키텍처(ADR 10건) 사전 설계 합의를 마치고 파일럿 전환을 준비 중입니다.",
            "Classic ASP 125개 파일·33개 web.config의 .NET 10 LTS(Razor Pages)·Entra ID 보안 현대화 아키텍처를 설계하고, 자산 관리 CRUD 데모 모듈을 완성해 사내 테스트 IIS에서 검증 중입니다."
        ),
        (
            '<a href="./portfolio/projects.html#project-9">Classic ASP 현대화 설계 →</a>',
            '<a href="./portfolio/projects.html#project-9">Classic ASP 보안 현대화 →</a>'
        ),
        (
            '<span class="stack-tag work" data-note="Classic ASP 보안 현대화 아키텍처 설계(전환 준비)">C# / .NET 10 LTS (설계)</span>',
            '<span class="stack-tag work" data-note="Classic ASP 보안 현대화(Razor Pages · Entra ID 데모 구현 및 사내 테스트 IIS 검증)">C# / .NET 10 LTS · Razor Pages (파일럿)</span>'
        ),
        (
            '<span class="stack-tag work" data-note="SQL 파라미터화 기반 데이터 접근 설계">Dapper (설계)</span>',
            '<span class="stack-tag work" data-note="SQL 파라미터화 기반 자산 관리 CRUD 데이터 접근 구현">Dapper (파일럿)</span>'
        ),
    ]
    c_changed = 0
    for old_s, new_s in career_pairs:
        if old_s in txt_c:
            txt_c = txt_c.replace(old_s, new_s, 1)
            c_changed += 1
        elif new_s in txt_c:
            c_changed += 1
        else:
            print(f"      [WARN] career.html 패턴 미일치: {old_s[:50]}...")
    write_preserving_eol(f_career, txt_c, eol_c)
    print(f"[3/4] career.html 정합성 업데이트 완료 ({c_changed}/{len(career_pairs)}건)")

    # 4. Update etc/files/resume.html
    raw_r = open(f_resume, "rb").read()
    eol_r = detect_eol(raw_r)
    txt_r = raw_r.decode("utf-8").replace("\r\n", "\n")
    resume_pairs = [
        (
            "<strong>레거시 현대화(설계) · 엔터프라이즈 AI</strong> — 사내 Classic ASP(125개 파일·33개 web.config)의 .NET 10 LTS 현대화 마스터 아키텍처 설계(ADR 10건·Stage 0 합의 완료, 파일럿 착수 준비),",
            "<strong>레거시 현대화(파일럿) · 엔터프라이즈 AI</strong> — 사내 Classic ASP(125개 파일·33개 web.config)의 .NET 10 LTS(Razor Pages)·Entra ID(보안 그룹 RBAC) 현대화 아키텍처 설계 및 자산 관리 CRUD 데모 모듈 구현·사내 테스트 IIS 검증,"
        ),
        (
            "C# / .NET 10 LTS (설계) · Dapper (설계)",
            "C# / .NET 10 LTS · Razor Pages (파일럿) · Dapper (파일럿)"
        ),
    ]
    r_changed = 0
    for old_s, new_s in resume_pairs:
        if old_s in txt_r:
            txt_r = txt_r.replace(old_s, new_s, 1)
            r_changed += 1
        elif new_s in txt_r:
            r_changed += 1
        else:
            print(f"      [WARN] resume.html 패턴 미일치: {old_s[:50]}...")
    write_preserving_eol(f_resume, txt_r, eol_r)
    print(f"[4/4] etc/files/resume.html 정합성 업데이트 완료 ({r_changed}/{len(resume_pairs)}건)")

    print()
    print("============================================================")
    print(" 완료! Project #9 (Entra ID + Razor Pages CRUD 데모) 반영 끝!")
    print(" 다음 명령어로 스크립트를 지우고 GitHub에 푸시하세요:")
    print("   del update_project9_entra_razor.py   (Mac/Linux: rm update_project9_entra_razor.py)")
    print('   git add -A && git commit -m "Update Project #9 with Entra ID RBAC and Razor Pages CRUD demo status" && git push')
    print("============================================================")


if __name__ == "__main__":
    main()
