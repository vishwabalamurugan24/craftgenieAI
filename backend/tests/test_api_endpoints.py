import asyncio
import base64
import os
import unicodedata
from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api import guide, images, voice
from app.api import tts as tts_api
from app.services import image_service

LANG_SCRIPTS = {
    "hi": "DEVANAGARI",
    "ta": "TAMIL",
    "te": "TELUGU",
    "bn": "BENGALI",
    "ml": "MALAYALAM",
    "en": "LATIN",
}

# One valid answer per language for the fake model.
GOOD_ANSWERS = {
    "hi": "यह सुंदर उत्पाद हाथ से बनाया गया है और इसे बहुत सावधानी से तैयार किया गया है।",
    "ta": "இந்த அழகான பொருள் கையால் செய்யப்பட்டது மற்றும் மிகவும் கவனமாக தயாரிக்கப்பட்டது.",
    "te": "ఈ అందమైన వస్తువు చేతితో తయారు చేయబడింది మరియు చాలా జాగ్రత్తగా తయారు చేయబడింది.",
    "bn": "এই সুন্দর পণ্যটি হাতে তৈরি এবং এটি খুব যত্ন সহকারে তৈরি করা হয়েছে।",
    "ml": "ഈ മനോഹരമായ ഉൽപ്പന്നം കൈകൊണ്ട് നിർമ്മിച്ചതാണ്, ഇത് വളരെ ശ്രദ്ധയോടെ തയ്യാറാക്കിയതാണ്.",
    "en": "This beautiful product is handmade and it was prepared with great care and love.",
}


class FakeResponse:
    def __init__(self, content):
        self.choices = [SimpleNamespace(message=SimpleNamespace(content=content))]


def fake_async(result=None, error=None, calls=None):
    """Build an async fake. Record (args, kwargs) when calls is a list."""
    async def fn(*args, **kwargs):
        if calls is not None:
            calls.append((args, kwargs))
        if error is not None:
            raise error
        return result
    return fn


def assert_in_script(text, script):
    letters = [ch for ch in text if ch.isalpha()]
    assert letters, f"No letters in reply: {text!r}"
    bad = [ch for ch in letters if not unicodedata.name(ch, "").startswith(script)]
    assert not bad, f"Letters outside {script}: {bad} in {text!r}"


def post_transcribe(client, *, filename="genie.m4a", language="hi", audio=b"fake-audio"):
    return client.post(
        "/api/vision/transcribe",
        files={"file": (filename, audio, "audio/m4a")},
        data={"language": language},
    )


@pytest.fixture
def client():
    app = FastAPI()
    app.include_router(images.router)
    app.include_router(guide.router)
    app.include_router(voice.router)
    app.include_router(tts_api.router)
    return TestClient(app)


# --- /api/images/clean ---


def test_clean_image_returns_cleaned_base64(client, monkeypatch):
    calls = []
    monkeypatch.setattr(images, "clean_image_base64", fake_async("Y2xlYW5lZA==", calls=calls))
    resp = client.post("/api/images/clean", json={"image_base64": "b3JpZw=="})
    assert resp.status_code == 200
    assert resp.json() == {"cleaned_image": "Y2xlYW5lZA=="}
    assert calls == [(("b3JpZw==",), {"mode": "studio"})]


def test_clean_image_passes_background_mode(client, monkeypatch):
    calls = []
    monkeypatch.setattr(images, "clean_image_base64", fake_async("Y2xlYW5lZA==", calls=calls))
    resp = client.post("/api/images/clean", json={"image_base64": "b3JpZw==", "background": "ai"})
    assert resp.status_code == 200
    assert calls == [(("b3JpZw==",), {"mode": "ai"})]


def test_clean_image_legacy_transparent_flag(client, monkeypatch):
    calls = []
    monkeypatch.setattr(images, "clean_image_base64", fake_async("Y2xlYW5lZA==", calls=calls))
    resp = client.post("/api/images/clean", json={"image_base64": "b3JpZw==", "transparent": True})
    assert resp.status_code == 200
    assert calls == [(("b3JpZw==",), {"mode": "transparent"})]


