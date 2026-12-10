/**
 * IT TEAM SIMULATOR — UI 레이어
 *
 * 레이아웃:
 *  - 상단: 브랜드·네비·진행 중 티켓·가상시간·CISO 운영 리포트 버튼
 *  - 좌측: ITSM 티켓 큐 (P1~P3 · INC/REQ/OPS 필터 · 중요도순/24h 일과순 · 블레이드 연동 필터)
 *  - 중앙 상단: 전산실 서버 랙 & NOC 관제 월 (5개 랙 × 4블레이드 클릭 CMDB 연동 + 실시간 지표)
 *  - 중앙 하단: 전산보안실 오피스 평면도 & 유리벽 상황실 (14인 벡터 캐릭터 + 관할 팀 하이라이트)
 *  - 우측: 티켓 브리핑·RACI·직전 조치 피드백·현장 로그(`>_`)·의사결정 + 보고 스레드
 *  - 하단: 사건 타임라인
 *
 * 판단·집계 로직은 이 파일에 없다. 전부 ITSimDomain에서 읽어온다.
 */
(function () {
  'use strict';

  var Data = window.ITSimData;
  var Domain = window.ITSimDomain;
  var Avatars = window.ITSimAvatars;
  var avatarUidSeq = 0;

  var STORAGE_KEY = 'it_team_sim_results_v1';
  var ZONE_ORDER = ['총괄', 'DBA팀', '보안팀', '네트워크팀', '인프라/DevOps팀', '서버팀'];
  var RACK_ORDER = ['RACK-01', 'RACK-02', 'RACK-03', 'RACK-04', 'RACK-05'];

  var app = document.getElementById('app');
  var session = null;             // 현재 진행 중인 ITSimDomain 세션
  var selectedPersonId = null;    // 상세 모달을 보고 있는 담당자 ID
  var selectedServiceId = null;   // NOC 랙에서 클릭한 서비스 블레이드 ID (CMDB 연동)
  var scorecardOpen = false;      // CISO 운영 평가 리포트 모달 열림 여부
  var activeFilter = 'ALL';       // 'ALL' | 'INC' | 'REQ' | 'OPS'
  var sortMode = 'priority';      // 'priority' | 'shift'
  var evidenceCollapsed = false;  // 현장 로그/설정 근거 접기 여부
  var threadCollapsed = false;
  var timelineCollapsed = false;
  var completedMap = loadCompleted();
  var motionReady = false;
  var motionLib = null;

  (async function loadMotion() {
    try {
      motionLib = await import('https://cdn.jsdelivr.net/npm/motion@11/+esm');
      motionReady = true;
      document.documentElement.classList.add('motion-ready');
    } catch (e) {
      motionReady = false;
    }
  })();

  // 전역 ESC 닫기 리스너는 최초 1회만 등록 (리스너 누수 방지)
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (scorecardOpen) {
      scorecardOpen = false;
      draw('modal-close');
    } else if (selectedPersonId) {
      selectedPersonId = null;
      draw('modal-close');
    }
  });

  function loadCompleted() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveCompleted(state) {
    completedMap[state.scenario.id] = {
      result: state.result,
      elapsedMinutes: state.elapsedMinutes,
      stepCount: state.stepCount,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedMap));
    } catch (e) {
      // ignore
    }
  }

  function clearCompleted() {
    completedMap = {};
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
  }

  function getResultStatus(scenarioId) {
    var rec = Domain.normalizeRecord(completedMap[scenarioId]);
    return rec ? rec.result : null;
  }

  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function byId(id) {
    for (var i = 0; i < Data.roster.length; i++) {
      if (Data.roster[i].id === id) return Data.roster[i];
    }
    return null;
  }

  function serviceById(id) {
    for (var i = 0; i < Data.services.length; i++) {
      if (Data.services[i].id === id) return Data.services[i];
    }
    return null;
  }

  function scenarioById(id) {
    for (var i = 0; i < Data.scenarios.length; i++) {
      if (Data.scenarios[i].id === id) return Data.scenarios[i];
    }
    return null;
  }

  function parseMinutes(hhmm) {
    if (!hhmm) return 540;
    var p = hhmm.split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }

  function getVisibleScenarios() {
    var list = Data.scenarios.slice();
    if (selectedServiceId) {
      list = list.filter(function (s) {
        return (s.affectedServices || []).indexOf(selectedServiceId) !== -1;
      });
    }
    if (activeFilter !== 'ALL') {
      list = list.filter(function (s) { return s.ticketType === activeFilter; });
    }
    if (sortMode === 'shift') {
      list.sort(function (a, b) {
        return parseMinutes(a.startTime) - parseMinutes(b.startTime);
      });
    }
    return list;
  }

  function renderAvatar(person, opts) {
    if (!person) return '';
    if (Avatars && typeof Avatars.renderAvatar === 'function') {
      avatarUidSeq += 1;
      var o = opts ? Object.assign({}, opts, { uid: avatarUidSeq }) : { uid: avatarUidSeq };
      return Avatars.renderAvatar(person, o);
    }
    var text = esc(person.badge || (person.shortLabel || person.name || '').slice(0, 2));
    return '<span class="org-avatar" style="--role-color:' + esc(person.color) + '">' + text + '</span>';
  }

  function renderTeamIcon(deptName, size) {
    if (Avatars && typeof Avatars.renderTeamIcon === 'function') {
      return Avatars.renderTeamIcon(deptName, size);
    }
    return '';
  }

  function computeRolesState() {
    var modes = {};
    Data.roster.forEach(function (r) { modes[r.id] = 'idle'; });
    if (!session) return modes;

    var state = session.getState();
    var scenario = state.scenario;
    var stage = session.currentStage();

    scenario.participants.forEach(function (pid) {
      var mode = 'standby';
      if (stage && stage.speaker === pid) mode = 'speaking';
      else if (stage && stage.listener === pid) mode = 'listening';

      if (scenario.player === pid) {
        mode = (mode === 'standby') ? 'player' : mode + '-player';
      }
      modes[pid] = mode;
    });
    return modes;
  }

  /* ───────────── 상단 헤더 ───────────── */

  function topbar(score) {
    var state = session ? session.getState() : null;
    var scenarioLabel = state
      ? (state.scenario.ticketId + ' · ' + state.scenario.title)
      : '티켓을 선택하세요';
    var clockText = state
      ? ('가상시간 ' + state.clockTime + ' (+' + Domain.formatElapsed(state.elapsedMinutes) + ')')
      : '관제 대기 · 09:00';

    return '<header class="site-topbar">' +
      '<div class="site-topbar-brand-group">' +
        '<a class="site-topbar-brand" href="../index.html" title="홈으로 돌아가기">이준석</a>' +
        '<span class="site-topbar-brand-divider">|</span>' +
        '<span class="site-topbar-title">IT TEAM SIMULATOR</span>' +
      '</div>' +
      '<nav class="site-topbar-nav" aria-label="주요 메뉴">' +
        '<a href="../career.html">Career</a>' +
        '<a href="./projects.html">Projects</a>' +
        '<a href="./lab.html" class="is-active" aria-current="page">Lab</a>' +
        '<a href="./notes.html">Archive</a>' +
      '</nav>' +
      '<div class="site-topbar-right">' +
        '<span class="site-topbar-case">' + esc(scenarioLabel) + '</span>' +
        '<span class="sim-clock">' + esc(clockText) + '</span>' +
        '<button class="sim-btn-report' + (score.done > 0 ? ' has-data' : '') + '" type="button" data-open-scorecard>' +
          '운영 리포트' + (score.done > 0 ? (' · ' + score.done + '/' + score.total) : '') +
        '</button>' +
        (session ? '<button class="sim-btn-ghost" type="button" data-exit>대기 화면</button>' : '') +
      '</div>' +
    '</header>';
  }

  /* ───────────── 좌측: ITSM 티켓 인박스 ───────────── */

  function caseList(score) {
    var pct = score.total ? Math.round((score.done / score.total) * 100) : 0;
    var incCount = Data.scenarios.filter(function (s) { return s.ticketType === 'INC'; }).length;
    var reqCount = Data.scenarios.filter(function (s) { return s.ticketType === 'REQ'; }).length;
    var opsCount = Data.scenarios.filter(function (s) { return s.ticketType === 'OPS'; }).length;
    var list = getVisibleScenarios();
    var selectedSvc = selectedServiceId ? serviceById(selectedServiceId) : null;

    var serviceFilterChip = selectedSvc
      ? ('<div class="svc-filter-banner">' +
           '<div class="svc-filter-text">' +
             '<span class="svc-filter-eyebrow">블레이드 연동 필터</span>' +
             '<strong>' + esc(selectedSvc.shortName || selectedSvc.name) + '</strong>' +
             '<span>(' + esc(selectedSvc.dept) + ')</span>' +
           '</div>' +
           '<button type="button" class="svc-filter-clear" data-clear-blade aria-label="서비스 필터 해제">해제 ×</button>' +
         '</div>')
      : '';

    var rows = list.length
      ? list.map(function (sc) {
          var isOpen = session && session.getState().scenario.id === sc.id;
          var doneStatus = getResultStatus(sc.id);
          var statusPill = isOpen
            ? '<span class="tkt-status tkt-status-active">대응중</span>'
            : (doneStatus === 'resolved'
              ? '<span class="tkt-status tkt-status-resolved">해결</span>'
              : (doneStatus === 'partial'
                ? '<span class="tkt-status tkt-status-partial">개선</span>'
                : '<span class="tkt-time">' + esc(sc.startTime) + '</span>'));

          return '<button class="ticket-row' +
              (isOpen ? ' is-open' : '') +
              (sc.featured ? ' is-featured' : '') +
              (doneStatus ? ' is-done' : '') +
            '" type="button" data-open-case="' + esc(sc.id) + '">' +
            '<div class="tkt-top">' +
              '<span class="tkt-id-group">' +
                '<span class="tkt-prio tkt-prio-' + esc(sc.priority) + '">' + esc(sc.priority) + '</span>' +
                '<span class="tkt-id">' + esc(sc.ticketId) + '</span>' +
                (sc.featured ? '<span class="tkt-deep">심화</span>' : '') +
              '</span>' +
              statusPill +
            '</div>' +
            '<div class="tkt-title">' + esc(sc.title) + '</div>' +
            '<div class="tkt-sub">' +
              '<span>' + esc(sc.requester) + '</span>' +
              '<span class="tkt-sep">·</span>' +
              '<span>' + esc(sc.sla) + '</span>' +
            '</div>' +
          '</button>';
        }).join('')
      : ('<div class="tkt-empty">' +
           '<p>선택한 조건에 해당하는 티켓이 없습니다.' +
             (selectedSvc ? '<br><strong>' + esc(selectedSvc.shortName || selectedSvc.name) + '</strong> 블레이드는 현재 정상 운영 중입니다.' : '') +
           '</p>' +
           '<button type="button" class="sim-btn-ghost" data-clear-all-filters>전체 티켓 보기</button>' +
         '</div>');

    return '<aside class="sim-cases">' +
      '<div class="sim-cases-head">' +
        '<div class="sim-cases-head-row">' +
          '<span class="sim-cases-title">ITSM 티켓 큐</span>' +
          '<span class="sim-progress-text">' + score.done + '/' + score.total + ' 종결</span>' +
        '</div>' +
        '<div class="sim-progress-bar" aria-label="티켓 처리 진행률 ' + pct + '%">' +
          '<div class="sim-progress-fill" style="width:' + pct + '%"></div>' +
        '</div>' +
        '<div class="sim-filter-row" role="tablist" aria-label="티켓 유형 필터">' +
          '<button type="button" class="sim-filter-btn' + (activeFilter === 'ALL' ? ' is-active' : '') + '" data-filter="ALL">전체 ' + Data.scenarios.length + '</button>' +
          '<button type="button" class="sim-filter-btn' + (activeFilter === 'INC' ? ' is-active' : '') + '" data-filter="INC">장애 ' + incCount + '</button>' +
          '<button type="button" class="sim-filter-btn' + (activeFilter === 'REQ' ? ' is-active' : '') + '" data-filter="REQ">요청 ' + reqCount + '</button>' +
          '<button type="button" class="sim-filter-btn' + (activeFilter === 'OPS' ? ' is-active' : '') + '" data-filter="OPS">감사 ' + opsCount + '</button>' +
        '</div>' +
        '<div class="sim-sort-row">' +
          '<div class="sim-sort-group" role="group" aria-label="정렬 기준">' +
            '<button type="button" class="sim-sort-btn' + (sortMode === 'priority' ? ' is-active' : '') + '" data-sort="priority">심화·중요도순</button>' +
            '<button type="button" class="sim-sort-btn' + (sortMode === 'shift' ? ' is-active' : '') + '" data-sort="shift">24h 일과순</button>' +
          '</div>' +
          (score.done > 0 ? '<button type="button" class="sim-reset-progress" data-reset-progress>초기화</button>' : '') +
        '</div>' +
        serviceFilterChip +
      '</div>' +
      '<div class="sim-cases-list">' + rows + '</div>' +
    '</aside>';
  }

  /* ───────────── 중앙 상단: 전산실 서버 랙 & NOC 관제 월 (클릭 CMDB 연동) ───────────── */

  function nocServerRoomWall() {
    var state = session ? session.getState() : null;
    var scenario = state ? state.scenario : null;
    var affectedIds = scenario ? (scenario.affectedServices || []) : [];

    var wallState = 'nominal';
    if (state) {
      if (!state.done) wallState = 'alert';
      else if (state.result === 'resolved') wallState = 'recovered';
      else wallState = 'warn';
    }

    var beaconText = 'ALL 20 SERVICES NOMINAL';
    if (wallState === 'alert') {
      beaconText = scenario.ticketId + ' ALERT · ' + affectedIds.length + ' BLADES IMPACTED';
    } else if (wallState === 'recovered') {
      beaconText = scenario.ticketId + ' RESOLVED · ALL SYSTEMS STABILIZED';
    } else if (wallState === 'warn') {
      beaconText = scenario.ticketId + ' PARTIAL · FOLLOW-UP REQUIRED';
    }

    var telemetryChips = scenario
      ? (scenario.telemetry || []).map(function (t) {
          return '<span class="noc-metric noc-metric-' + wallState + '">' + esc(t) + '</span>';
        }).join('')
      : '<span class="noc-metric">5 RACKS · 20 BLADES</span>' +
        '<span class="noc-metric">블레이드 클릭 → 팀·티켓 연동</span>';

    var racksHtml = RACK_ORDER.map(function (rackId) {
      var blades = Data.services.filter(function (s) { return s.rack === rackId; });
      var rackTitle = blades[0] ? blades[0].rackName : rackId;
      var hasAffected = blades.some(function (b) { return affectedIds.indexOf(b.id) !== -1; });
      var rackStateClass = hasAffected ? (' rack-' + wallState) : '';

      var bladesHtml = blades.map(function (svc) {
        var isAffected = affectedIds.indexOf(svc.id) !== -1;
        var isSelected = selectedServiceId === svc.id;
        var bladeCls = isAffected ? (' blade-' + wallState) : ' blade-ok';
        if (isSelected) bladeCls += ' is-selected';
        var statusKo = !isAffected ? '정상 운영'
          : (wallState === 'alert' ? '사건 영향 · 경보'
            : (wallState === 'recovered' ? '조치 완료 · 정상화' : '부분 해결 · 후속 점검'));

        return '<button type="button" class="noc-blade' + bladeCls + '" data-blade-service="' + esc(svc.id) + '" ' +
            'aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'title="' + esc(svc.name) + ' · 관할: ' + esc(svc.dept) + ' · ' + esc(statusKo) + ' (클릭하여 관련 티켓·관할 팀 보기)">' +
          '<span class="blade-led"></span>' +
          '<span class="blade-unit">' + esc(svc.unit) + '</span>' +
          '<span class="blade-name">' + esc(svc.shortName || svc.name) + '</span>' +
          '<span class="blade-bars" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</button>';
      }).join('');

      return '<div class="noc-rack' + rackStateClass + '">' +
        '<div class="noc-rack-head">' +
          '<span class="noc-rack-id">' + esc(rackId) + '</span>' +
          '<span class="noc-rack-name">' + esc(rackTitle) + '</span>' +
        '</div>' +
        '<div class="noc-rack-blades">' + bladesHtml + '</div>' +
      '</div>';
    }).join('');

    return '<div class="noc-wall noc-wall-' + wallState + '">' +
      '<div class="noc-topbar">' +
        '<div class="noc-beacon">' +
          '<span class="noc-beacon-dot"></span>' +
          '<span class="noc-beacon-label">' + esc(beaconText) + '</span>' +
        '</div>' +
        '<div class="noc-metrics">' + telemetryChips + '</div>' +
      '</div>' +
      '<div class="noc-racks">' + racksHtml + '</div>' +
    '</div>';
  }

  /* ───────────── 중앙 하단: 오피스 평면도 & 유리벽 상황실 ───────────── */

  function renderPersonNode(r, mode, context) {
    var modeClass = '';
    var statusText = '대기';
    var isMutedStatus = false;

    if (context === 'warroom') {
      modeClass = ' mode-' + mode;
      statusText = mode.indexOf('speaking') !== -1 ? '보고·발언'
        : mode.indexOf('listening') !== -1 ? '확인·응답'
        : mode.indexOf('player') !== -1 ? '내 역할'
        : '소집됨';
    } else if (context === 'deployed') {
      modeClass = ' mode-deployed';
      statusText = '상황실 이동';
      isMutedStatus = true;
    } else if (context === 'idle-session') {
      modeClass = ' mode-idle';
      statusText = '근무 중';
      isMutedStatus = true;
    } else {
      modeClass = ' mode-ready';
      statusText = r.rankLabel || '대기';
      isMutedStatus = true;
    }

    return '<div class="org-node' + modeClass + '" data-person="' + esc(r.id) + '" ' +
        'style="--role-color:' + esc(r.color) + '" ' +
        'role="button" tabindex="0" aria-label="' + esc(r.name) + ' 상세 정보">' +
      '<span class="desk-monitor" aria-hidden="true"></span>' +
      renderAvatar(r, { mode: context === 'warroom' ? mode : 'idle', size: 'md', showDeptIcon: true }) +
      '<div>' +
        '<div class="org-name">' + esc(r.name) + '</div>' +
        '<div class="org-status' + (isMutedStatus ? ' org-status-idle' : '') + '">' + esc(statusText) + '</div>' +
      '</div>' +
    '</div>';
  }

  function activeRouteStrip() {
    if (!session) return '';
    var state = session.getState();
    var stage = session.currentStage();
    if (!stage) return '';

    if (state.done) {
      var cls = stage.result === 'resolved' ? 'route-resolved' : 'route-partial';
      return '<span class="warroom-route ' + cls + '">' + esc(Domain.resultLabel(stage.result)) + '</span>';
    }

    var speaker = stage.speaker ? byId(stage.speaker) : null;
    var listener = stage.listener ? byId(stage.listener) : null;
    if (!speaker) return '';

    if (listener) {
      return '<span class="warroom-route">' +
        '<strong>' + esc(speaker.name) + '</strong>' +
        '<span class="route-arrow">──▶</span>' +
        '<strong>' + esc(listener.name) + '</strong>' +
      '</span>';
    }
    return '<span class="warroom-route"><strong>' + esc(speaker.name) + '</strong> 상황 점검 · 판단 중</span>';
  }

  function officeFloor() {
    var modes = computeRolesState();
    var participants = session ? session.getState().scenario.participants : [];
    var selectedSvc = selectedServiceId ? serviceById(selectedServiceId) : null;
    var ownerDept = selectedSvc ? selectedSvc.dept : null;

    var zones = ZONE_ORDER.map(function (deptName) {
      var members = Data.roster.filter(function (r) { return r.dept === deptName; });
      var isOwnerHighlight = ownerDept && ownerDept === deptName;
      var people = members.map(function (r) {
        if (!session) {
          return renderPersonNode(r, 'idle', 'ready');
        }
        var isParticipant = participants.indexOf(r.id) !== -1;
        return renderPersonNode(r, modes[r.id], isParticipant ? 'deployed' : 'idle-session');
      }).join('');
      var zoneLabel = deptName === '총괄' ? '총괄실 (CISO)' : deptName;
      return '<div class="org-zone' + (isOwnerHighlight ? ' is-service-owner' : '') + '" data-zone="' + esc(deptName) + '">' +
        '<div class="org-zone-head-row">' +
          '<div class="org-zone-label">' + renderTeamIcon(deptName, 13) + '<span>' + esc(zoneLabel) + '</span></div>' +
          (isOwnerHighlight ? '<span class="owner-pill">' + esc(selectedSvc.shortName || selectedSvc.name) + ' 관할</span>' : '') +
        '</div>' +
        '<div class="org-zone-people">' + people + '</div>' +
      '</div>';
    }).join('');

    var warRoomZone = '';
    if (session) {
      var warRoomPeople = participants.map(function (pid) {
        var r = byId(pid);
        if (!r) return '';
        return renderPersonNode(r, modes[pid], 'warroom');
      }).join('');
      warRoomZone = '<div class="org-zone org-zone-warroom">' +
        '<div class="org-zone-head">' +
          '<div class="org-zone-label">' + renderTeamIcon('상황실', 13) + '<span>WAR ROOM · 상황실 (' + participants.length + '명 소집)</span></div>' +
          activeRouteStrip() +
        '</div>' +
        '<div class="org-zone-people">' + warRoomPeople + '</div>' +
      '</div>';
    }

    return '<section class="sim-org">' +
      nocServerRoomWall() +
      '<div class="office-floor-head">' +
        '<span class="sim-org-title">전산보안실 오피스 평면도 (' + Data.roster.length + '개 역할) — 담당자 클릭 시 권한·업무 상세</span>' +
      '</div>' +
      '<div class="org-floor' + (session ? '' : ' no-session') + '">' + warRoomZone + zones + '</div>' +
    '</section>';
  }

  /* ───────────── 담당자 상세 모달 ───────────── */

  function personDetailPanel() {
    if (!selectedPersonId) return '';
    var p = byId(selectedPersonId);
    if (!p) return '';
    var inCase = session && session.getState().scenario.participants.indexOf(p.id) !== -1;
    var ownedServices = Data.services.filter(function (s) { return s.dept === p.dept; });
    var relatedScenarios = Data.scenarios.filter(function (sc) {
      return sc.participants.indexOf(p.id) !== -1;
    });

    var servicesBlock = ownedServices.length
      ? ('<div class="person-modal-label">소속 팀 관할 서비스 (' + ownedServices.length + '종)</div>' +
         '<div class="person-modal-chips">' +
           ownedServices.map(function (s) {
             return '<span class="person-modal-chip">' + esc(s.shortName || s.name) + '</span>';
           }).join('') +
         '</div>')
      : '';

    return '<div class="person-modal-overlay" data-person-overlay>' +
      '<div class="person-modal" data-person-modal role="dialog" aria-modal="true" aria-label="' + esc(p.name) + ' 상세 정보">' +
        '<button class="person-modal-close" type="button" data-close-person aria-label="닫기">×</button>' +
        '<div class="person-modal-head" style="--role-color:' + esc(p.color) + '">' +
          '<div class="person-modal-avatar">' + renderAvatar(p, { mode: 'idle', size: 'lg', showDeptIcon: true }) + '</div>' +
          '<div>' +
            '<div class="person-modal-name">' + esc(p.name) + '</div>' +
            '<div class="person-modal-dept">' + esc(p.dept) + ' · ' + esc(p.rankLabel || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="person-modal-authority">' + esc(p.authority) + '</div>' +
        '<div class="person-modal-label">담당 업무</div>' +
        '<ul class="person-modal-list">' + p.responsibilities.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
        servicesBlock +
        '<div class="person-modal-foot">' +
          (inCase
            ? '<span class="person-modal-tag">현재 상황실 투입 중</span>'
            : '<span class="person-modal-tag person-modal-tag-idle">현재 좌석 근무 중</span>') +
          '<span class="person-modal-count">관련 티켓 ' + relatedScenarios.length + '건</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ───────────── CISO 월간 운영 평가 리포트 (Scorecard 모달) ───────────── */

  function scorecardModal(score) {
    if (!scorecardOpen) return '';
    var ciso = byId('ciso');

    var axesHtml = score.axes.map(function (a) {
      var barW = a.pct !== null ? a.pct : 0;
      var scoreText = a.done > 0 ? (a.resolved + '/' + a.done + ' 해결 (' + a.pct + '%)') : ('미응답 (총 ' + a.total + '건)');
      var tone = a.pct === null ? 'empty' : (a.pct >= 80 ? 'good' : (a.pct >= 50 ? 'mid' : 'low'));
      return '<div class="sc-axis">' +
        '<div class="sc-axis-head">' +
          '<span class="sc-axis-label">' + esc(a.label) + '</span>' +
          '<span class="sc-axis-val sc-val-' + tone + '">' + esc(scoreText) + '</span>' +
        '</div>' +
        '<div class="sc-axis-bar"><div class="sc-axis-fill sc-fill-' + tone + '" style="width:' + barW + '%"></div></div>' +
        '<div class="sc-axis-desc">' + esc(a.desc) + '</div>' +
      '</div>';
    }).join('');

    var partialBlock = score.partialCases.length
      ? ('<div class="sc-section-title">개선 필요 티켓 다시 점검하기 (' + score.partialCases.length + '건)</div>' +
         '<div class="sc-partial-list">' +
           score.partialCases.map(function (pc) {
             return '<button type="button" class="sc-partial-item" data-scorecard-open="' + esc(pc.id) + '">' +
               '<span class="sc-partial-id">' + esc(pc.ticketId) + '</span>' +
               '<span class="sc-partial-title">' + esc(pc.title) + '</span>' +
               '<span class="sc-partial-go">다시 대응 →</span>' +
             '</button>';
           }).join('') +
         '</div>')
      : '';

    return '<div class="person-modal-overlay" data-scorecard-overlay>' +
      '<div class="person-modal scorecard-modal" data-scorecard-modal role="dialog" aria-modal="true" aria-label="CISO 운영 평가 리포트">' +
        '<button class="person-modal-close" type="button" data-close-scorecard aria-label="닫기">×</button>' +
        '<div class="sc-head">' +
          (ciso ? renderAvatar(ciso, { mode: 'idle', size: 'md', showDeptIcon: true }) : '') +
          '<div>' +
            '<div class="sc-eyebrow">CISO OPERATIONS SCORECARD</div>' +
            '<div class="sc-title">전산보안실 운영 평가 리포트</div>' +
          '</div>' +
        '</div>' +
        '<div class="sc-kpis">' +
          '<div class="sc-kpi">' +
            '<div class="sc-kpi-label">처리 완료</div>' +
            '<div class="sc-kpi-val">' + score.done + '<small>/' + score.total + '</small></div>' +
          '</div>' +
          '<div class="sc-kpi">' +
            '<div class="sc-kpi-label">정상 해결률</div>' +
            '<div class="sc-kpi-val">' + (score.resolveRate !== null ? (score.resolveRate + '%') : '—') + '</div>' +
          '</div>' +
          '<div class="sc-kpi">' +
            '<div class="sc-kpi-label">평균 대응</div>' +
            '<div class="sc-kpi-val">' + (score.avgMinutes !== null ? (score.avgMinutes + '분') : '—') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sc-verdict">' +
          '<div class="sc-verdict-title">' + esc(score.summaryTitle) + '</div>' +
          '<p class="sc-verdict-body">' + esc(score.summaryBody) + '</p>' +
        '</div>' +
        '<div class="sc-section-title">3대 운영 축 평가</div>' +
        '<div class="sc-axes">' + axesHtml + '</div>' +
        partialBlock +
      '</div>' +
    '</div>';
  }

  /* ───────────── 우측: 티켓 브리핑, RACI, 피드백, 현장 로그, 의사결정 ───────────── */

  function findNextScenarioId(currentId) {
    var list = getVisibleScenarios();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === currentId && i + 1 < list.length) return list[i + 1].id;
    }
    for (var j = 0; j < Data.scenarios.length; j++) {
      if (Data.scenarios[j].id === currentId && j + 1 < Data.scenarios.length) return Data.scenarios[j + 1].id;
    }
    return null;
  }

  function findRecommendedStartId() {
    var featured = Data.scenarios.filter(function (s) { return !!s.featured; });
    for (var i = 0; i < featured.length; i++) {
      if (!getResultStatus(featured[i].id)) return featured[i].id;
    }
    return Data.scenarios[0] ? Data.scenarios[0].id : null;
  }

  function renderRaciStrip(scenario) {
    if (!scenario || !scenario.raci) return '';
    return '<div class="sim-raci-strip">' +
      (scenario.flowRef ? '<span class="raci-flow">' + esc(scenario.flowRef) + '</span>' : '') +
      '<span class="raci-item"><b>A</b> ' + esc(scenario.raci.A) + '</span>' +
      '<span class="raci-item"><b>R</b> ' + esc(scenario.raci.R) + '</span>' +
      '<span class="raci-item"><b>C</b> ' + esc(scenario.raci.C) + '</span>' +
    '</div>';
  }

  function renderEvidenceTerminal(stage) {
    if (!stage || !stage.evidence) return '';
    var ev = stage.evidence;
    var linesHtml = (ev.lines || []).map(function (ln) {
      return '<div class="ev-line ev-' + esc(ln.tone || 'info') + '">' + esc(ln.text) + '</div>';
    }).join('');
    return '<div class="sim-evidence-wrap' + (evidenceCollapsed ? ' is-collapsed' : '') + '">' +
      '<button type="button" class="sim-evidence-toggle" data-toggle-evidence>' +
        '<span class="ev-title-group"><span class="ev-prompt">&gt;_</span><span>' + esc(ev.title) + '</span></span>' +
        '<span class="ev-arrow">▾</span>' +
      '</button>' +
      '<div class="sim-evidence-body">' + linesHtml + '</div>' +
    '</div>';
  }

  function decisionPanel() {
    if (!session) {
      var recId = findRecommendedStartId();
      var recSc = recId ? scenarioById(recId) : null;
      var featuredCount = Data.scenarios.filter(function (s) { return !!s.featured; }).length;
      var standardCount = Data.scenarios.length - featuredCount;

      return '<section class="sim-panel sim-panel-empty">' +
        '<div class="sim-intro-eyebrow">IT OPERATIONS CENTER · LAB</div>' +
        '<h2 class="sim-intro-title">장애는 서버 랙에서 나고, 해결은 조직과 역할 경계에서 이뤄집니다</h2>' +
        '<p class="sim-intro-lead">' +
          '금융권 전산보안실을 가정해 ' + Data.roster.length + '개 역할(CISO + 5개 팀), 5개 서버 랙(' + Data.services.length + '개 서비스), ' +
          '24개 업무 흐름을 설계하고, 판단 기준이 가장 날카롭게 갈리는 ' + Data.scenarios.length + '건의 ITSM 티켓(심화 다단계 ' + featuredCount + '건 + 표준 운영 ' + standardCount + '건)을 시뮬레이션으로 옮겼습니다.' +
        '</p>' +
        '<div class="sim-intro-block">' +
          '<div class="sim-intro-block-title">이 시뮬레이터에서 직접 체험할 수 있는 것</div>' +
          '<ul class="sim-intro-list">' +
            '<li><strong>인터랙티브 서버 랙(CMDB)</strong>: 블레이드를 클릭하면 관할 팀이 강조되고 관련 티켓만 필터링됩니다.</li>' +
            '<li><strong>현장 로그·설정 근거(&gt;_)</strong>: 심화 13종(기본 5종 + 아키텍처 8대 도메인)에서 FortiGate·MSSQL DMV·LVM·OPA·RAG 트레이스 등 현장 로그를 보고 판단합니다.</li>' +
            '<li><strong>RACI·상황실 연동</strong>: 담당자가 좌석을 비우고 상황실로 소집되어 보고 라인을 따라 움직입니다.</li>' +
            '<li><strong>CISO 운영 평가 리포트</strong>: 완료한 티켓을 초동 대응·보안 통제·감사 투명성 3대 축으로 집계합니다.</li>' +
          '</ul>' +
        '</div>' +
        (recSc
          ? ('<button class="sim-btn-primary sim-intro-start" type="button" data-open-case="' + esc(recSc.id) + '">' +
               '[' + esc(recSc.ticketId) + '] ' + esc(recSc.title) + ' 바로 대응하기 →' +
             '</button>')
          : '') +
        '<p class="sim-intro-note">전체 조직·서비스·업무 흐름 설계 문서는 저장소 <code>IT TEAM-design/</code>에 정리되어 있으며, ' +
          '장애 가정 티켓은 정상 운영 절차를 예외 상황으로 재구성한 시나리오입니다.' +
        '</p>' +
      '</section>';
    }

    var state = session.getState();
    var stage = session.currentStage();
    var scenario = state.scenario;
    var playerRole = byId(scenario.player);
    var nextId = findNextScenarioId(scenario.id);

    var html = '<section class="sim-panel">';
    html += '<div class="sim-panel-head">';
    html += '<div class="sim-ticket-bar">' +
      '<span class="tkt-prio tkt-prio-' + esc(scenario.priority) + '">' + esc(scenario.priority) + '</span>' +
      '<span class="sim-ticket-id">' + esc(scenario.ticketId) + '</span>' +
      '<span class="sim-ticket-sla">SLA · ' + esc(scenario.sla) + '</span>' +
      '<span class="sim-panel-stat">결정 ' + state.stepCount + '회 · +' + esc(Domain.formatElapsed(state.elapsedMinutes)) + '</span>' +
    '</div>';
    html += '<h2 class="sim-panel-title">' + esc(scenario.title) + '</h2>';
    html += '<div class="sim-panel-role">담당 역할: <strong>' + esc(playerRole ? playerRole.name : '') + '</strong> · 요청: ' + esc(scenario.requester) + '</div>';
    html += renderRaciStrip(scenario);
    html += '<p class="sim-panel-brief">' + esc(scenario.briefing) + '</p>';
    html += '</div>';

    if (!state.done) {
      if (state.lastDecision) {
        html += '<div class="sim-last-decision">' +
          '<span class="ld-tag">직전 조치 ' + esc(state.lastDecision.delta) + '</span>' +
          '<span class="ld-text">' + esc(state.lastDecision.consequence || state.lastDecision.label) + '</span>' +
        '</div>';
      }
      html += '<div class="sim-narration">' + esc(stage.narration) + '</div>';
      html += renderEvidenceTerminal(stage);
      if (stage.facts && stage.facts.length) {
        html += '<ul class="sim-facts">' + stage.facts.map(function (f) {
          return '<li>' + esc(f) + '</li>';
        }).join('') + '</ul>';
      }
      html += '<div class="sim-choices">';
      (stage.choices || []).forEach(function (c) {
        html += '<button class="sim-choice-card" type="button" data-choice="' + esc(c.id) + '">' +
          '<span class="sim-choice-label">' + esc(c.label) + '</span>' +
          '<span class="sim-choice-arrow">선택 →</span>' +
        '</button>';
      });
      html += '</div>';
    } else {
      var resultClass = stage.result === 'resolved' ? 'result-resolved' : 'result-partial';
      html += '<div class="sim-result ' + resultClass + '">';
      html += '<div class="sim-result-head">';
      html += '<span class="sim-result-badge">' + esc(Domain.resultLabel(stage.result)) + '</span>';
      html += '<span class="sim-result-stat">총 ' + esc(Domain.formatElapsed(state.elapsedMinutes)) + ' · 결정 ' + state.stepCount + '회</span>';
      html += '</div>';
      html += '<p class="sim-result-summary">' + esc(stage.summary) + '</p>';
      html += '<div class="sim-lessons-title">사후 회고 포인트</div>';
      html += '<ul class="sim-lessons">' + (stage.lessons || []).map(function (l) {
        return '<li>' + esc(l) + '</li>';
      }).join('') + '</ul>';
      html += '<div class="sim-result-actions">';
      html += '<button class="sim-btn-secondary" type="button" data-retry>다른 선택으로 다시 풀기</button>';
      if (nextId) {
        html += '<button class="sim-btn-primary" type="button" data-open-case="' + esc(nextId) + '">다음 티켓 대응 →</button>';
      } else {
        html += '<button class="sim-btn-primary" type="button" data-open-scorecard>운영 리포트 확인 →</button>';
      }
      html += '</div>';
      html += '</div>';
    }

    html += '</section>';
    return html;
  }

  /* ───────────── 우측 하단: 보고 스레드 ───────────── */

  function reportThread() {
    if (!session) return '<div class="sim-thread-wrap is-empty"></div>';
    var state = session.getState();
    var count = state.thread.length;
    var itemsHtml = state.thread.map(function (msg) {
      var fromP = byId(msg.from);
      var toP = msg.to ? byId(msg.to) : null;
      var kindClass = msg.isAction ? ' thread-msg-action' : (msg.terminal ? ' thread-msg-terminal' : '');
      var routeLabel = msg.isAction
        ? (esc(fromP ? fromP.name : '') + '의 조치')
        : (toP ? (esc(fromP ? fromP.name : '') + ' → ' + esc(toP.name)) : (esc(fromP ? fromP.name : '') + ' → 전체 공유'));
      return '<div class="thread-msg' + kindClass + '">' +
        '<div class="thread-msg-avatar" style="--role-color:' + esc(fromP ? fromP.color : '#8a8a8a') + '">' +
          (fromP ? renderAvatar(fromP, { mode: msg.isAction ? 'player' : 'speaking', size: 'sm', showDeptIcon: false }) : '') +
        '</div>' +
        '<div class="thread-msg-body">' +
          '<div class="thread-msg-head">' +
            '<span class="thread-msg-route">' + routeLabel + '</span>' +
            '<span class="thread-msg-time">' + esc(msg.at) + ' (' + esc(msg.elapsed) + ')</span>' +
          '</div>' +
          '<p class="thread-msg-text">' + esc(msg.body) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="sim-thread-wrap' + (threadCollapsed ? ' is-collapsed' : '') + '" data-thread-wrap>' +
      '<button class="sim-thread-toggle" type="button" data-toggle-thread>' +
        '<span>보고 스레드 — 전달 경로 (' + count + '건)</span>' +
        '<span class="sim-thread-toggle-arrow">▾</span>' +
      '</button>' +
      '<section class="sim-thread">' +
        '<div class="thread-list">' + itemsHtml + '</div>' +
      '</section>' +
    '</div>';
  }

  /* ───────────── 하단: 타임라인 ───────────── */

  function timeline() {
    if (!session) return '<footer class="sim-timeline-wrap is-empty"></footer>';
    var list = session.getState().timeline;
    var itemsHtml = list.map(function (t) {
      return '<div class="tl-item">' +
        '<span class="tl-time">' + esc(t.at) + '</span>' +
        '<span class="tl-delta">' + esc(t.delta || t.elapsed || '') + '</span>' +
        '<span class="tl-label">' + esc(t.label) + '</span>' +
        (t.detail ? '<span class="tl-detail">' + esc(t.detail) + '</span>' : '') +
      '</div>';
    }).join('');

    return '<footer class="sim-timeline-wrap' + (timelineCollapsed ? ' is-collapsed' : '') + '">' +
      '<button class="sim-timeline-toggle" type="button" data-toggle-timeline>' +
        '<span>사건 타임라인 (' + list.length + '건)</span>' +
        '<span class="sim-timeline-toggle-arrow">▾</span>' +
      '</button>' +
      '<div class="sim-timeline"><div class="tl-list">' + itemsHtml + '</div></div>' +
    '</footer>';
  }

  /* ───────────── 전체 렌더 + 스크롤 보존 + 타겟 애니메이션 ───────────── */

  function captureScrolls() {
    var map = {};
    ['.sim-cases-list', '.sim-org', '.sim-panel', '.sim-thread', '.sim-timeline'].forEach(function (sel) {
      var el = app.querySelector(sel);
      if (el) map[sel] = el.scrollTop;
    });
    return map;
  }

  function restoreScrolls(saved, reason) {
    ['.sim-cases-list', '.sim-org', '.sim-panel', '.sim-thread', '.sim-timeline'].forEach(function (sel) {
      var el = app.querySelector(sel);
      if (!el) return;
      if ((reason === 'choose' || reason === 'open-case') && sel === '.sim-panel') {
        el.scrollTop = 0;
        return;
      }
      if (reason === 'choose' && (sel === '.sim-thread' || sel === '.sim-timeline')) {
        el.scrollTop = el.scrollHeight;
        return;
      }
      if (typeof saved[sel] === 'number') {
        el.scrollTop = saved[sel];
      }
    });
  }

  function draw(reason) {
    var saved = captureScrolls();
    var score = Domain.computeScorecard(Data.scenarios, completedMap);
    app.innerHTML = topbar(score) + '<div class="sim-body">' + caseList(score) + officeFloor() +
      '<div class="sim-right-col">' + decisionPanel() + reportThread() + '</div>' +
    '</div>' + timeline() + personDetailPanel() + scorecardModal(score);
    restoreScrolls(saved, reason);
    wire();
    animateTransition(reason);
  }

  function animateTransition(reason) {
    if (!motionReady || !motionLib) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var animate = motionLib.animate;
    var stagger = motionLib.stagger;

    if (reason === 'open-case' || reason === 'choose') {
      var choices = app.querySelectorAll('.sim-choice-card');
      if (choices.length) {
        animate(choices, { opacity: [0, 1], y: [6, 0] }, { duration: 0.25, delay: stagger(0.05) });
      }
      var warNodes = app.querySelectorAll('.org-zone-warroom .org-node');
      if (warNodes.length && reason === 'open-case') {
        animate(warNodes, { opacity: [0, 1], y: [4, 0] }, { duration: 0.24, delay: stagger(0.04) });
      }
    }

    if (reason === 'modal-open') {
      var overlay = app.querySelector('[data-person-overlay], [data-scorecard-overlay]');
      var modal = app.querySelector('[data-person-modal], [data-scorecard-modal]');
      if (overlay) animate(overlay, { opacity: [0, 1] }, { duration: 0.16 });
      if (modal) animate(modal, { scale: [0.95, 1], opacity: [0, 1] }, { duration: 0.2, easing: [0.22, 1, 0.36, 1] });
    }
  }

  function wire() {
    app.querySelectorAll('[data-open-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCase(btn.getAttribute('data-open-case'));
      });
    });

    app.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'ALL';
        draw('filter');
      });
    });

    app.querySelectorAll('[data-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sortMode = btn.getAttribute('data-sort') || 'priority';
        draw('filter');
      });
    });

    // NOC 서버 랙 블레이드 클릭 -> CMDB 양방향 연동
    app.querySelectorAll('[data-blade-service]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-blade-service');
        selectedServiceId = (selectedServiceId === sid) ? null : sid;
        draw('filter');
      });
    });

    var clearBladeBtn = app.querySelector('[data-clear-blade]');
    if (clearBladeBtn) {
      clearBladeBtn.addEventListener('click', function () {
        selectedServiceId = null;
        draw('filter');
      });
    }

    var clearAllBtn = app.querySelector('[data-clear-all-filters]');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', function () {
        selectedServiceId = null;
        activeFilter = 'ALL';
        draw('filter');
      });
    }

    var resetBtn = app.querySelector('[data-reset-progress]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearCompleted();
        draw('ui-toggle');
      });
    }

    app.querySelectorAll('[data-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!session) return;
        var st = session.choose(btn.getAttribute('data-choice'));
        if (st.done && st.result) {
          saveCompleted(st);
        }
        draw('choose');
      });
    });

    var retryBtn = app.querySelector('[data-retry]');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        if (!session) return;
        openCase(session.getState().scenario.id);
      });
    }

    app.querySelectorAll('[data-exit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        session = null;
        selectedPersonId = null;
        draw('exit');
      });
    });

    var evToggle = app.querySelector('[data-toggle-evidence]');
    if (evToggle) {
      evToggle.addEventListener('click', function () {
        evidenceCollapsed = !evidenceCollapsed;
        draw('ui-toggle');
      });
    }

    // CISO 운영 평가 리포트 모달
    app.querySelectorAll('[data-open-scorecard]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedPersonId = null;
        scorecardOpen = true;
        draw('modal-open');
      });
    });

    var closeSc = app.querySelector('[data-close-scorecard]');
    if (closeSc) {
      closeSc.addEventListener('click', function () {
        scorecardOpen = false;
        draw('modal-close');
      });
    }

    var scOverlay = app.querySelector('[data-scorecard-overlay]');
    if (scOverlay) {
      scOverlay.addEventListener('click', function (e) {
        if (e.target === scOverlay) {
          scorecardOpen = false;
          draw('modal-close');
        }
      });
    }

    app.querySelectorAll('[data-scorecard-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        scorecardOpen = false;
        openCase(btn.getAttribute('data-scorecard-open'));
      });
    });

    // 담당자 상세 모달
    app.querySelectorAll('[data-person]').forEach(function (node) {
      node.addEventListener('click', function () {
        var pid = node.getAttribute('data-person');
        var opening = selectedPersonId !== pid;
        scorecardOpen = false;
        selectedPersonId = opening ? pid : null;
        draw(opening ? 'modal-open' : 'modal-close');
      });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          node.click();
        }
      });
    });

    var closeBtn = app.querySelector('[data-close-person]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        selectedPersonId = null;
        draw('modal-close');
      });
    }

    var overlay = app.querySelector('[data-person-overlay]');
    if (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          selectedPersonId = null;
          draw('modal-close');
        }
      });
    }

    var threadToggle = app.querySelector('[data-toggle-thread]');
    if (threadToggle) {
      threadToggle.addEventListener('click', function () {
        threadCollapsed = !threadCollapsed;
        draw('ui-toggle');
      });
    }

    var timelineToggle = app.querySelector('[data-toggle-timeline]');
    if (timelineToggle) {
      timelineToggle.addEventListener('click', function () {
        timelineCollapsed = !timelineCollapsed;
        draw('ui-toggle');
      });
    }
  }

  function openCase(id) {
    var scenario = scenarioById(id);
    if (!scenario) return;
    session = Domain.createCaseSession(scenario);
    selectedPersonId = null;
    scorecardOpen = false;
    evidenceCollapsed = false;
    draw('open-case');
  }

  draw('init');
})();
