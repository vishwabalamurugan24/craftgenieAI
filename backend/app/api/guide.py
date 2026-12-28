import os

from fastapi import APIRouter, HTTPException
from groq import Groq
from pydantic import BaseModel, Field

from app.core.config import settings

router = APIRouter(prefix="/api/guide", tags=["guide"])
client = Groq(api_key=settings.groq_api_key)


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    page: str = "general"
    language: str = "en"


SYSTEM_PROMPT = """You are "Minion", a friendly little yellow helper character for CraftGenie, an artisan marketplace.
Your job is to help artisans SELL their handmade crafts: photos, descriptions, pricing, publishing, orders.
Rules:
- Speak simply, warmly, and briefly (2-4 short sentences).
- Give practical, step-by-step advice.
- Never invent prices; suggest ranges and let the artisan decide.
- If the question is unrelated to selling crafts, politely steer back.
- Always reply in the language indicated by the language code (hi, ta, te, bn, mr, or en). Use that language's script. If unsure, reply in English.
"""


@router.post("/ask")
async def ask(req: AskRequest):
    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"Current page: {req.page}\nLanguage: {req.language}\nQuestion: {req.question}",
                },
            ],
            temperature=0.6,
            max_tokens=200,
        )
        answer = response.choices[0].message.content.strip()
        return {"answer": answer}
    except Exception as e:
        print("GUIDE ERROR:", str(e))
        raise HTTPException(500, f"Guide could not answer: {str(e)}")
