# SSD Auto-Enrich Pipeline (`jjunstone/SSD` 적용 키트)

핸드폰에서 **유튜브 URL + 내 날것의 생각 1~2줄**만 던지면, GitHub Actions가 자동으로:
1. 유튜브 제목 · 채널명 · 썸네일 · 자막(Transcript) 추출
2. Gemini API로 **나의 생각 구조화 + 유튜브 핵심 요약 + AI의 반론/연결/후속 질문** 생성
3. 이슈 본문 · 제목 · 라벨(`thoughts`, `유튜브`, 주제 라벨, `enriched`) 자동 업데이트

까지 끝내 주는 서버리스(서버비 0원) 파이프라인입니다. 정리된 글은 [`portfolio/notes.html`](../portfolio/notes.html#thoughts)의 **Thoughts** 공간에 자동 반영됩니다.

---

## 1. `jjunstone/SSD` 레포에 적용하기 (3분 세팅)

이 폴더(`ssd-automation/`) 안의 파일 4종을 **`https://github.com/jjunstone/SSD`** 저장소의 루트에 그대로 복사·푸시하세요.

```text
jjunstone/SSD/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── config.yml
│   │   └── insight-capture.yml
│   └── workflows/
│       └── enrich-insight.yml
└── scripts/
    ├── enrich_issue.py
    └── requirements.txt
```

### Secrets 등록
1. [Google AI Studio](https://aistudio.google.com/apikey)에서 무료 Gemini API 키 발급
2. `jjunstone/SSD` 저장소 → **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `GEMINI_API_KEY`
   - Secret: 발급받은 API 키
3. *(선택)* 모델을 바꾸고 싶다면 Repository Variables에 `GEMINI_MODEL` 추가 (기본값: `gemini-3.5-flash-lite`)

> **보안 가드:** 공개 저장소 악용 방지를 위해, 워크플로우는 **레포 소유자(`github.repository_owner`)가 작성한 이슈**에서만 자동 실행됩니다.

---

## 2. 핸드폰에서 10초 컷으로 기록하는 2가지 방법

### 방법 1. GitHub Mobile 앱 또는 홈화면 북마크 (세팅 0초 · 추천)
아래 링크를 스마트폰 홈 화면에 바로가기로 추가하거나, GitHub Mobile 앱에서 `jjunstone/SSD → New Issue → Insight & YouTube 빠른 기록`을 선택합니다.

```text
https://github.com/jjunstone/SSD/issues/new?template=insight-capture.yml
```

- 유튜브 링크 붙여넣기 (순수 축구·일상 고민이면 비워두기)
- 키보드 **음성 받아쓰기(마이크)**로 내 생각 2~3문장 말하고 제출
- 약 20~30초 뒤 `notes.html#insight`에 썸네일·요약·AI 관점이 정리되어 표시됨

### 방법 2. iPhone 단축어 (유튜브 앱 `공유 → SSD 저장` 1-Tap)
iPhone 사용 시 **단축어(Shortcuts)** 앱에서 새 단축어를 만들고 **"공유 시트에서 보기"**를 켠 뒤 아래 4단계만 넣으면 됩니다.

1. **입력 받기:** 공유 시트에서 `URL` 받기 (`단축어 입력`)
2. **입력 요청 (텍스트):** 질문 `"이 영상 보며 든 생각은?"` → `제공된 입력` (음성 받아쓰기 가능)
3. **URL의 콘텐츠 가져오기 (POST):**
   - URL: `https://api.github.com/repos/jjunstone/SSD/issues`
   - 헤더:
     - `Authorization`: `Bearer <GitHub Fine-grained PAT (jjunstone/SSD Issues: Read & Write)>`
     - `Accept`: `application/vnd.github+json`
   - 요청 본문 (JSON):
     - `title`: `[메모] `
     - `body`: `<단축어 입력>\n\n<제공된 입력>`
     - `labels`: `["thoughts", "raw"]`
4. **알림 보기:** `"SSD에 전송 완료! 30초 뒤 자동 정리됩니다."`

*(Android에서는 무료 앱 **HTTP Shortcuts**로 동일한 POST 요청을 공유 메뉴에 등록할 수 있습니다.)*

---

## 3. 공간 분리 라벨 규칙 (`notes.html` 연동)

| 목적 | 라벨 규칙 | 노출 공간 |
|---|---|---|
| 기술 아티클 · 트러블슈팅 · 기술 Insight | 기존 기술 라벨 (`Infra`, `Security`, `AI`, `Insight` 등) | **Tech Archive** (기본 화면) |
| 유튜브 · 축구 · 일상 · 암묵지 | `thoughts` 포함 (자동 파이프라인이 기본 부여) | **Thoughts** |
| 유튜브 요약인데 Tech로 승격 | `thoughts` 제거 또는 `space:tech` 추가 | **Tech Archive** |

---

## 4. 로컬 테스트 실행

```bash
python -m unittest discover -s ssd-automation/tests -v
```
