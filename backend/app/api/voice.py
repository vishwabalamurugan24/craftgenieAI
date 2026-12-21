from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from groq import Groq

from app.core.config import settings

router = APIRouter(prefix="/api/vision", tags=["vision"])
client = Groq(api_key=settings.groq_api_key)


class VisionCheck(BaseModel):
    image_base64: str
    language: str = "en"


@router.post("/check-camera")
async def check_camera(req: VisionCheck):
    """Look at a camera frame and tell the artisan how to improve the photo."""
    try:
        # Strip a data URL prefix if the phone sent one.
        image_data = req.image_base64.split(",")[-1]

        response = client.chat.completions.create(
            model=settings.vision_model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "You are a helpful AI assistant for an artisan. "
                                "Look at this camera frame. Tell them in "
                                f"{req.language} exactly how to fix the camera to take a "
                                "good product photo. If the photo is already good, say "
                                "'Perfect, take the photo now'. Keep it under 15 words. Be friendly."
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

        advice = response.choices[0].message.content
        return {"advice": advice}

    except Exception as e:
        print("🚨 VISION AI ERROR:", str(e))
        raise HTTPException(500, detail="AI could not process the image.")