def test_clean_image_reports_failure(client, monkeypatch):
    monkeypatch.setattr(images, "clean_image_base64", fake_async(error=RuntimeError("model failed")))
    resp = client.post("/api/images/clean", json={"image_base64": "b3JpZw=="})
    assert resp.status_code == 500
    assert "Image processing failed" in resp.json()["detail"]


def test_clean_image_service_strips_data_url_prefix(monkeypatch):
    monkeypatch.setattr(image_service, "_remove_background", lambda data: b"clean" + data)
    raw = base64.b64encode(b"orig").decode()
    out = asyncio.run(image_service.clean_image_base64(f"data:image/png;base64,{raw}", mode="transparent"))
    assert base64.b64decode(out) == b"cleanorig"


def test_clean_image_service_adds_studio_background(monkeypatch):
    from io import BytesIO
    from PIL import Image

    cutout = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    cutout.putpixel((5, 5), (200, 30, 30, 255))
    buf = BytesIO()
    cutout.save(buf, format="PNG")
    png = buf.getvalue()
    monkeypatch.setattr(image_service, "_remove_background", lambda data: png)
    raw = base64.b64encode(b"orig").decode()
    out = asyncio.run(image_service.clean_image_base64(raw))
    result = Image.open(BytesIO(base64.b64decode(out)))
    assert result.mode == "RGB"
    assert result.getpixel((0, 0)) == image_service.STUDIO_BACKGROUND
    assert result.getpixel((5, 5)) == (200, 30, 30)


def test_clean_image_service_uses_ai_background(monkeypatch):
    monkeypatch.setattr(image_service, "_remove_background", lambda data: b"cutout")

    async def fake_ai(cutout):
        assert cutout == b"cutout"
        return b"aipng"

    monkeypatch.setattr(image_service, "make_ai_background", fake_ai)
    out = asyncio.run(image_service.clean_image_base64("b3JpZw==", mode="ai"))
    assert base64.b64decode(out) == b"aipng"


# --- /api/guide/ask ---


def test_guide_wake_only_returns_greeting(client):
    resp = client.post(
        "/api/guide/ask",
        json={"question": "Hi Genie", "language": "hi", "user_name": "Asha", "role": "seller"},
    )
    assert resp.status_code == 200
    answer = resp.json()["answer"]
    assert "Asha" in answer
    assert guide.WAKE_QUESTIONS["hi"] in answer
    assert guide.ROLE_WORDS["hi"]["seller"] in answer
    assert any(answer.startswith(g) for g in guide.TIME_WORDS["hi"])


def test_guide_answers_in_selected_language(client, monkeypatch):
    captured = []

    def fake_model(messages, attempt):
        captured.append(messages)
        return FakeResponse(GOOD_ANSWERS["ta"])

    monkeypatch.setattr(guide, "call_model", fake_model)
    resp = client.post(
        "/api/guide/ask",
        json={"question": "Hi Genie, how do I price my craft?", "language": "ta", "page": "/price"},
    )
    assert resp.status_code == 200
    assert resp.json()["answer"] == GOOD_ANSWERS["ta"]
    user_content = captured[-1][-1]["content"]
    assert "Language: ta" in user_content
    assert "how do I price my craft?" in user_content
    assert "Hi Genie" not in user_content


