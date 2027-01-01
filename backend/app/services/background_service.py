import asyncio
import base64
import io

import httpx
from groq import Groq
from PIL import Image

from app.core.config import settings

CF_MODEL_URL = (
    "https://api.cloudflare.com/client/v4/accounts/{account_id}"
    "/ai/run/@cf/black-forest-labs/flux-1-schnell"
)

FALLBACK_SCENE = (
    "a warm Indian artisan workshop with a clean wooden workbench, "
    "soft natural daylight and blurred handmade craft tools in the background"
)

SCENE_PROMPT = (
    "You are a product photographer for Indian handmade crafts. "
    "Look at this craft object. Write a short English background scene "
    "that suits this craft and matches its colors and mood. "
    "Keep the same light direction as the object. Use simple details. "
    "No people, no hands, no text. Reply with only the scene, under 30 words."
)


def _craft_scene(cutout_png: bytes) -> str:
    """Ask the vision model for a background scene that fits the craft."""
    try:
        client = Groq(api_key=settings.groq_api_key)
        data_url = "data:image/png;base64," + base64.b64encode(cutout_png).decode()
        response = client.chat.completions.create(
            model=settings.vision_model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": SCENE_PROMPT},
                        {"type": "image_url", "image_url": {"url": data_url}},
                    ],
                }
            ],
            temperature=0.4,
            max_tokens=80,
        )
        scene = (response.choices[0].message.content or "").strip().strip('"')
        if 8 <= len(scene.split()) <= 60:
            return scene
    except Exception as e:
        print("⚠️ BACKGROUND PROMPT ERROR:", str(e))
    return FALLBACK_SCENE


def _cf_error(resp: httpx.Response) -> str:
    try:
        body = resp.json()
        errors = body.get("errors") or []
        if errors:
            return str(errors[0].get("message") or errors[0])
        return str(body.get("message") or resp.text[:200])
    except Exception:
        return resp.text[:200]


async def _cloudflare_background(prompt: str) -> bytes:
    """Generate one background image with Cloudflare Workers AI FLUX.1 schnell."""
    headers = {
        "Authorization": f"Bearer {settings.cloudflare_api_token.strip()}",
        "Content-Type": "application/json",
    }
    url = CF_MODEL_URL.format(account_id=settings.cloudflare_account_id.strip())
    async with httpx.AsyncClient(timeout=45) as client:
        resp = await client.post(url, json={"prompt": prompt, "steps": 4}, headers=headers)
        if resp.status_code >= 400:
            raise RuntimeError(_cf_error(resp))
        body = resp.json()
        if not body.get("success", True):
            raise RuntimeError(_cf_error(resp))
        image_b64 = (body.get("result") or {}).get("image") or body.get("image")
        if not image_b64:
            raise RuntimeError("Image API returned no image.")
        return base64.b64decode(image_b64)


def _composite(cutout_png: bytes, background_bytes: bytes) -> bytes:
    """Place the cutout on a generated background with the photo's own size.

    The cutout keeps its exact size and position, so the craft stays as sharp
    as the taken photo. The square generated background is scaled and center
    cropped to the photo's shape.
    """
    cutout = Image.open(io.BytesIO(cutout_png)).convert("RGBA")
    background = Image.open(io.BytesIO(background_bytes)).convert("RGB")
    scale = max(cutout.width / background.width, cutout.height / background.height)
    size = (
        max(cutout.width, round(background.width * scale)),
        max(cutout.height, round(background.height * scale)),
    )
    background = background.resize(size, Image.LANCZOS)
    left = (background.width - cutout.width) // 2
    top = (background.height - cutout.height) // 2
    canvas = background.crop(
        (left, top, left + cutout.width, top + cutout.height)
    ).convert("RGBA")
    canvas.alpha_composite(cutout)
    out = io.BytesIO()
    canvas.convert("RGB").save(out, format="PNG")
    return out.getvalue()


async def make_ai_background(cutout_png: bytes) -> bytes:
    """Make a craft-suitable AI background and place the cutout on it."""
    if not (settings.cloudflare_account_id.strip() and settings.cloudflare_api_token.strip()):
        raise RuntimeError(
            "AI background is not set up yet. Add CLOUDFLARE_ACCOUNT_ID and "
            "CLOUDFLARE_API_TOKEN on the server."
        )
    scene = await asyncio.to_thread(_craft_scene, cutout_png)
    prompt = (
        f"Product photography background: {scene}. "
        "Empty space in the center for the product, soft natural light, "
        "photorealistic, no people, no hands, no text."
    )
    background = await _cloudflare_background(prompt)
    return await asyncio.to_thread(_composite, cutout_png, background)
