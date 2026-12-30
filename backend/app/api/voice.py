import os
import tempfile
import unicodedata

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel
from groq import Groq

from app.core.config import settings
from app.services.speech_service import transcribe_audio

router = APIRouter(prefix="/api/vision", tags=["vision"])
client = Groq(api_key=settings.groq_api_key)

# Language name and script for each code. Used to keep the camera tip in one language.
LANG_INFO = {
    "hi": ("Hindi", "DEVANAGARI"),
    "ta": ("Tamil", "TAMIL"),
    "te": ("Telugu", "TELUGU"),
    "bn": ("Bengali", "BENGALI"),
    "ml": ("Malayalam", "MALAYALAM"),
    "en": ("English", "LATIN"),
}
READY_TIPS = {
    "en": "Perfect, take the photo now.",
    "hi": "बहुत अच्छा, अब फोटो लें।",
    "ta": "சரி, இப்போது புகைப்படம் எடுங்கள்.",
    "te": "చాలా బాగుంది, ఇప్పుడు ఫోటో తీయండి.",
    "bn": "দারুণ, এখন ছবি তুলুন।",
    "ml": "കൊള്ളാം, ഇപ്പോൾ ഫോട്ടോ എടുക്കുക.",
}


def in_script(text: str, lang: str) -> bool:
    """True when most letters of the tip are in the requested script."""
    info = LANG_INFO.get(lang)
    if not info or lang == "en":
        return True
    script = info[1]
    letters = [ch for ch in text if ch.isalpha()]
    if len(letters) < 4:
        return False
    good = sum(1 for ch in letters if unicodedata.name(ch, "").startswith(script))
    return good / len(letters) >= 0.8


class VisionCheck(BaseModel):
    image_base64: str
    language: str = "en"


@router.post("/check-camera")
async def check_camera(req: VisionCheck):
    """Look at a camera frame and tell the artisan how to improve the photo."""
    try:
        # Strip a data URL prefix if the phone sent one.
        image_data = req.image_base64.split(",")[-1]
        lang = req.language if req.language in LANG_INFO else "en"
        name, _script = LANG_INFO[lang]
        ready = READY_TIPS[lang]
        if lang == "en":
            rule = "Reply only in English."
        else:
            rule = (
                f"Reply ONLY in {name}, in {name} script. "
                "Do not use English words or Latin letters."
            )

        response = client.chat.completions.create(
            model=settings.vision_model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "You are a helpful photo assistant for an Indian artisan. "
                                "Look at this camera frame. Tell them exactly how to fix "
                                f"the camera to take a good product photo. {rule} "
                                f"If the photo is already good, say exactly: '{ready}' "
                                "Keep it under 15 words. Be friendly."
                            ),
                        },
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{image_data}"},
                        },
                    ],
                }
            ],
            temperature=0.5,
            max_tokens=60,
        )

        advice = (response.choices[0].message.content or "").replace("**", "").strip()
        if not in_script(advice, lang):
            advice = ready
        return {"advice": advice}

    except Exception as e:
        print("🚨 VISION AI ERROR:", str(e))
        raise HTTPException(500, detail="AI could not process the image.")


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...), language: str = Form("auto")):
    """Turn a short voice message from the Genie chat into text."""
    supported = {"hi", "ta", "te", "bn", "ml", "en"}
    lang = language if language in supported else "auto"
    audio = await file.read()
    if not audio:
        raise HTTPException(400, detail="No audio")
    tmp_path = None
    try:
        name = (file.filename or "").lower()
        suffix = ".wav"
        for ext in (".m4a", ".mp4", ".ogg", ".mp3", ".webm", ".wav"):
            if name.endswith(ext):
                suffix = ext
                break
        else:
            suffix = ".webm"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(audio)
            tmp_path = tmp.name
        result = await transcribe_audio(tmp_path, language=lang)
    except Exception as e:
        print("TRANSCRIBE ERROR:", type(e).__name__, str(e)[:120])
        raise HTTPException(500, detail="Could not hear the voice message.")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
    return {"text": result["text"], "language": result.get("language", lang)}
