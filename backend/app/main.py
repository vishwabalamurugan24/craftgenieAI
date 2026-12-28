from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import agentmail, descriptions, guide, images, listings, orders, pricing, sold, tts, voice
from app.core.config import settings

app = FastAPI(title="CraftGenie API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agentmail.router)
app.include_router(images.router)
app.include_router(pricing.router)
app.include_router(voice.router)
app.include_router(descriptions.router)
app.include_router(listings.router)
app.include_router(orders.router)
app.include_router(sold.router)
app.include_router(guide.router)
app.include_router(tts.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "craftgenie"}
