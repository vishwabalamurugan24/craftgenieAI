from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.image_service import clean_image_base64

router = APIRouter(prefix="/api/images", tags=["images"])

class ImageUploadRequest(BaseModel):
    image_base64: str
    transparent: bool = False
    background: str = "studio"

@router.post("/clean")
async def clean_image_endpoint(request: ImageUploadRequest):
    mode = request.background if request.background in ("studio", "transparent", "ai") else "studio"
    # Older clients only send the transparent flag.
    if request.transparent and mode == "studio":
        mode = "transparent"
    try:
        cleaned_base64 = await clean_image_base64(request.image_base64, mode=mode)
        return {"cleaned_image": cleaned_base64}
    except Exception as e:
        print("🚨 IMAGE ERROR:", str(e))
        raise HTTPException(500, f"Image processing failed: {str(e)}")
