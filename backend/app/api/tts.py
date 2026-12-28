"""Text-to-speech: Sarvam (human-like) if key present, else Google Translate TTS."""
import base64

import httpx
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import Response

from app.core.config import settings

router = APIRouter()

LANG_MAP = {
    "hi": "hi-IN", "ta": "ta-IN", "te": "te-IN", "bn": "bn-IN",
    "ml": "ml-IN", "en": "en-IN",
}
GOOGLE_LANG = {"hi": "hi", "ta": "ta", "te": "te", "bn": "bn", "ml": "ml", "en": "en"}


async def _sarvam(text: str, lang: str) -> bytes | None:
    key = (settings.sarvam_api_key or "").strip()
    if not key:
        return None
    lc = LANG_MAP.get(lang, "en-IN")
    t = text.strip()[:2400]
    if not t:
        return None
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            "https://api.sarvam.ai/text-to-speech",
            headers={"api-subscription-key": key, "Content-Type": "application/json"},
            json={
                "text": t,
                "target_language_code": lc,
                "speaker": "ishita",
                "model": "bulbul:v3",
                "speech_sample_rate": 22050,
                "enable_preprocessing": True,
            },
        )
        if r.status_code != 200:
            return None
        data = r.json()
        audio = bytearray()
        for a in data.get("audios", []):
            audio.extend(base64.b64decode(a))
        return bytes(audio) if audio else None


async def _google(text: str, lang: str) -> bytes | None:
    tl = GOOGLE_LANG.get(lang, "en")
    t = text.strip()[:180]
    if not t:
        return None
    async with httpx.AsyncClient(timeout=20) as client:
        r = await client.get(
            "https://translate.google.com/translate_tts",
            params={"ie": "UTF-8", "tl": tl, "client": "tw-ob", "q": t},
            headers={"User-Agent": "Mozilla/5.0"},
        )
        if r.status_code != 200:
            return None
        return r.content if r.content else None


@router.get("/api/tts")
async def tts(text: str = Query(...), lang: str = Query("en")):
    if not text.strip():
        raise HTTPException(status_code=400, detail="empty text")
    data = await _sarvam(text, lang)
    media = "audio/wav"
    if data is None:
        data = await _google(text, lang)
        media = "audio/mpeg"
    if data is None:
        raise HTTPException(status_code=502, detail="tts upstream error")
    return Response(content=data, media_type=media)