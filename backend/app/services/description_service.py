import json
import re

from groq import Groq

from app.core.config import settings

client = Groq(api_key=settings.groq_api_key)

SYSTEM_PROMPT = """You are an assistant that helps Indian artisans write product listings for e-commerce.

You will receive:
- A raw transcript of the artisan speaking about their product in an Indian language
- The detected language of the transcript
- The output language the artisan wants (a language code such as hi, ta, te, bn, ml, en)
- The craft type

Return a JSON object with one key, "options". It must hold exactly three objects.
Each object has these keys:
- "style": a short English label such as "simple", "story" or "short"
- "text": a professional product description in the requested output language, 60-100 words. Write ONLY in that language's script. Do not mix other languages.
- "en": the same description in English
- "hi": the same description in Hindi (Devanagari)
- "tags": a list of 5-8 short SEO keyword tags in English

Make the three options clearly different:
1. "simple": plain words, short sentences.
2. "story": warm, about the maker and the craft tradition.
3. "short": factual and brief, for quick reading.

CRITICAL: You must output ONLY valid, complete JSON. Do not cut off sentences. Close all quotes.
"""


def clean_json_response(raw_text: str) -> dict:
    """Extracts and fixes JSON if the AI outputs markdown or breaks formatting."""
    raw_text = re.sub(r"```json\s*", "", raw_text)
    raw_text = re.sub(r"```\s*", "", raw_text)

    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        pass

    try:
        start_index = raw_text.find("{")
        if start_index != -1:
            raw_text = raw_text[start_index:]

        if not raw_text.endswith("}"):
            if raw_text.count('"') % 2 != 0:
                raw_text += '"'
            raw_text += "}"

        return json.loads(raw_text)
    except Exception:
        print("🚨 JSON PARSE ERROR. Raw output was:", raw_text)
        raise ValueError("The AI generated an invalid response. Please try again.")


CRAFT_NAMES = {
    "handloom_saree": "handloom saree",
    "embroidery": "embroidery",
    "jewellery": "handmade jewellery",
    "pottery": "pottery",
    "other": "handmade product",
}


def _ask_model(user_message: str, model: str) -> str:
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        temperature=0.4,
        max_tokens=2500,
        response_format={"type": "json_object"},
        timeout=45,
    )
    return response.choices[0].message.content


LANGUAGE_NAMES = {
    "hi": "Hindi (Devanagari script)",
    "ta": "Tamil (Tamil script)",
    "te": "Telugu (Telugu script)",
    "bn": "Bengali (Bengali script)",
    "ml": "Malayalam (Malayalam script)",
    "en": "English",
}


def _fallback_option(transcript: str) -> dict:
    return {
        "style": "simple",
        "text": transcript,
        "en": transcript,
        "hi": transcript,
        "tags": ["handmade", "artisan"],
    }


async def generate_description_options(
    transcript: str,
    detected_language: str,
    craft_type: str = "other",
    count: int = 3,
    output_language: str = "en",
) -> list[dict]:
    """Return up to `count` different listing descriptions for the artisan to pick from."""
    out_lang = output_language if output_language in LANGUAGE_NAMES else "en"
    user_message = (
        f"Transcript (language: {detected_language}):\n{transcript}\n\n"
        f"Craft type: {CRAFT_NAMES.get(craft_type, craft_type)}\n"
        f"Output language: {LANGUAGE_NAMES[out_lang]} ({out_lang}). "
        f"Put the {LANGUAGE_NAMES[out_lang]} description in \"text\".\n"
        f"Write {count} options."
    )

    try:
        raw_content = _ask_model(user_message, "openai/gpt-oss-120b")
    except Exception as e:
        print("Fallback to llama-3.1-8b-instant due to:", e)
        try:
            raw_content = _ask_model(user_message, "llama-3.1-8b-instant")
        except Exception as e2:
            print("🚨 All description models failed:", e2)
            return [_fallback_option(transcript)]

    try:
        parsed = clean_json_response(raw_content)
    except ValueError:
        return [_fallback_option(transcript)]

    raw_options = parsed.get("options")
    if not isinstance(raw_options, list) or not raw_options:
        # Old single-object answer: wrap it into one option.
        raw_options = [parsed] if "en" in parsed else [_fallback_option(transcript)]

    options: list[dict] = []
    for index, item in enumerate(raw_options[:count]):
        if not isinstance(item, dict) or not (item.get("en") or item.get("text")):
            continue
        en_text = item.get("en") or item.get("text") or ""
        hi_text = item.get("hi") or item.get("text") or en_text
        text_value = item.get("text") or (hi_text if out_lang == "hi" else en_text)
        options.append(
            {
                "style": item.get("style") or f"option {index + 1}",
                "lang": out_lang,
                "text": text_value,
                "en": en_text,
                "hi": hi_text,
                "tags": item.get("tags") if isinstance(item.get("tags"), list) else [],
            }
        )

    if not options:
        options = [_fallback_option(transcript)]

    return options


async def generate_descriptions(
    transcript: str,
    detected_language: str,
    craft_type: str = "other",
) -> dict:
    """Backward-compatible single description (first option)."""
    options = await generate_description_options(transcript, detected_language, craft_type)
    first = options[0]
    return {"en": first["en"], "hi": first["hi"], "tags": first["tags"]}
