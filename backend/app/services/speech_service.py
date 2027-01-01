from groq import Groq
from app.core.config import settings

client = Groq(api_key=settings.groq_api_key)


async def transcribe_audio(
    file_path: str,
    language: str = "ta",
    prompt: str | None = None,
) -> dict:
    """
    Transcribe an audio file using Groq Whisper Large v3.

    Args:
        file_path: Path to a local audio file (mp3, m4a, wav, ogg, webm)
        language: ISO-639-1 code (ta=Tamil, hi=Hindi, bn=Bengali, te=Telugu, etc.)
                  Pass "auto" to let Whisper detect the language.
        prompt: Text that guides spelling and vocabulary of the audio.

    Returns:
        dict with keys: text, language, duration_seconds
    """
    with open(file_path, "rb") as f:
        kwargs = {
            "model": "whisper-large-v3",
            "file": f,
            "response_format": "verbose_json",
        }
        if language != "auto":
            kwargs["language"] = language
        if prompt:
            kwargs["prompt"] = prompt

        transcription = client.audio.transcriptions.create(**kwargs)

    return {
        "text": transcription.text.strip(),
        "language": getattr(transcription, "language", language),
        "duration_seconds": getattr(transcription, "duration", None),
    }