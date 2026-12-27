import sys
import unittest
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

import enrich_issue as ei  # noqa: E402


class TestYoutubeExtraction(unittest.TestCase):
    def test_supports_standard_short_mobile_and_shorts_urls(self):
        cases = [
            ("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"),
            ("https://m.youtube.com/watch?feature=share&v=dQw4w9WgXcQ&t=42", "dQw4w9WgXcQ"),
            ("https://youtu.be/dQw4w9WgXcQ?si=abcdef", "dQw4w9WgXcQ"),
            ("https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"),
            ("https://www.youtube.com/live/dQw4w9WgXcQ?feature=shared", "dQw4w9WgXcQ"),
            ("https://example.com/no-video", None),
        ]
        for url, expected in cases:
            with self.subTest(url=url):
                self.assertEqual(ei.extract_youtube_id(url), expected)


class TestIssueParsing(unittest.TestCase):
    def test_parses_github_issue_form(self):
        body = """### 유튜브 URL 또는 참고 링크 (선택)

https://youtu.be/AbCdEfGhIjK?si=xyz

### 나의 생각 (날것 그대로)

풀백 인버티드 쓸 때 하프스페이스 뒷공간이 비는데, 우리 조기축구에서도 똑같이 역습 맞는다.

### 주제 키워드 (선택)

축구, 전술

### 정리 방식

자동 정리 (유튜브 요약 + AI 확장 관점 추가)
"""
        parsed = ei.parse_raw_issue("[메모] 축구 인버티드 고민", body)
        self.assertEqual(parsed.clean_title, "축구 인버티드 고민")
        self.assertEqual(parsed.youtube_id, "AbCdEfGhIjK")
        self.assertIn("하프스페이스", parsed.raw_thought)
        self.assertEqual(parsed.manual_topics, ["축구", "전술"])
        self.assertFalse(parsed.skip_ai)

    def test_parses_no_response_and_skip_mode(self):
        body = """### 유튜브 URL 또는 참고 링크 (선택)

_No response_

### 나의 생각 (날것 그대로)

경기 후반 체력이 떨어지면 패스 선택지가 급격히 줄어든다.

### 주제 키워드 (선택)

_No response_

### 정리 방식

원문 그대로 저장 (자동 정리 건너뛰기)
"""
        parsed = ei.parse_raw_issue("[생각] 후반 체력과 시야", body)
        self.assertIsNone(parsed.youtube_id)
        self.assertEqual(parsed.manual_topics, [])
        self.assertTrue(parsed.skip_ai)

    def test_parses_freeform_mobile_dump(self):
        body = "https://www.youtube.com/watch?v=1234567890A\n\n이 영상 보면서 팀 내 암묵지가 문서화 안 되는 이유를 떠올렸다."
        parsed = ei.parse_raw_issue("[유튜브] ", body)
        self.assertEqual(parsed.clean_title, "")
        self.assertEqual(parsed.youtube_id, "1234567890A")
        self.assertEqual(parsed.raw_thought, "이 영상 보면서 팀 내 암묵지가 문서화 안 되는 이유를 떠올렸다.")


class TestLabelsAndRendering(unittest.TestCase):
    def test_label_merging_removes_raw_and_adds_insight_and_youtube(self):
        capture = ei.ParsedCapture(
            raw_title="[메모] ",
            clean_title="",
            raw_thought="테스트",
            youtube_id="1234567890A",
            youtube_url="https://www.youtube.com/watch?v=1234567890A",
            manual_topics=["축구"],
        )
        labels = ei.compute_updated_labels(
            existing_labels=["raw", "thoughts"],
            capture=capture,
            suggested_labels=["축구", "심리", "알수없는라벨", "경제"],
        )
        self.assertIn("thoughts", labels)
        self.assertIn("유튜브", labels)
        self.assertIn("축구", labels)
        self.assertIn("심리", labels)
        self.assertIn("enriched", labels)
        self.assertNotIn("raw", labels)
        self.assertNotIn("insight", labels)
        self.assertNotIn("알수없는라벨", labels)

    def test_rendered_markdown_orders_my_thoughts_first_and_avoids_raw_html(self):
        capture = ei.ParsedCapture(
            raw_title="[메모] 축구 빌드업",
            clean_title="축구 빌드업",
            raw_thought="원문 메모입니다.",
            youtube_id="1234567890A",
            youtube_url="https://www.youtube.com/watch?v=1234567890A",
        )
        yt = ei.YoutubeContext(
            video_id="1234567890A",
            url="https://www.youtube.com/watch?v=1234567890A",
            thumbnail_url="https://i.ytimg.com/vi/1234567890A/hqdefault.jpg",
            title="현대 축구 빌드업 원리",
            channel="전술채널",
            transcript="...",
            transcript_lang="ko",
            transcript_available=True,
        )
        enriched = {
            "title": "인버티드 풀백과 하프스페이스 리스크",
            "one_line_trigger": "조기축구에서도 똑같이 반복되는 뒷공간 실점 패턴",
            "my_thoughts": ["인버티드 움직임이 늘면 전환 시 측면 뒷공간이 빈다."],
            "video_summary": ["중원 수적 우위를 만들기 위해 풀백이 안으로 좁힌다."],
            "ai_blind_spot": "아마추어 경기에서는 전술보다 압박 회피 첫 터치 정확도가 더 큰 변수일 수 있다.",
            "ai_cross_link": "인프라에서 단일 지점 최적화가 장애 전파 경로를 만드는 구조와 닮았다.",
            "ai_next_question": "우리 팀 수비형 미드필더 커버 반경을 고려하면 어떤 대안이 현실적일까?",
            "suggested_labels": ["축구"],
        }
        md = ei.render_ssd_markdown(capture, enriched, yt)

        self.assertTrue(md.startswith("![thumbnail](https://i.ytimg.com/vi/1234567890A/hqdefault.jpg)"))
        self.assertLess(md.index("## 💭 나의 생각"), md.index("## 🎬 원본 & 핵심 요약"))
        self.assertLess(md.index("## 🎬 원본 & 핵심 요약"), md.index("## 🤖 AI의 확장 관점"))
        self.assertNotIn("<details>", md)
        self.assertNotIn("<summary>", md)


