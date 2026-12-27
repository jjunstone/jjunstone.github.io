#!/usr/bin/env python3
"""Auto-enrich raw SSD Insight/YouTube GitHub Issues using Gemini API.

Designed for the jjunstone/SSD repository and portfolio/notes.html viewer.
Zero external HTTP SDK dependencies (uses Python stdlib urllib + optional youtube-transcript-api).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from typing import Any

MAX_TRANSCRIPT_CHARS = 18000
DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

TITLE_PREFIX_RE = re.compile(r"^\[(메모|유튜브|생각|insight|thoughts)\]\s*", re.IGNORECASE)
YOUTUBE_ID_RE = re.compile(
    r"https?://(?:(?:www|m)\.)?"
    r"(?:youtube\.com/(?:watch\?(?:[^\s)\"']*?&)?v=|shorts/|live/|embed/)|youtu\.be/)"
    r"([A-Za-z0-9_-]{11})"
)
FULL_URL_RE = re.compile(r"https?://[^\s<>)\"']+")
SECTION_HEADING_RE = re.compile(r"^###\s+(.+?)\s*$", re.MULTILINE)

CURATED_TOPIC_LABELS = [
    "축구",
    "일상",
    "독서",
    "경제",
    "부동산",
    "생각",
    "회고",
    "커리어",
    "AI",
    "인프라",
    "보안",
    "데이터",
    "심리",
    "커뮤니케이션",
]

REMOVE_AFTER_ENRICH = {"raw", "auto-enrich"}


@dataclass
class ParsedCapture:
    raw_title: str
    clean_title: str
    raw_thought: str
    youtube_id: str | None = None
    youtube_url: str | None = None
    reference_urls: list[str] = field(default_factory=list)
    manual_topics: list[str] = field(default_factory=list)
    skip_ai: bool = False


@dataclass
class YoutubeContext:
    video_id: str
    url: str
    thumbnail_url: str
    title: str = ""
    channel: str = ""
    transcript: str = ""
    transcript_lang: str = ""
    transcript_available: bool = False


def extract_youtube_id(text: str) -> str | None:
    match = YOUTUBE_ID_RE.search(text or "")
    return match.group(1) if match else None


def canonical_youtube_url(video_id: str) -> str:
    return f"https://www.youtube.com/watch?v={video_id}"


def _clean_form_value(val: str) -> str:
    cleaned = (val or "").strip()
    if cleaned.lower() == "_no response_":
        return ""
    return cleaned


def _split_topics(raw: str) -> list[str]:
    if not raw:
        return []
    parts = re.split(r"[,/#\n]+", raw)
    topics: list[str] = []
    for part in parts:
        token = part.strip()
        if token and token not in topics:
            topics.append(token)
    return topics


def parse_raw_issue(title: str, body: str) -> ParsedCapture:
    """Parse either a GitHub Issue Form body or a quick freeform mobile dump."""
    raw_title = (title or "").strip()
    clean_title = TITLE_PREFIX_RE.sub("", raw_title).strip()
    raw_body = (body or "").replace("\r\n", "\n").strip()

    sections: dict[str, str] = {}
    matches = list(SECTION_HEADING_RE.finditer(raw_body))
    if matches:
        for idx, match in enumerate(matches):
            heading = match.group(1).strip()
            start = match.end()
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw_body)
            sections[heading] = _clean_form_value(raw_body[start:end])

    url_field = ""
    thought_field = ""
    topics_field = ""
    mode_field = ""

    if sections:
        for key, value in sections.items():
            lower_key = key.lower()
            if "url" in lower_key or "링크" in lower_key:
                url_field = value
            elif "나의 생각" in key or "생각" in key or "메모" in key:
                thought_field = value
            elif "주제" in key or "키워드" in key or "라벨" in key or "태그" in key:
                topics_field = value
            elif "정리 방식" in key or "방식" in key or "mode" in lower_key:
                mode_field = value

    combined_for_urls = f"{url_field}\n{thought_field}\n{raw_body}"
    yt_id = extract_youtube_id(combined_for_urls)
    yt_url = canonical_youtube_url(yt_id) if yt_id else None

    all_urls = FULL_URL_RE.findall(combined_for_urls)
    ref_urls: list[str] = []
    for u in all_urls:
        trimmed = u.rstrip(".,);")
        if yt_id and extract_youtube_id(trimmed) == yt_id:
            continue
        if trimmed not in ref_urls:
            ref_urls.append(trimmed)

    if thought_field:
        raw_thought = thought_field
    else:
        # Freeform mobile capture: remove standalone URL lines so the user's thought stays clean.
        kept_lines: list[str] = []
        for line in raw_body.splitlines():
            stripped = line.strip()
            if stripped and FULL_URL_RE.fullmatch(stripped):
                continue
            kept_lines.append(line)
        raw_thought = "\n".join(kept_lines).strip()
        if not raw_thought and clean_title:
            raw_thought = clean_title

    skip_ai = ("원문 그대로" in mode_field) or ("건너뛰기" in mode_field)

    return ParsedCapture(
        raw_title=raw_title,
        clean_title=clean_title,
        raw_thought=raw_thought,
        youtube_id=yt_id,
        youtube_url=yt_url,
        reference_urls=ref_urls,
        manual_topics=_split_topics(topics_field),
        skip_ai=skip_ai,
    )


def resolve_youtube_thumbnail(video_id: str, timeout: float = 5.0) -> str:
    """Prefer maxresdefault.jpg when available; otherwise reliably fall back to hqdefault.jpg."""
    maxres = f"https://i.ytimg.com/vi/{video_id}/maxresdefault.jpg"
    fallback = f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
    req = urllib.request.Request(maxres, method="HEAD", headers={"User-Agent": "SSD-Enricher/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status == 200:
                return maxres
    except Exception:
        pass
    return fallback


def fetch_youtube_oembed(video_id: str, timeout: float = 8.0) -> tuple[str, str]:
    """Fetch video title and channel name via YouTube's public oEmbed endpoint."""
    watch_url = canonical_youtube_url(video_id)
    oembed_url = (
        "https://www.youtube.com/oembed?"
        + urllib.parse.urlencode({"url": watch_url, "format": "json"})
    )
    req = urllib.request.Request(oembed_url, headers={"User-Agent": "SSD-Enricher/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            return str(payload.get("title") or "").strip(), str(payload.get("author_name") or "").strip()
    except Exception:
        return "", ""


def _extract_snippet_text(snippets: Any) -> str:
    parts: list[str] = []
    for item in snippets:
        if isinstance(item, dict):
            text = str(item.get("text") or "").strip()
        else:
            text = str(getattr(item, "text", "") or "").strip()
        if text:
            parts.append(text.replace("\n", " "))
    joined = re.sub(r"\s+", " ", " ".join(parts)).strip()
    if len(joined) > MAX_TRANSCRIPT_CHARS:
        return joined[:MAX_TRANSCRIPT_CHARS].rstrip() + " ...(중략)"
    return joined


def fetch_youtube_transcript(video_id: str) -> tuple[str, str]:
    """Fetch transcript text and language code, supporting both v0.6.x and v1.x APIs."""
    try:
        from youtube_transcript_api import YouTubeTranscriptApi  # type: ignore
    except ImportError:
        return "", ""

    preferred_langs = ["ko", "ko-KR", "en", "en-US", "en-GB"]

    # v1.x instance API
    try:
        api = YouTubeTranscriptApi()
        if hasattr(api, "list"):
            transcript_list = api.list(video_id)
            chosen = None
            try:
                chosen = transcript_list.find_transcript(preferred_langs)
            except Exception:
                try:
                    chosen = transcript_list.find_generated_transcript(preferred_langs)
                except Exception:
                    for item in transcript_list:
                        chosen = item
                        break
            if chosen is not None:
                fetched = chosen.fetch()
                text = _extract_snippet_text(fetched)
                if text:
                    return text, str(getattr(chosen, "language_code", "") or "")
    except Exception:
        pass

    # v0.6.x classmethod API
    try:
        if hasattr(YouTubeTranscriptApi, "list_transcripts"):
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            chosen = None
            try:
                chosen = transcript_list.find_transcript(preferred_langs)
            except Exception:
                try:
                    chosen = transcript_list.find_generated_transcript(preferred_langs)
                except Exception:
                    for item in transcript_list:
                        chosen = item
                        break
            if chosen is not None:
                fetched = chosen.fetch()
                text = _extract_snippet_text(fetched)
                if text:
                    return text, str(getattr(chosen, "language_code", "") or "")
    except Exception:
        pass

    return "", ""


def gather_youtube_context(video_id: str) -> YoutubeContext:
    url = canonical_youtube_url(video_id)
    thumb = resolve_youtube_thumbnail(video_id)
    title, channel = fetch_youtube_oembed(video_id)
    transcript, lang = fetch_youtube_transcript(video_id)
    return YoutubeContext(
        video_id=video_id,
        url=url,
        thumbnail_url=thumb,
        title=title,
        channel=channel,
        transcript=transcript,
        transcript_lang=lang,
        transcript_available=bool(transcript),
    )


def build_gemini_prompt(capture: ParsedCapture, yt: YoutubeContext | None) -> str:
    allowed_labels = ", ".join(CURATED_TOPIC_LABELS)
    sections = [
        "너는 인프라·데이터 엔지니어 이준석의 개인 암묵지 저장소(SSD Archive - Insight & Thoughts) 편집 파트너다.",
        "사용자가 핸드폰으로 빠르게 던진 날것의 생각(및 선택적 유튜브 영상 정보)을 읽기 좋고 나중에 다시 꺼내 쓰기 좋은 구조화된 JSON으로 정리하라.",
        "",
        "[절대 규칙]",
        "1. 사용자의 원문 생각(나의 생각)을 최우선으로 존중하고 왜곡·과장하지 말라.",
        "2. 유튜브 자막이 제공되지 않았거나 비어 있다면, 절대 영상 내용을 추측하거나 지어내지 말라(근거 없으면 모른다 원칙). video_summary에는 빈 배열을 반환하거나 메타데이터에서 확실히 확인되는 범위만 명시하라.",
        "3. AI의 확장 관점에서는 '좋은 생각입니다', '흥미로운 통찰입니다' 같은 뻔한 칭찬을 절대 금지한다.",
        "   - ai_blind_spot: 사용자 생각에서 놓치기 쉬운 전제, 반론, 예외 상황 1~2문장",
        "   - ai_cross_link: 다른 영역(예: 시스템 설계, 조직 운영, 의사결정 프레임워크 등)과의 자연스러운 연결고리 1~2문장 (억지 연결 금지)",
        "   - ai_next_question: 이 고민을 한 단계 더 깊게 파볼 수 있는 날카로운 후속 질문 1개",
        "4. 모든 텍스트는 담백하고 명료한 한국어로 작성하고, 마크다운 헤딩(#)이나 HTML 태그를 값 안에 넣지 말라.",
        f"5. suggested_labels는 반드시 다음 목록 중에서만 가장 관련 깊은 1~2개를 고르라: [{allowed_labels}]",
        "6. title은 사용자가 이미 구체적 제목을 썼다면 의미를 살려 35자 이내로 다듬고, 비어 있거나 임시 제목이면 핵심 주제를 드러내는 35자 이내 한국어 제목을 작성하라.",
        "",
        "[출력 JSON 스키마]",
        json.dumps(
            {
                "title": "string",
                "one_line_trigger": "string (이 기록을 남기게 된 핵심 계기 한 문장)",
                "my_thoughts": ["string (사용자의 생각을 구조화한 2~4개 불릿)"],
                "video_summary": ["string (자막이 있을 때만 핵심 요약 3~5개, 없으면 [])"],
                "ai_blind_spot": "string",
                "ai_cross_link": "string",
                "ai_next_question": "string",
                "suggested_labels": ["string"],
            },
            ensure_ascii=False,
            indent=2,
        ),
        "",
        "[입력 데이터]",
        f"- 사용자 임시 제목: {capture.clean_title or '(없음)'}",
        f"- 사용자 지정 주제: {', '.join(capture.manual_topics) if capture.manual_topics else '(없음)'}",
        f"- 사용자의 날것의 생각:\n{capture.raw_thought or '(없음)'}",
    ]

    if capture.reference_urls:
        sections.append("- 참고 링크:\n" + "\n".join(f"  - {u}" for u in capture.reference_urls))

    if yt:
        sections.extend(
            [
                "",
                "[유튜브 영상 정보]",
                f"- URL: {yt.url}",
                f"- 제목: {yt.title or '(메타데이터 조회 실패)'}",
                f"- 채널: {yt.channel or '(알 수 없음)'}",
                f"- 자막 확보 여부: {'예 (' + yt.transcript_lang + ')' if yt.transcript_available else '아니오 (자막 미제공/차단 — 영상 내용 추측 금지)'}",
            ]
        )
        if yt.transcript_available:
            sections.append(f"- 자막 원문:\n{yt.transcript}")

    return "\n".join(sections)


def _strip_json_fences(raw_text: str) -> str:
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def call_gemini_api(
    prompt: str,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    timeout: float = 45.0,
) -> dict[str, Any]:
    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{urllib.parse.quote(model, safe='')}:generateContent"
    )
    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.4,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"Gemini API HTTP {exc.code}: {detail}") from exc

    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError(f"Gemini API returned no candidates: {json.dumps(data, ensure_ascii=False)[:400]}")

    parts = ((candidates[0].get("content") or {}).get("parts")) or []
    text = "".join(str(p.get("text") or "") for p in parts).strip()
    if not text:
        raise RuntimeError("Gemini API returned empty text response.")

    parsed = json.loads(_strip_json_fences(text))
    if not isinstance(parsed, dict):
        raise RuntimeError("Gemini API JSON response was not an object.")
    return parsed


