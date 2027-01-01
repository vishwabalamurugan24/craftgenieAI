import asyncio
import base64
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

from app.services.background_service import make_ai_background

# Plain light studio backdrop (soft warm off-white).
STUDIO_BACKGROUND = (245, 243, 239)

BACKEND_DIR = Path(__file__).resolve().parents[2]


def _remove_background(image_bytes: bytes) -> bytes:
    """Remove the background in a short worker process.

    The worker exits after each photo, so its ONNX model memory is released
    and never adds up with the web app's memory under the 1 GB server limit.
    """
    try:
        proc = subprocess.run(
            [sys.executable, "-m", "app.services.background_worker"],
            input=image_bytes,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=BACKEND_DIR,
            timeout=30,
            check=False,
        )
    except subprocess.TimeoutExpired as e:
        detail = (e.stderr or b"").decode("utf-8", "ignore").strip()[-300:]
        raise RuntimeError(f"Background removal timed out. {detail}")
    if proc.returncode != 0 or not proc.stdout:
        detail = proc.stderr.decode("utf-8", "ignore").strip()[-300:]
        raise RuntimeError(f"Background removal failed. {detail}")
    return proc.stdout


def _on_studio_background(cleaned_bytes: bytes) -> bytes:
    """Place the transparent cutout on a plain light studio background."""
    cutout = Image.open(io.BytesIO(cleaned_bytes)).convert("RGBA")
    canvas = Image.new("RGBA", cutout.size, STUDIO_BACKGROUND + (255,))
    canvas.alpha_composite(cutout)
    out = io.BytesIO()
    canvas.convert("RGB").save(out, format="PNG")
    return out.getvalue()


async def clean_image_base64(image_base64: str, mode: str = "studio") -> str:
    """Remove the background and return the result as a base64 string.

    mode:
      "studio"      - plain light studio background (default)
      "transparent" - keep the transparent cutout
      "ai"          - generated background that suits the craft
    """
    # 1. Drop a data URL prefix like "data:image/png;base64," if it exists
    raw = image_base64.split(",")[-1]

    # 2. Decode the base64 from the phone to raw bytes
    image_bytes = base64.b64decode(raw)

    # 3. Remove the background with the local model in a worker process.
    cleaned_bytes = await asyncio.to_thread(_remove_background, image_bytes)

    # 4. Add the chosen background.
    if mode == "studio":
        cleaned_bytes = await asyncio.to_thread(_on_studio_background, cleaned_bytes)
    elif mode == "ai":
        cleaned_bytes = await make_ai_background(cleaned_bytes)

    # 5. Convert the cleaned bytes back to a base64 string
    return base64.b64encode(cleaned_bytes).decode("utf-8")