class TestEndToEndProcessIssue(unittest.TestCase):
    def test_end_to_end_with_mocked_youtube_and_gemini(self):
        issue = {
            "title": "[메모] ",
            "body": "https://youtu.be/AbCdEfGhIjK\n유튜브 보다가 인프라 장애 대응이랑 비슷하다고 느꼈다.",
            "labels": [{"name": "thoughts"}, {"name": "raw"}],
        }

        def fake_yt(video_id: str) -> ei.YoutubeContext:
            return ei.YoutubeContext(
                video_id=video_id,
                url=ei.canonical_youtube_url(video_id),
                thumbnail_url=f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
                title="테스트 영상",
                channel="테스트 채널",
                transcript="",
                transcript_available=False,
            )

        def fake_llm(prompt: str, api_key: str, model: str) -> dict:
            self.assertIn("자막 미제공/차단", prompt)
            return {
                "title": "장애 대응과 경기 흐름 전환의 공통점",
                "one_line_trigger": "순간 판단의 기준이 미리 정해져 있어야 흔들리지 않는다.",
                "my_thoughts": ["사전 룰이 없으면 위기 상황에서 모두 공만 보게 된다."],
                "video_summary": [],
                "ai_blind_spot": "규칙이 과도하면 오히려 창의적 대응이 막힐 수 있다.",
                "ai_cross_link": "온콜 런북의 1차 판단 트리와 유사하다.",
                "ai_next_question": "최소한의 규칙 3개만 남긴다면 무엇일까?",
                "suggested_labels": ["축구", "인프라"],
            }

        res = ei.process_issue(
            issue,
            gemini_api_key="dummy-key",
            yt_fetcher=fake_yt,
            llm_caller=fake_llm,
        )
        self.assertIsNotNone(res)
        title, body, labels = res
        self.assertEqual(title, "장애 대응과 경기 흐름 전환의 공통점")
        self.assertIn("자동 자막을 가져오지 못해", body)
        self.assertIn("thoughts", labels)
        self.assertIn("유튜브", labels)
        self.assertIn("축구", labels)
        self.assertIn("enriched", labels)
        self.assertNotIn("raw", labels)

    def test_skips_already_enriched_when_not_forced(self):
        issue = {
            "title": "이미 완료된 글",
            "body": "본문",
            "labels": [{"name": "thoughts"}, {"name": "enriched"}],
        }
        self.assertIsNone(ei.process_issue(issue, gemini_api_key="dummy-key", force=False))

    def test_skip_ai_mode_works_without_api_key(self):
        issue = {
            "title": "[생각] 그냥 남기는 짧은 생각",
            "body": "### 나의 생각 (날것 그대로)\n\n그냥 원문만 저장.\n\n### 정리 방식\n\n원문 그대로 저장 (자동 정리 건너뛰기)",
            "labels": [{"name": "thoughts"}, {"name": "raw"}],
        }
        res = ei.process_issue(issue, gemini_api_key="", force=False)
        self.assertIsNotNone(res)
        title, body, labels = res
        self.assertEqual(title, "그냥 남기는 짧은 생각")
        self.assertIn("그냥 원문만 저장.", body)
        self.assertIn("생각", labels)
        self.assertIn("enriched", labels)


if __name__ == "__main__":
    unittest.main()
