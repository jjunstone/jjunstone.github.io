/**
 * IT TEAM SIMULATOR — Domain Layer
 *
 * 순수 상태 전이 및 평가 계산 로직. DOM 접근 없음, 렌더링 없음.
 * UI는 이 레이어를 읽기만 하고, 판단/집계 규칙을 다시 구현하지 않는다.
 *
 * 흐름: 티켓 선택 -> 단계별 선택 -> 직전 조치 피드백/타임라인/보고스레드 기록 -> 종결(resolved/partial)
 */
window.ITSimDomain = (function () {
  'use strict';

  function parseStartTime(str) {
    if (!str || typeof str !== 'string') return 9 * 60;
    var parts = str.split(':');
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return 9 * 60;
    return (h % 24) * 60 + (m % 60);
  }

  function formatClock(totalMinutes) {
    var wrapped = ((totalMinutes % 1440) + 1440) % 1440;
    var h = Math.floor(wrapped / 60);
    var m = wrapped % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function formatElapsed(mins) {
    if (mins <= 0) return '0분';
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h > 0 && m > 0) return h + '시간 ' + m + '분';
    if (h > 0) return h + '시간';
    return m + '분';
  }

  function resultLabel(result) {
    if (result === 'resolved') return '정상 해결';
    if (result === 'partial') return '부분 해결 — 개선 필요';
    return result || '';
  }

  /**
   * localStorage의 완료 기록을 표준 형태로 정규화한다.
   * 기존 문자열 포맷('resolved' | 'partial')도 하위 호환한다.
   */
  function normalizeRecord(rec) {
    if (!rec) return null;
    if (typeof rec === 'string') {
      return { result: rec, elapsedMinutes: null, stepCount: null };
    }
    if (typeof rec === 'object' && rec.result) {
      return {
        result: rec.result,
        elapsedMinutes: typeof rec.elapsedMinutes === 'number' ? rec.elapsedMinutes : null,
        stepCount: typeof rec.stepCount === 'number' ? rec.stepCount : null,
      };
    }
    return null;
  }

  /**
   * CISO 월간 운영 평가 리포트(Scorecard)를 계산한다.
   * 3대 운영 축: triage(초동 대응·복구), control(보안 통제·최소권한), governance(협업·감사 투명성)
   */
  function computeScorecard(scenarios, completedMap) {
    var axesMeta = [
      { id: 'triage', label: '초동 대응 · 복구 효율', desc: '증거 기반 트리아지, SLA 대응, 롤백·복구 판단' },
      { id: 'control', label: '보안 통제 · 최소권한', desc: '권한 최소화, 예외 기한 강제, 정책 우회 차단' },
      { id: 'governance', label: '협업 · 감사 투명성', desc: '체크리스트 경계 해소, 증적 확보, 정직한 보고' },
    ];

    var axisStats = {};
    axesMeta.forEach(function (a) {
      axisStats[a.id] = { id: a.id, label: a.label, desc: a.desc, total: 0, done: 0, resolved: 0, partial: 0, pct: 0 };
    });

    var total = scenarios.length;
    var done = 0;
    var resolved = 0;
    var partial = 0;
    var elapsedSum = 0;
    var elapsedCount = 0;
    var partialCases = [];

    scenarios.forEach(function (sc) {
      var axis = axisStats[sc.axis] || axisStats.triage;
      axis.total += 1;

      var rec = normalizeRecord(completedMap && completedMap[sc.id]);
      if (!rec) return;

      done += 1;
      axis.done += 1;
      if (rec.result === 'resolved') {
        resolved += 1;
        axis.resolved += 1;
      } else {
        partial += 1;
        axis.partial += 1;
        partialCases.push({ id: sc.id, ticketId: sc.ticketId, title: sc.title, axisLabel: axis.label });
      }
      if (typeof rec.elapsedMinutes === 'number') {
        elapsedSum += rec.elapsedMinutes;
        elapsedCount += 1;
      }
    });

    var axes = axesMeta.map(function (a) {
      var st = axisStats[a.id];
      st.pct = st.done > 0 ? Math.round((st.resolved / st.done) * 100) : null;
      return st;
    });

    var resolveRate = done > 0 ? Math.round((resolved / done) * 100) : null;
    var avgMinutes = elapsedCount > 0 ? Math.round(elapsedSum / elapsedCount) : null;

    var summaryTitle = '평가 데이터 수집 중';
    var summaryBody = '티켓을 1건 이상 완료하면 초동 대응·보안 통제·감사 투명성 3대 축으로 운영 성향을 진단해 드립니다. 좌측 심화 티켓(INC-01, INC-04, SEC-05 등)부터 시작해 보세요.';

    if (done > 0) {
      var weakest = null;
      axes.forEach(function (a) {
        if (a.done > 0 && a.partial > 0) {
          if (!weakest || a.pct < weakest.pct) weakest = a;
        }
      });

      if (resolveRate === 100 && done >= 5) {
        summaryTitle = '균형 잡힌 엔터프라이즈 운영형';
        summaryBody = '대응한 ' + done + '건 모두에서 복구 속도와 보안·감사 통제 기준을 균형 있게 지켜냈습니다. 실무 전산실의 에스컬레이션과 최소권한 원칙이 일관되게 유지되고 있습니다.';
      } else if (resolveRate >= 75) {
        summaryTitle = '안정적 운영 · 일부 경계 보완 권장';
        summaryBody = '전반적인 판단 기준(' + resolveRate + '% 정상 해결)이 탄탄합니다.' +
          (weakest ? (' 특히 "' + weakest.label + '" 축에서 부분 해결 건이 발생했으니, 아래 항목을 다른 선택으로 다시 비교해 보세요.') : '');
      } else if (resolveRate >= 40) {
        summaryTitle = '속도·편의 우선 경향 — 통제 보완 필요';
        summaryBody = '당장의 업무 처리나 빠른 종결을 선택하면서 감사 증적·권한 범위·초동 확인이 누락된 건이 보입니다.' +
          (weakest ? (' "' + weakest.label + '" 영역의 개선 필요 티켓부터 재점검을 권장합니다.') : '');
      } else {
        summaryTitle = '임시 조치 중심 — 구조적 통제 점검 필요';
        summaryBody = '긴급 압박에 밀려 예외 허용이나 원인 미파악 종결로 이어진 비율이 높습니다. 각 티켓의 사후 회고 포인트를 참고해 다른 분기를 다시 플레이해 보세요.';
      }
    }

    return {
      total: total,
      done: done,
      resolved: resolved,
      partial: partial,
      resolveRate: resolveRate,
      avgMinutes: avgMinutes,
      axes: axes,
      partialCases: partialCases,
      summaryTitle: summaryTitle,
      summaryBody: summaryBody,
    };
  }

  /**
   * 하나의 진행 중인 사건 세션을 만든다.
   * @param {Object} scenario - ITSimData.scenarios 안의 시나리오 객체
   */
  function createCaseSession(scenario) {
    var stageMap = {};
    scenario.stages.forEach(function (s) { stageMap[s.id] = s; });

    var startMinutes = parseStartTime(scenario.startTime);

    var state = {
      scenario: scenario,
      currentStageId: scenario.stages[0].id,
      startMinutes: startMinutes,
      elapsedMinutes: 0,
      clockTime: formatClock(startMinutes),
      stepCount: 0,
      lastDecision: null,
      timeline: [
        {
          at: formatClock(startMinutes),
          elapsed: '+0분',
          label: '사건 접수',
          detail: scenario.briefing,
        },
      ],
      thread: [],
      done: false,
      result: null,
    };

    function currentStage() {
      return stageMap[state.currentStageId];
    }

    function pushThreadMessage(stage) {
      if (!stage || !stage.speaker) return;
      state.thread.push({
        at: state.clockTime,
        elapsed: '+' + formatElapsed(state.elapsedMinutes),
        from: stage.speaker,
        to: stage.listener || null,
        body: stage.narration || stage.summary || '',
        terminal: !!stage.terminal,
        result: stage.result || null,
      });
    }

    pushThreadMessage(currentStage());

    function choose(choiceId) {
      if (state.done) return state;
      var stage = currentStage();
      if (!stage || stage.terminal) return state;

      var choice = (stage.choices || []).filter(function (c) { return c.id === choiceId; })[0];
      if (!choice) return state;

      var delta = typeof choice.minutes === 'number' && choice.minutes > 0 ? choice.minutes : 2;
      state.elapsedMinutes += delta;
      state.clockTime = formatClock(state.startMinutes + state.elapsedMinutes);
      state.stepCount += 1;
      state.lastDecision = {
        label: choice.label,
        consequence: choice.consequence || '',
        delta: '+' + delta + '분',
      };

      state.timeline.push({
        at: state.clockTime,
        elapsed: '+' + formatElapsed(state.elapsedMinutes),
        delta: '+' + delta + '분',
        label: choice.label,
        detail: choice.consequence || '',
      });

      state.thread.push({
        at: state.clockTime,
        elapsed: '+' + formatElapsed(state.elapsedMinutes),
        from: scenario.player,
        to: null,
        body: choice.label + (choice.consequence ? ' — ' + choice.consequence : ''),
        isAction: true,
      });

      state.currentStageId = choice.next;
      var nextStage = stageMap[state.currentStageId];
      pushThreadMessage(nextStage);

      if (nextStage && nextStage.terminal) {
        state.done = true;
        state.result = nextStage.result;
        state.timeline.push({
          at: state.clockTime,
          elapsed: '+' + formatElapsed(state.elapsedMinutes),
          label: '사건 종결 (' + resultLabel(nextStage.result) + ')',
          detail: nextStage.summary,
        });
      }
      return state;
    }

    return {
      getState: function () { return state; },
      currentStage: currentStage,
      choose: choose,
    };
  }

  return {
    createCaseSession: createCaseSession,
    computeScorecard: computeScorecard,
    normalizeRecord: normalizeRecord,
    formatClock: formatClock,
    formatElapsed: formatElapsed,
    resultLabel: resultLabel,
  };
})();
