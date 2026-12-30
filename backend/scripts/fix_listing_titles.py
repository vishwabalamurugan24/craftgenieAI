"""Repair listings whose title is a sentence piece instead of a product name.

Run from the backend folder:  python scripts/fix_listing_titles.py
Reads every listing, gives a proper product name with the AI, and saves it back.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from groq import Groq  # noqa: E402

from app.core.config import settings  # noqa: E402
from app.core.db import supabase_admin  # noqa: E402
from app.services.description_service import (  # noqa: E402
    LANGUAGE_NAMES,
    looks_like_fragment,
    title_from_description,
)

client = Groq(api_key=settings.groq_api_key)

MODEL = "openai/gpt-oss-120b"


def ai_title(description: str, language: str = "en") -> str:
    """Ask the model for a short product name in the given language."""
    lang = language if language in LANGUAGE_NAMES else "en"
    prompt = (
        "Write one short product name for this handmade product description.\n"
        f"Language: {LANGUAGE_NAMES[lang]} ({lang}).\n"
        "Rules: 2 to 5 words, Title Case, no sentence, do not start with This, A or The.\n"
        'Return only JSON: {"title": "..."}\n\n'
        f"Description:\n{description[:1500]}"
    )
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=600,
            response_format={"type": "json_object"},
            timeout=30,
        )
        data = json.loads(response.choices[0].message.content or "{}")
        title = (data.get("title") or "").strip()
        if title and not looks_like_fragment(title):
            return title
    except Exception as e:
        print("  AI title failed:", type(e).__name__, str(e)[:100])
    return title_from_description(description)


def main() -> None:
    redo_all = "--all" in sys.argv
    rows = supabase_admin.table("listings").select("*").execute().data or []
    print(f"Found {len(rows)} listings.")
    fixed = 0
    for row in rows:
        title = (row.get("title") or "").strip()
        title_local = (row.get("title_local") or "").strip()
        language = row.get("language") or "en"
        desc_en = row.get("description_en") or ""
        desc_local = row.get("description_local") or ""

        patch: dict = {}
        if redo_all or looks_like_fragment(title):
            new_title = ai_title(desc_en or desc_local, "en")
            if new_title and new_title != title:
                patch["title"] = new_title

        if language == "en":
            # English listing: the local title must also be the English name.
            if patch.get("title"):
                patch["title_local"] = patch["title"]
            elif not title_local and title and not looks_like_fragment(title):
                patch["title_local"] = title
        elif redo_all or (desc_local and (not title_local or looks_like_fragment(title_local))):
            new_local = ai_title(desc_local, language)
            if new_local and new_local != title_local:
                patch["title_local"] = new_local

        if not patch:
            print(f"- keep: {title}")
            continue
        supabase_admin.table("listings").update(patch).eq("id", row["id"]).execute()
        fixed += 1
        print(f"- fix:  {title!r} -> {patch.get('title', title)!r} (local: {patch.get('title_local', title_local)!r})")

    print(f"Done. Fixed {fixed} listings.")


if __name__ == "__main__":
    main()