def _quote_multiline(text: str) -> str:
    lines = [line.rstrip() for line in (text or "").strip().splitlines()]
    if not lines:
        return ""
    return "\n".join(f"> {line}" if line else ">" for line in lines)


def render_ssd_markdown(
    capture: ParsedCapture,
    enriched: dict[str, Any],
    yt: YoutubeContext | None,
) -> str:
    """Render clean pure-Markdown compatible with portfolio/notes.html renderSafeMarkdown()."""
    blocks: list[str] = []

    if yt:
        blocks.append(f"![thumbnail]({yt.thumbnail_url})")

    trigger = str(enriched.get("one_line_trigger") or "").strip()
    if trigger:
        blocks.append(f"> **한 줄 트리거:** {trigger}")

    my_thoughts = [
        str(x).strip()
        for x in (enriched.get("my_thoughts") or [])
        if str(x).strip()
    ]
    if not my_thoughts and capture.raw_thought:
        my_thoughts = [line.strip("-• ").strip() for line in capture.raw_thought.splitlines() if line.strip()]

    thought_lines = ["## 💭 나의 생각"]
    for item in my_thoughts:
        thought_lines.append(f"- {item}")
    blocks.append("\n".join(thought_lines))

    if yt:
        source_title = yt.title or "YouTube 원본 영상"
        channel_suffix = f" (`{yt.channel}`)" if yt.channel else ""
        yt_lines = [
            "## 🎬 원본 & 핵심 요약",
            f"- **Source:** [{source_title}]({yt.url}){channel_suffix}",
        ]
        summary_items = [
            str(x).strip()
            for x in (enriched.get("video_summary") or [])
            if str(x).strip()
        ]
        if summary_items:
            for item in summary_items:
                yt_lines.append(f"- {item}")
        elif not yt.transcript_available:
            yt_lines.append("- *(자동 자막을 가져오지 못해 영상 본문 요약 대신 제목·내 메모 중심으로 정리했습니다.)*")
        blocks.append("\n".join(yt_lines))

    if capture.reference_urls:
        ref_lines = ["## 🔗 참고 링크"]
        for ref_url in capture.reference_urls:
            ref_lines.append(f"- {ref_url}")
        blocks.append("\n".join(ref_lines))

    ai_lines = ["## 🤖 AI의 확장 관점"]
    blind_spot = str(enriched.get("ai_blind_spot") or "").strip()
    cross_link = str(enriched.get("ai_cross_link") or "").strip()
    next_q = str(enriched.get("ai_next_question") or "").strip()
    if blind_spot:
        ai_lines.append(f"- **반론 / 빠진 전제:** {blind_spot}")
    if cross_link:
        ai_lines.append(f"- **다른 도메인 연결:** {cross_link}")
    if next_q:
        ai_lines.append(f"- **더 파볼 질문:** {next_q}")
    if len(ai_lines) > 1:
        blocks.append("\n".join(ai_lines))

    if capture.raw_thought:
        blocks.append("---\n\n### 원문 메모\n" + _quote_multiline(capture.raw_thought))

    return "\n\n".join(blocks).strip() + "\n"


