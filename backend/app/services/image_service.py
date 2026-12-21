import asyncio
import base64

from rembg import remove


def _remove_background(image_bytes: bytes) -> bytes:
    return remove(image_bytes)


async def clean_image_base64(image_base64: str) -> str:
    """Remove the background and return the result as a base64 string."""
    # 1. Drop a data URL prefix like "data:image/png;base64," if it exists.
    raw = image_base64.split(",")[-1]

    # 2. Decode the base64 from the phone to raw bytes
    image_bytes = base64.b64decode(raw)

    # 3. Remove the background with the local model. `remove` is CPU heavy,
    #    so run it in a worker thread and keep the event loop free.
    cleaned_bytes = await asyncio.to_thread(_remove_background, image_bytes)

    # 4. Convert the cleaned bytes back to a base64 string
    return base64.b64encode(cleaned_bytes).decode("utf-8")