@pytest.mark.parametrize(
    "outcome",
    ["Hi Genie", RuntimeError("groq down")],
    ids=["bad-answer", "model-error"],
)
def test_guide_falls_back_in_language(client, monkeypatch, outcome):
    calls = 0

    def fake_model(messages, attempt):
        nonlocal calls
        calls += 1
        if isinstance(outcome, Exception):
            raise outcome
        return FakeResponse(outcome)

    monkeypatch.setattr(guide, "call_model", fake_model)
    resp = client.post("/api/guide/ask", json={"question": "How to sell?", "language": "ml"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["fallback"] is True
    assert body["answer"] == guide.safe_reply("ml", None)
    assert calls == guide.MAX_ATTEMPTS


# --- /api/vision/transcribe ---


@pytest.mark.parametrize(
    "filename,language,suffix,expected_lang",
    [
        ("genie.m4a", "hi", ".m4a", "hi"),
        ("voice.bin", "xx", ".webm", "auto"),
    ],
)
def test_transcribe_handles_upload(
    client, monkeypatch, filename, language, suffix, expected_lang
):
    calls = []
    monkeypatch.setattr(
        voice,
        "transcribe_audio",
        fake_async({"text": "नमस्ते", "language": "hi"}, calls=calls),
    )
    resp = post_transcribe(client, filename=filename, language=language)
    assert resp.status_code == 200
    assert resp.json() == {"text": "नमस्ते", "language": "hi"}
    (path,), kwargs = calls[0]
    assert os.path.splitext(path)[1] == suffix
    assert kwargs["language"] == expected_lang
    assert not os.path.exists(path)


def test_transcribe_rejects_empty_audio(client):
    resp = post_transcribe(client, audio=b"")
    assert resp.status_code == 400
    assert resp.json()["detail"] == "No audio"


def test_transcribe_reports_failure(client, monkeypatch):
    monkeypatch.setattr(voice, "transcribe_audio", fake_async(error=RuntimeError("whisper down")))
    resp = post_transcribe(client)
    assert resp.status_code == 500
    assert resp.json()["detail"] == "Could not hear the voice message."


# --- /api/tts ---


@pytest.mark.parametrize(
    "sarvam,google,status,media",
    [
        (b"wav-bytes", b"mp3-bytes", 200, "audio/wav"),
        (None, b"mp3-bytes", 200, "audio/mpeg"),
        (None, None, 502, None),
    ],
    ids=["sarvam", "google-fallback", "both-fail"],
)
def test_tts_picks_engine(client, monkeypatch, sarvam, google, status, media):
    monkeypatch.setattr(tts_api, "_sarvam", fake_async(sarvam))
    monkeypatch.setattr(tts_api, "_google", fake_async(google))
    resp = client.get("/api/tts", params={"text": "Hello", "lang": "en"})
    assert resp.status_code == status
    if status == 200:
        assert resp.content == (sarvam or google)
        assert resp.headers["content-type"].startswith(media)
    else:
        assert resp.json()["detail"] == "tts upstream error"


def test_tts_rejects_empty_text(client):
    resp = client.get("/api/tts", params={"text": "   ", "lang": "en"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "empty text"


# --- Language-script smoke test for every language reply ---


@pytest.mark.parametrize("lang,script", LANG_SCRIPTS.items())
def test_language_replies_stay_in_own_script(client, monkeypatch, lang, script):
    reply = guide.build_wake_reply(lang, "Asha", "buyer")
    assert "Asha" in reply
    assert guide.ROLE_WORDS[lang]["buyer"] in reply
    assert guide.WAKE_QUESTIONS[lang] in reply
    assert_in_script(reply.replace("Asha", ""), script)
    assert_in_script(guide.build_wake_reply(lang, None, "seller"), script)
    assert_in_script(guide.safe_reply(lang, None), script)

    tip = voice.READY_TIPS[lang]
    assert voice.in_script(tip, lang)
    assert_in_script(tip, script)

    monkeypatch.setattr(guide, "call_model", lambda messages, attempt: FakeResponse(GOOD_ANSWERS[lang]))
    resp = client.post("/api/guide/ask", json={"question": "Tell me about this craft", "language": lang})
    assert resp.status_code == 200
    answer = resp.json()["answer"]
    assert answer == GOOD_ANSWERS[lang]
    assert_in_script(answer, script)
