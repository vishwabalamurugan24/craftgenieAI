from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.image_service import clean_image_base64

router = APIRouter(prefix="/api/images", tags=["images"])

class ImageUploadRequest(BaseModel):
    image_base64: str
    transparent: bool = False

@router.post("/clean")
async def clean_image_endpoint(request: ImageUploadRequest):
    try:
        cleaned_base64 = await clean_image_base64(request.image_base64, transparent=request.transparent)
        return {"cleaned_image": cleaned_base64}
    except Exception as e:
        print("🚨 IMAGE ERROR:", str(e))
        raise HTTPException(500, f"Image processing failed: {str(e)}")