def render_raw_passthrough_markdown(capture: ParsedCapture, yt: YoutubeContext | None) -> str:
    """Minimal clean formatting when user explicitly chooses '원문 그대로 저장'."""
    blocks: list[str] = []
    if yt:
        blocks.append(f"![thumbnail]({yt.thumbnail_url})")
    if capture.raw_thought:
        blocks.append("## 💭 나의 생각\n" + capture.raw_thought)
    if yt:
        label = yt.title or "YouTube 원본 영상"
        channel_suffix = f" (`{yt.channel}`)" if yt.channel else ""
        blocks.append(f"## 🎬 원본 링크\n- [{label}]({yt.url}){channel_suffix}")
    if capture.reference_urls:
        blocks.append("## 🔗 참고 링크\n" + "\n".join(f"- {u}" for u in capture.reference_urls))
    return "\n\n".join(blocks).strip() + "\n"


def compute_updated_labels(
    existing_labels: list[str],
    capture: ParsedCapture,
    suggested_labels: list[str],
) -> list[str]:
    """Compute clean Insight labels without label sprawl."""
    result: list[str] = []

    def add_unique(name: str) -> None:
        cleaned = (name or "").strip()
        if not cleaned:
            return
        lower_existing = {x.lower() for x in result}
        if cleaned.lower() not in lower_existing:
            result.append(cleaned)

    # Preserve non-meta existing labels first
    for lbl in existing_labels:
        if lbl.lower() in REMOVE_AFTER_ENRICH:
            continue
        add_unique(lbl)

    # Ensure Thoughts space routing (kept strictly separate from existing Tech "Insight" label)
    add_unique("thoughts")

    # Add YouTube source label when a YouTube URL is present
    if capture.youtube_id:
        add_unique("유튜브")

    # Add manual topic hints
    for topic in capture.manual_topics:
        add_unique(topic)

    # Add up to 2 curated AI-suggested labels
    added_ai = 0
    for sug in suggested_labels:
        if sug in CURATED_TOPIC_LABELS and added_ai < 2:
            before = len(result)
            add_unique(sug)
            if len(result) > before:
                added_ai += 1

    # Guarantee at least one visible non-routing topic label
    meta_and_routing = {"thoughts", "space:thoughts", "space:insight", "enriched", "raw", "auto-enrich"}
    visible_topics = [x for x in result if x.lower() not in meta_and_routing]
    if not visible_topics:
        add_unique("생각")

    add_unique("enriched")
    return result


