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
- "title": a short product name in English, 2 to 5 words, Title Case, for example "Terracotta Water Pot". Do not write a sentence. Do not start with "This", "A" or "The".
- "title_local": the same product name in the requested output language and script (same as "title" when the output language is English)
- "text": a professional product description in the requested output language, 60-100 words. Write ONLY in that language's script. Do not mix other languages.
- "en": the same description in English
- "hi": the same description in Hindi (Devanagari)
- "tags": a list of 5-8 short SEO keyword tags in English

Keep the product type and product words from the transcript. If the transcript says "bat", do not write "sad" or another object. Do not invent artisan names, places, measurements, or details that the transcript does not mention.

Make the three options clearly different:
1. "simple": plain words, short sentences.
2. "story": warm, about the maker and the craft tradition.
3. "short": factual and brief, for quick reading.

CRITICAL: You must output ONLY valid, complete JSON. Do not cut off sentences. Close all quotes.
"""

# Words that must not start or end a product name.
TITLE_LEADING = {
    "this",
    "these",
    "that",
    "those",
    "a",
    "an",
    "the",
    "our",
    "your",
    "introducing",
    "presenting",
    "experience",
}

TITLE_STOP_WORDS = {
    "is",
    "are",
    "was",
    "were",
    "which",
    "that",
    "with",
    "and",
    "made",
    "crafted",
    "handcrafted",
    "handmade",
    "handwoven",
    "from",
    "of",
    "in",
    "by",
    "a",
    "an",
    "the",
    "for",
    "to",
    "on",
    "featuring",
    "features",
    "blends",
    "combines",
    "designed",
    "comes",
    "offers",
    "brings",
    "showcases",
    "has",
    "have",
    "uses",
    "using",
    "perfect",
    "ideal",
    "whose",
    "can",
    "will",
    "it",
    "its",
}

CLAUSE_END = re.compile(r"[,;:.!?\u0964\u0965\u2013\u2014\u2022]")


def _bare(word: str) -> str:
    return word.strip("\"'()\u201c\u201d\u2018\u2019,.;:!?").lower()


def title_from_description(text: str) -> str:
    """Build a short product name from a description when the model gives none."""
    clean = re.sub(r"\s+", " ", text or "").strip()
    first = CLAUSE_END.split(clean)[0].strip()
    words = first.split(" ")
    while words and _bare(words[0]) in TITLE_LEADING:
        words.pop(0)
    while words and _bare(words[0]) in TITLE_STOP_WORDS:
        words.pop(0)
    kept: list[str] = []
    for word in words:
        if _bare(word) in TITLE_STOP_WORDS and kept:
            break
        kept.append(word)
        if len(kept) >= 5:
            break
    while kept and _bare(kept[-1]) in TITLE_STOP_WORDS:
        kept.pop()
    title = " ".join(kept).rstrip(" ,;:-–—")
    if not title:
        title = first[:60].strip()
    return title[:1].upper() + title[1:] if title else title


def looks_like_fragment(title: str) -> bool:
    """True when a saved title is a sentence piece, not a product name."""
    text = (title or "").strip()
    if len(text) < 3:
        return True
    if text.endswith("...") or text.endswith("…"):
        return True
    words = [_bare(w) for w in text.split()]
    if not words:
        return True
    if words[0] in TITLE_LEADING or words[0] in TITLE_STOP_WORDS:
        return True
    if any(w in TITLE_STOP_WORDS for w in words):
        return True
    return len(text) > 60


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
        # Reasoning models spend tokens on thinking first, so keep room for three options.
        max_tokens=6000,
        response_format={"type": "json_object"},
        timeout=60,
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
    title = title_from_description(transcript)
    return {
        "style": "simple",
        "title": title,
        "title_local": title,
        "text": transcript,
        "en": transcript,
        "hi": transcript,
        "tags": ["handmade", "artisan"],
    }


def _option_title(item: dict, key: str, fallback_text: str) -> str:
    value = item.get(key)
    title = value.strip() if isinstance(value, str) else ""
    if not title or looks_like_fragment(title):
        return title_from_description(fallback_text)
    return title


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
        print("Fallback to gpt-oss-20b due to:", e)
        try:
            raw_content = _ask_model(user_message, "openai/gpt-oss-20b")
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
        title = _option_title(item, "title", en_text)
        title_local = _option_title(item, "title_local", text_value)
        if out_lang == "en":
            title_local = title
        options.append(
            {
                "style": item.get("style") or f"option {index + 1}",
                "lang": out_lang,
                "title": title,
                "title_local": title_local,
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
