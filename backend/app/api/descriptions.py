import os
import tempfile

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.description_service import generate_description_options
from app.services.speech_service import transcribe_audio

router = APIRouter(prefix="/api/voice", tags=["voice"])

MAX_AUDIO_BYTES = 20 * 1024 * 1024  # 20 MB

# Whisper hears short craft words wrongly (for example "bat" becomes "sad").
# This text guides the spelling of common product words in the transcript.
PRODUCT_PROMPT = (
    "An Indian artisan talks about a handmade product they made. "
    "Common products: bat, pot, saree, basket, bag, doll, toy, lamp, diya, "
    "idol, statue, bangle, earrings, necklace, mat, stool, wooden toy, "
    "clay pot, brass lamp, handloom cloth, embroidery."
)


@router.post("/to-description")
async def to_description(
    file: UploadFile = File(...),
    language: str = Form("auto"),
    craft_type: str = Form("other"),
):
    """Turn one audio recording into three listing description options."""
    suffix = os.path.splitext(file.filename or "")[1] or ".wav"
    tmp_path = ""

    try:
        audio_bytes = await file.read()
        if not audio_bytes:
            raise HTTPException(400, "The audio file is empty.")
        if len(audio_bytes) > MAX_AUDIO_BYTES:
            raise HTTPException(413, "The audio file is too large. Keep it under 20 MB.")

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        transcript = await transcribe_audio(
            tmp_path, language=language, prompt=PRODUCT_PROMPT
        )
        if not transcript["text"]:
            raise HTTPException(422, "We could not hear any words. Please record again.")

        supported = {"hi", "ta", "te", "bn", "ml", "en"}
        out_lang = language if language in supported else transcript["language"]
        options = await generate_description_options(
            transcript=transcript["text"],
            detected_language=transcript["language"],
            craft_type=craft_type,
            output_language=out_lang,
        )
    except HTTPException:
        raise
    except Exception as e:
        print("🚨 VOICE ERROR:", str(e))
        raise HTTPException(500, f"Could not create the description: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    return {
        "transcript": transcript["text"],
        "detected_language": transcript["language"],
        # First option is also returned on its own, for older clients.
        "title": options[0]["title"],
        "title_local": options[0]["title_local"],
        "description_en": options[0]["en"],
        "description_hi": options[0]["hi"],
        "description_text": options[0].get("text", options[0]["en"]),
        "tags": options[0]["tags"],
        "options": options,
    }
