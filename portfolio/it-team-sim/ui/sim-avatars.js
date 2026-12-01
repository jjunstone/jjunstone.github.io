/**
 * IT TEAM SIMULATOR — Vector Character & Team Icon Module
 *
 * 픽셀 아트가 아닌 모던 플랫 벡터(SVG) 스타일의 14인 캐릭터 초상화와
 * 6개 팀(총괄/DBA/보안/네트워크/인프라·DevOps/서버) 도메인 아이콘을 렌더링한다.
 *
 * 특징:
 * - 모든 해상도(26px 스레드 / 44px 조직도 / 58px 모달)에서 선명한 벡터 그래픽
 * - 역할별 고유 헤어·안경·복장(정장/블레이저/후드/헤드셋 등)으로 직급과 직무 개성 표현
 * - 상황실 상태(speaking / listening / player / standby)에 따라 표정이 실시간 변화
 */
window.ITSimAvatars = (function () {
  'use strict';

  /* ── 팀 도메인 미니 아이콘 (16x16 viewBox) ── */
  var TEAM_ICONS = {
    '총괄': '<path d="M8 1.8l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4L2.2 6l4-.6L8 1.8z" fill="currentColor"/>',
    'DBA팀': '<ellipse cx="8" cy="4.2" rx="4.6" ry="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
             '<path d="M3.4 4.2v7.6c0 1 2.1 1.8 4.6 1.8s4.6-.8 4.6-1.8V4.2" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
             '<path d="M3.4 8c0 1 2.1 1.8 4.6 1.8s4.6-.8 4.6-1.8" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    '보안팀': '<path d="M8 1.8l4.8 1.9v4c0 3-2 5.4-4.8 6.5-2.8-1.1-4.8-3.5-4.8-6.5v-4L8 1.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
             '<path d="M5.8 8.1l1.5 1.5 3-3.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    '네트워크팀': '<circle cx="8" cy="3.5" r="1.7" fill="currentColor"/>' +
                '<circle cx="3.6" cy="11.8" r="1.7" fill="currentColor"/>' +
                '<circle cx="12.4" cy="11.8" r="1.7" fill="currentColor"/>' +
                '<path d="M8 5.2v2.7m0 0l-3.4 2.8M8 7.9l3.4 2.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    '인프라/DevOps팀': '<path d="M4.8 12.2h6.8a2.4 2.4 0 0 0 .3-4.8 3.6 3.6 0 0 0-7-.8 2.6 2.6 0 0 0-.1 5.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    '서버팀': '<rect x="2.8" y="2.6" width="10.4" height="4.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
             '<rect x="2.8" y="9.2" width="10.4" height="4.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
             '<circle cx="5.2" cy="4.7" r=".8" fill="currentColor"/><circle cx="5.2" cy="11.3" r=".8" fill="currentColor"/>' +
             '<path d="M7.6 4.7h3.4M7.6 11.3h3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    '상황실': '<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
             '<circle cx="8" cy="8" r="2.2" fill="currentColor"/>' +
             '<path d="M8 1.4v1.8M8 12.8v1.8M1.4 8h1.8M12.8 8h1.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  };

  function renderTeamIcon(deptName, size) {
    var s = size || 14;
    var path = TEAM_ICONS[deptName] || TEAM_ICONS['총괄'];
    return '<svg class="team-icon" width="' + s + '" height="' + s + '" viewBox="0 0 16 16" aria-hidden="true">' + path + '</svg>';
  }

  /* ── 14인 개별 캐릭터 외형 프리셋 ── */
  var PROFILES = {
    ciso: {
      bg: '#eceff4', skin: '#f3cfb6', skinShadow: '#e2b89b',
      hairColor: '#3a404a', hairHighlight: '#9aa3b2', hair: 'executive-part',
      outfit: 'suit', outfitColor: '#1f2937', accentColor: '#173c78',
      glasses: 'rect', accessory: null, brow: 'firm',
    },
    dba_lead: {
      bg: '#e8effa', skin: '#f6d4bc', skinShadow: '#e5bea2',
      hairColor: '#2d2926', hairHighlight: '#4a433d', hair: 'side-part',
      outfit: 'blazer', outfitColor: '#173c78', accentColor: '#dbe7fb',
      glasses: 'classic', accessory: null, brow: 'calm',
    },
    db_employee: {
      bg: '#edf3fc', skin: '#f9dcc6', skinShadow: '#e8c4aa',
      hairColor: '#3b302a', hairHighlight: '#5a4a41', hair: 'soft-round',
      outfit: 'knit', outfitColor: '#2c5aa0', accentColor: '#ffffff',
      glasses: null, accessory: null, brow: 'soft',
    },
    security_lead: {
      bg: '#fdeeed', skin: '#f9dac4', skinShadow: '#e7c1a8',
      hairColor: '#252630', hairHighlight: '#444659', hair: 'long-straight',
      outfit: 'blazer', outfitColor: '#2b2d36', accentColor: '#b42318',
      glasses: null, accessory: 'earpiece', brow: 'sharp',
    },
    security_employee: {
      bg: '#fef1f0', skin: '#fadcc6', skinShadow: '#e9c3aa',
      hairColor: '#362a26', hairHighlight: '#54423c', hair: 'bun',
      outfit: 'collar', outfitColor: '#b42318', accentColor: '#ffffff',
      glasses: null, accessory: null, brow: 'soft',
    },
    security_support: {
      bg: '#fceeec', skin: '#f2ccb2', skinShadow: '#dfb598',
      hairColor: '#32363e', hairHighlight: '#505662', hair: 'neat-short',
      outfit: 'tech-vest', outfitColor: '#3b3f4a', accentColor: '#d9483b',
      glasses: 'round', accessory: 'headset', brow: 'calm',
    },
    network_manager: {
      bg: '#fdf3e7', skin: '#f4cfb4', skinShadow: '#e2b798',
      hairColor: '#2f2925', hairHighlight: '#4e443d', hair: 'wavy-short',
      outfit: 'blazer', outfitColor: '#92400e', accentColor: '#fef3c7',
      glasses: 'rect', accessory: null, brow: 'firm',
    },
    network_employee: {
      bg: '#fef5eb', skin: '#fadcc6', skinShadow: '#e8c4aa',
      hairColor: '#3e2d24', hairHighlight: '#5e4537', hair: 'ponytail',
      outfit: 'collar', outfitColor: '#c25912', accentColor: '#ffffff',
      glasses: null, accessory: null, brow: 'soft',
    },
    server_manager: {
      bg: '#e7f6f2', skin: '#f0c7ab', skinShadow: '#deb192',
      hairColor: '#272a2e', hairHighlight: '#454a52', hair: 'crop',
      outfit: 'tech-vest', outfitColor: '#0f6656', accentColor: '#d1fae5',
      glasses: null, accessory: null, brow: 'firm',
    },
    server_employee: {
      bg: '#edf9f5', skin: '#f7d6be', skinShadow: '#e5bfa4',
      hairColor: '#372e28', hairHighlight: '#55473e', hair: 'tousled',
      outfit: 'knit', outfitColor: '#1b8370', accentColor: '#ffffff',
      glasses: null, accessory: null, brow: 'soft',
    },
    infra_devops_manager: {
      bg: '#f2effc', skin: '#f9dac4', skinShadow: '#e7c1a8',
      hairColor: '#2c2536', hairHighlight: '#4a3f5c', hair: 'long-wave',
      outfit: 'blazer', outfitColor: '#4c358f', accentColor: '#ede9fe',
      glasses: null, accessory: null, brow: 'calm',
    },
    infra_employee_1: {
      bg: '#f4f1fd', skin: '#f4cfb5', skinShadow: '#e1b89b',
      hairColor: '#2a2a32', hairHighlight: '#484856', hair: 'spiky',
      outfit: 'collar', outfitColor: '#6b4fbb', accentColor: '#ffffff',
      glasses: null, accessory: null, brow: 'calm',
    },
    infra_employee_2: {
      bg: '#f5f2fd', skin: '#fadcc7', skinShadow: '#e8c4ab',
      hairColor: '#3a2d33', hairHighlight: '#5a464f', hair: 'bob',
      outfit: 'knit', outfitColor: '#7c62cc', accentColor: '#ffffff',
      glasses: 'round', accessory: null, brow: 'soft',
    },
    devops_employee: {
      bg: '#f1eefc', skin: '#f7d7c0', skinShadow: '#e5c1a7',
      hairColor: '#2d2b35', hairHighlight: '#4d4a5c', hair: 'tied-back',
      outfit: 'hoodie', outfitColor: '#5b42a6', accentColor: '#ddd6fe',
      glasses: null, accessory: 'neck-phones', brow: 'soft',
    },
  };

  function hairBack(p) {
    var c = p.hairColor;
    switch (p.hair) {
      case 'long-straight':
        return '<path d="M16 26c0-11 7-18 16-18s16 7 16 18v24c0 3-3 5-6 5H22c-3 0-6-2-6-5V26z" fill="' + c + '"/>';
      case 'long-wave':
        return '<path d="M15 27c0-11 7-19 17-19s17 8 17 19c1 7-2 15-4 22-1 3-4 4-7 4H26c-3 0-6-1-7-4-2-7-5-15-4-22z" fill="' + c + '"/>';
      case 'bob':
        return '<path d="M16 27c0-11 7-18 16-18s16 7 16 18v15c0 4-3 6-7 6H23c-4 0-7-2-7-6V27z" fill="' + c + '"/>';
      case 'bun':
        return '<circle cx="32" cy="9.5" r="6.8" fill="' + c + '"/>' +
               '<path d="M18 26c0-9.5 6.3-16 14-16s14 6.5 14 16v9H18v-9z" fill="' + c + '"/>';
      case 'ponytail':
        return '<path d="M44 21c6 1 9 7 8 17-.3 3.5-2.5 6-5 6.5-1.5-4.5-1.2-10-3-16z" fill="' + c + '"/>' +
               '<path d="M18 26c0-9.5 6.3-16 14-16s14 6.5 14 16v8H18v-8z" fill="' + c + '"/>';
      case 'tied-back':
        return '<circle cx="46.5" cy="24" r="4.5" fill="' + c + '"/>' +
               '<path d="M18 26c0-9.5 6.3-16 14-16s14 6.5 14 16v8H18v-8z" fill="' + c + '"/>';
      default:
        return '<path d="M18 26c0-9.5 6.3-16.5 14-16.5S46 16.5 46 26v7H18v-7z" fill="' + c + '"/>';
    }
  }

  function hairFront(p) {
    var c = p.hairColor;
    var h = p.hairHighlight;
    switch (p.hair) {
      case 'executive-part':
        return '<path d="M18.5 27c.5-9.5 6-15 14.5-15 7.5 0 12.5 5 12.8 14.2-2.2-4.8-6.5-6.6-13.5-6.4-5.2.1-9.6 1.8-13.8 7.2z" fill="' + c + '"/>' +
               '<path d="M19 25c2.2-2.4 4.8-3.8 7.5-4.4" stroke="' + h + '" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/>' +
               '<path d="M44.8 25c-1.5-2.2-3.2-3.4-5.2-4" stroke="' + h + '" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".8"/>';
      case 'side-part':
        return '<path d="M18.5 27.5c.4-9.5 6.2-15.5 14-15.5 7.6 0 13 5.2 13.2 14.8-3-4.8-8.2-6.8-15.5-5.6-4.5.7-8.4 2.7-11.7 6.3z" fill="' + c + '"/>';
      case 'soft-round':
        return '<path d="M18.5 27.5c.8-10 6.5-15.5 13.5-15.5s12.7 5.5 13.5 15.5c-3.5-3.8-8-5.3-13.5-5.3s-10 1.5-13.5 5.3z" fill="' + c + '"/>';
      case 'long-straight':
        return '<path d="M18 28c.8-10.5 6.5-16 14-16s13.2 5.5 14 16c-2.5-5.5-7-8.2-13.8-7.4-5.4.6-9.8 3-14.2 7.4z" fill="' + c + '"/>' +
               '<path d="M18 27c-.4 8 0 15 1.8 20h2.6c-1.4-5-1.8-11-1.5-18.5z" fill="' + c + '"/>' +
               '<path d="M46 27c.4 8 0 15-1.8 20h-2.6c1.4-5 1.8-11 1.5-18.5z" fill="' + c + '"/>';
      case 'long-wave':
        return '<path d="M18 28.5c.8-10.5 6.5-16.2 14-16.2s13.2 5.7 14 16.2c-3.6-4.5-7.4-7-13.5-6.8-6.4.2-10.8 2.6-14.5 6.8z" fill="' + c + '"/>' +
               '<path d="M18 28c-1 6.5.2 13 2 18h2.5c-1.5-4.5-2-10-1.5-16.8z" fill="' + c + '"/>' +
               '<path d="M46 28c1 6.5-.2 13-2 18h-2.5c1.5-4.5 2-10 1.5-16.8z" fill="' + c + '"/>';
      case 'bob':
        return '<path d="M18 27.5c.6-10 6.4-15.5 14-15.5s13.4 5.5 14 15.5c-4.5-3.2-9-4.2-14-4.2s-9.5 1-14 4.2z" fill="' + c + '"/>' +
               '<path d="M18 27c-.5 6 .5 11.5 2.4 15.2l2.3-.8c-1.4-3.4-2-8-1.8-13.5z" fill="' + c + '"/>' +
               '<path d="M46 27c.5 6-.5 11.5-2.4 15.2l-2.3-.8c1.4-3.4 2-8 1.8-13.5z" fill="' + c + '"/>';
      case 'bun':
      case 'ponytail':
        return '<path d="M18.5 27c.8-9.5 6.2-15 13.5-15s12.7 5.5 13.5 15c-3.4-4.2-7.8-6.2-14.2-5.4-4.8.6-8.9 2.3-12.8 5.4z" fill="' + c + '"/>';
      case 'neat-short':
        return '<path d="M19 26c.8-9 6.2-14 13-14s12.2 5 13 14c-3.4-3.8-7.8-5.2-13-5.2S22.4 22.2 19 26z" fill="' + c + '"/>';
      case 'wavy-short':
        return '<path d="M18.2 27c.5-9.5 6.2-15.5 13.8-15.5 7.5 0 13.2 5.8 13.6 15-3-4.2-5.5-5.6-9-5-3.2.5-5.2-.6-7.6-1.4-4-1.3-7.6 2-10.8 6.9z" fill="' + c + '"/>';
      case 'crop':
        return '<path d="M19.5 24.5c1-7.8 6-12.5 12.5-12.5s11.5 4.7 12.5 12.5c-3.8-2.8-8-3.8-12.5-3.8s-8.7 1-12.5 3.8z" fill="' + c + '"/>';
      case 'tousled':
        return '<path d="M18.5 27c.5-9.2 6-15.2 13.5-15.2 7.5 0 13 5.8 13.5 15.2-2.6-3.8-5.4-5.4-8.4-4.2-2.3.9-4.5-1.2-7-1.6-4.2-.6-8.2 1.8-11.6 5.8z" fill="' + c + '"/>';
      case 'spiky':
        return '<path d="M18.5 26.5c.6-8 4-13 8-14.5l1.5 2.4c2.4-2.8 5.2-3.6 8.5-2.6l.8 2.2c4.4 1.2 7.6 5.5 8.2 12.5-3.4-4-7.8-5.6-13.5-5.6s-10.1 1.6-13.5 5.6z" fill="' + c + '"/>';
      case 'tied-back':
        return '<path d="M18.5 26.8c.8-9.3 6.2-14.8 13.5-14.8s12.7 5.5 13.5 14.8c-3.8-4-8.4-5.8-13.5-5.8s-9.7 1.8-13.5 5.8z" fill="' + c + '"/>';
      default:
        return '';
    }
  }

  function renderOutfit(p) {
    var o = p.outfitColor;
    var a = p.accentColor;
    switch (p.outfit) {
      case 'suit':
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<polygon points="26,48 32,59 38,48" fill="#ffffff"/>' +
               '<polygon points="30.5,51 33.5,51 34.4,64 29.6,64" fill="' + a + '"/>' +
               '<polygon points="30.2,49 33.8,49 33,52 31,52" fill="' + a + '"/>';
      case 'blazer':
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<path d="M26.5 48.2L32 58l5.5-9.8c-1.8-.5-3.6-.7-5.5-.7s-3.7.2-5.5.7z" fill="' + a + '"/>';
      case 'hoodie':
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<path d="M24 49.5c2.2 3.2 5 4.8 8 4.8s5.8-1.6 8-4.8" fill="none" stroke="' + a + '" stroke-width="2.2" stroke-linecap="round"/>' +
               '<path d="M28 54.2v6.5M36 54.2v6.5" stroke="' + a + '" stroke-width="1.3" stroke-linecap="round"/>';
      case 'tech-vest':
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<path d="M25.5 48.2h13L35.5 64h-7l-3-15.8z" fill="' + a + '" opacity=".9"/>' +
               '<line x1="32" y1="51" x2="32" y2="64" stroke="' + o + '" stroke-width="1.2" opacity=".45"/>';
      case 'collar':
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<path d="M26 48.2l6 5.2 6-5.2" fill="none" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"/>';
      default: // knit
        return '<path d="M10 64c1.5-11 9.5-16.5 22-16.5S52.5 53 54 64H10z" fill="' + o + '"/>' +
               '<path d="M26.5 48.3c1.5 2.4 3.4 3.5 5.5 3.5s4-1.1 5.5-3.5" fill="none" stroke="' + a + '" stroke-width="2" stroke-linecap="round"/>';
    }
  }

  function renderGlasses(type) {
    if (!type) return '';
    if (type === 'rect') {
      return '<g fill="rgba(255,255,255,.22)" stroke="#23272f" stroke-width="1.4">' +
        '<rect x="21.5" y="28.6" width="8.6" height="5.4" rx="1.6"/>' +
        '<rect x="33.9" y="28.6" width="8.6" height="5.4" rx="1.6"/>' +
        '<line x1="30.1" y1="31.1" x2="33.9" y2="31.1"/>' +
      '</g>';
    }
    if (type === 'round') {
      return '<g fill="rgba(255,255,255,.2)" stroke="#2c3038" stroke-width="1.35">' +
        '<circle cx="26" cy="31.5" r="4.1"/>' +
        '<circle cx="38" cy="31.5" r="4.1"/>' +
        '<line x1="30.1" y1="31.4" x2="33.9" y2="31.4"/>' +
      '</g>';
    }
    // classic
    return '<g fill="rgba(255,255,255,.18)" stroke="#2b3342" stroke-width="1.3">' +
      '<rect x="21.8" y="28.8" width="8.2" height="5.4" rx="2.4"/>' +
      '<rect x="34" y="28.8" width="8.2" height="5.4" rx="2.4"/>' +
      '<line x1="30" y1="31.2" x2="34" y2="31.2"/>' +
    '</g>';
  }

  function renderAccessory(acc) {
    if (acc === 'headset') {
      return '<path d="M18.2 29.5C18.2 13.5 45.8 13.5 45.8 29.5" fill="none" stroke="#2d323c" stroke-width="1.8" stroke-linecap="round"/>' +
             '<path d="M18.5 31v4.5c0 3 2.5 4.8 7.5 5.2" fill="none" stroke="#2d323c" stroke-width="1.5" stroke-linecap="round"/>' +
             '<circle cx="26.5" cy="40.7" r="1.4" fill="#2d323c"/>' +
             '<rect x="16.6" y="28.2" width="3.4" height="6.2" rx="1.5" fill="#2d323c"/>' +
             '<rect x="44" y="28.2" width="3.4" height="6.2" rx="1.5" fill="#2d323c"/>';
    }
    if (acc === 'earpiece') {
      return '<circle cx="45.2" cy="34.2" r="1.5" fill="#b42318"/>';
    }
    if (acc === 'neck-phones') {
      return '<path d="M23.5 48.5c0 3.2 3.8 5.2 8.5 5.2s8.5-2 8.5-5.2" fill="none" stroke="#27272a" stroke-width="1.6"/>' +
             '<rect x="21.5" y="46.2" width="3.5" height="5.5" rx="1.5" fill="#27272a"/>' +
             '<rect x="39" y="46.2" width="3.5" height="5.5" rx="1.5" fill="#27272a"/>';
    }
    return '';
  }

  function renderFaceDetails(p, mode) {
    var isSpeaking = mode && mode.indexOf('speaking') !== -1;
    var isListening = mode && mode.indexOf('listening') !== -1;

    // Eyebrows
    var browY = isSpeaking ? 26.2 : 27.1;
    var browStroke = p.brow === 'firm' ? '1.6' : (p.brow === 'sharp' ? '1.45' : '1.3');
    var brows = '<path d="M23.2 ' + browY + ' Q26 ' + (browY - 1) + ' 28.8 ' + browY + '" fill="none" stroke="' + p.hairColor + '" stroke-width="' + browStroke + '" stroke-linecap="round"/>' +
                '<path d="M35.2 ' + browY + ' Q38 ' + (browY - 1) + ' 40.8 ' + browY + '" fill="none" stroke="' + p.hairColor + '" stroke-width="' + browStroke + '" stroke-linecap="round"/>';

    // Eyes with tiny specular highlight
    var eyes = '<circle cx="26" cy="31.5" r="1.9" fill="#1f2328"/>' +
               '<circle cx="26.6" cy="30.9" r=".55" fill="#ffffff"/>' +
               '<circle cx="38" cy="31.5" r="1.9" fill="#1f2328"/>' +
               '<circle cx="38.6" cy="30.9" r=".55" fill="#ffffff"/>';

    // Soft blush
    var blush = '<ellipse cx="22.8" cy="35.3" rx="2.3" ry="1.2" fill="#e88b7d" opacity=".24"/>' +
                '<ellipse cx="41.2" cy="35.3" rx="2.3" ry="1.2" fill="#e88b7d" opacity=".24"/>';

    // Subtle nose
    var nose = '<path d="M32 33.4v2.3c0 .4.4.7.9.7" fill="none" stroke="' + p.skinShadow + '" stroke-width="1.2" stroke-linecap="round"/>';

    // Expression-responsive mouth
    var mouth;
    if (isSpeaking) {
      mouth = '<ellipse cx="32" cy="39.8" rx="2.9" ry="2.2" fill="#9c4242"/>' +
              '<path d="M29.8 39.2h4.4" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" opacity=".85"/>';
    } else if (isListening) {
      mouth = '<path d="M29.2 39.8 Q32 40.3 34.8 39.5" fill="none" stroke="#8c5448" stroke-width="1.5" stroke-linecap="round"/>';
    } else {
      mouth = '<path d="M28.6 39.2 Q32 42 35.4 39.2" fill="none" stroke="#8c5448" stroke-width="1.5" stroke-linecap="round"/>';
    }

    return brows + eyes + blush + nose + mouth;
  }

  /**
   * 캐릭터 아바타 HTML을 반환한다.
   * @param {Object} person - ITSimData.roster 객체
   * @param {Object} [opts] - { mode: string, size: 'sm'|'md'|'lg', showDeptIcon: boolean }
   */
  function renderAvatar(person, opts) {
    if (!person) return '';
    opts = opts || {};
    var p = PROFILES[person.id] || PROFILES.db_employee;
    var mode = opts.mode || 'idle';
    var size = opts.size || 'md';
    var showDeptIcon = opts.showDeptIcon !== false;
    var clipId = 'av_' + person.id + '_' + size + '_' + (opts.uid || '0');

    var svg =
      '<svg class="char-svg" viewBox="0 0 64 64" aria-hidden="true">' +
        '<defs><clipPath id="' + clipId + '"><circle cx="32" cy="32" r="30"/></clipPath></defs>' +
        '<circle cx="32" cy="32" r="30" fill="' + p.bg + '"/>' +
        '<g clip-path="url(#' + clipId + ')">' +
          hairBack(p) +
          renderOutfit(p) +
          // Neck
          '<rect x="27.5" y="41.5" width="9" height="9" rx="4" fill="' + p.skinShadow + '"/>' +
          // Ears
          '<circle cx="19.5" cy="33" r="3.2" fill="' + p.skin + '"/>' +
          '<circle cx="44.5" cy="33" r="3.2" fill="' + p.skin + '"/>' +
          // Head
          '<rect x="20" y="17.5" width="24" height="27.5" rx="12" fill="' + p.skin + '"/>' +
          renderFaceDetails(p, mode) +
          renderGlasses(p.glasses) +
          hairFront(p) +
          renderAccessory(p.accessory) +
        '</g>' +
        '<circle cx="32" cy="32" r="29.5" fill="none" stroke="' + person.color + '" stroke-opacity=".28" stroke-width="1.5"/>' +
      '</svg>';

    var badge = showDeptIcon
      ? '<span class="char-dept-badge" style="--role-color:' + person.color + '">' + renderTeamIcon(person.dept, 10) + '</span>'
      : '';

    var levelClass = ' char-avatar-' + (person.level || 'staff');
    var sizeClass = ' char-avatar-' + size;
    var stateClass = (mode && mode.indexOf('speaking') !== -1) ? ' is-speaking' : '';

    return '<span class="char-avatar' + levelClass + sizeClass + stateClass + '" style="--role-color:' + person.color + '">' +
      svg + badge +
    '</span>';
  }

  return {
    renderAvatar: renderAvatar,
    renderTeamIcon: renderTeamIcon,
  };
})();