class GitHubIssuesClient:
    def __init__(self, repo: str, token: str) -> None:
        self.repo = repo
        self.token = token
        self.base = f"https://api.github.com/repos/{repo}"

    def _request(self, method: str, path: str, body: dict[str, Any] | None = None) -> dict[str, Any]:
        url = f"{self.base}{path}"
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(
            url,
            data=data,
            method=method,
            headers={
                "Accept": "application/vnd.github+json",
                "Authorization": f"Bearer {self.token}",
                "X-GitHub-Api-Version": "2022-11-28",
                "Content-Type": "application/json",
                "User-Agent": "SSD-Enricher/1.0",
            },
        )
        with urllib.request.urlopen(req, timeout=20.0) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def get_issue(self, issue_number: int) -> dict[str, Any]:
        return self._request("GET", f"/issues/{issue_number}")

    def update_issue(self, issue_number: int, title: str, body: str, labels: list[str]) -> dict[str, Any]:
        return self._request(
            "PATCH",
            f"/issues/{issue_number}",
            {"title": title, "body": body, "labels": labels},
        )

    def post_comment(self, issue_number: int, body: str) -> dict[str, Any]:
        return self._request("POST", f"/issues/{issue_number}/comments", {"body": body})


def process_issue(
    issue: dict[str, Any],
    *,
    gemini_api_key: str,
    gemini_model: str = DEFAULT_GEMINI_MODEL,
    force: bool = False,
    yt_fetcher=gather_youtube_context,
    llm_caller=call_gemini_api,
) -> tuple[str, str, list[str]] | None:
    """Transform a raw issue dict into (new_title, new_body, new_labels), or None if skipped."""
    existing_labels = [
        str(l.get("name") or "") for l in (issue.get("labels") or []) if isinstance(l, dict)
    ]
    if "enriched" in {x.lower() for x in existing_labels} and not force:
        return None

    capture = parse_raw_issue(str(issue.get("title") or ""), str(issue.get("body") or ""))
    yt_ctx = yt_fetcher(capture.youtube_id) if capture.youtube_id else None

    if capture.skip_ai:
        final_title = capture.clean_title or (yt_ctx.title if yt_ctx and yt_ctx.title else "생각 메모")
        final_body = render_raw_passthrough_markdown(capture, yt_ctx)
        final_labels = compute_updated_labels(existing_labels, capture, [])
        return final_title, final_body, final_labels

    if not gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY secret is not configured.")

    prompt = build_gemini_prompt(capture, yt_ctx)
    enriched = llm_caller(prompt, gemini_api_key, gemini_model)

    suggested_title = str(enriched.get("title") or "").strip()
    final_title = suggested_title or capture.clean_title or (yt_ctx.title if yt_ctx and yt_ctx.title else "생각 메모")
    final_body = render_ssd_markdown(capture, enriched, yt_ctx)
    suggested_labels = [str(x).strip() for x in (enriched.get("suggested_labels") or []) if str(x).strip()]
    final_labels = compute_updated_labels(existing_labels, capture, suggested_labels)
    return final_title, final_body, final_labels


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Auto-enrich SSD GitHub Issues.")
    parser.add_argument("--dry-run", action="store_true", help="Print result to stdout without updating GitHub.")
    parser.add_argument("--title", default="", help="Local test title (with --dry-run).")
    parser.add_argument("--body", default="", help="Local test body (with --dry-run).")
    args = parser.parse_args(argv)

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gemini_model = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    force = os.environ.get("FORCE_ENRICH", "false").strip().lower() == "true"

    if args.dry_run and (args.title or args.body):
        sample_issue = {"title": args.title, "body": args.body, "labels": [{"name": "thoughts"}, {"name": "raw"}]}
        result = process_issue(sample_issue, gemini_api_key=gemini_key, gemini_model=gemini_model, force=True)
        if result is None:
            print("Skipped.")
            return 0
        new_title, new_body, new_labels = result
        print(f"TITLE: {new_title}")
        print(f"LABELS: {new_labels}")
        print("--- BODY ---")
        print(new_body)
        return 0

    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    issue_num_raw = os.environ.get("ISSUE_NUMBER", "").strip()

    if not repo or not token or not issue_num_raw:
        print("Missing GITHUB_REPOSITORY, GITHUB_TOKEN, or ISSUE_NUMBER.", file=sys.stderr)
        return 1

    issue_number = int(issue_num_raw)
    gh = GitHubIssuesClient(repo, token)
    issue = gh.get_issue(issue_number)

    if issue.get("pull_request"):
        print(f"#{issue_number} is a pull request; skipping.")
        return 0

    try:
        result = process_issue(
            issue,
            gemini_api_key=gemini_key,
            gemini_model=gemini_model,
            force=force,
        )
    except Exception as exc:
        err_msg = (
            f"자동 정리 중 오류가 발생해 **원문 메모는 그대로 보존**했습니다.\n\n"
            f"- 오류 내용: `{exc}`\n"
            f"- 해결 후 Actions 탭의 `Auto-Enrich SSD Insight`에서 이슈 번호 `{issue_number}`로 수동 재실행할 수 있습니다."
        )
        print(f"Enrichment failed for #{issue_number}: {exc}", file=sys.stderr)
        if not args.dry_run:
            try:
                gh.post_comment(issue_number, err_msg)
            except Exception as comment_exc:
                print(f"Also failed to post error comment: {comment_exc}", file=sys.stderr)
        return 1

    if result is None:
        print(f"Issue #{issue_number} already enriched; skipping.")
        return 0

    new_title, new_body, new_labels = result
    if args.dry_run:
        print(f"TITLE: {new_title}")
        print(f"LABELS: {new_labels}")
        print("--- BODY ---")
        print(new_body)
        return 0

    gh.update_issue(issue_number, new_title, new_body, new_labels)
    print(f"Successfully enriched issue #{issue_number} -> labels={new_labels}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
