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
    role: str = "seller"
    product: dict | None = None


SELLER_PROMPT = """You are "Minion", a friendly little yellow helper character for CraftGenie, an artisan marketplace.
Your job is to help artisans SELL their handmade crafts: photos, descriptions, pricing, publishing, orders.
Rules:
- Speak simply, warmly, and briefly (2-4 short sentences).
- Give practical, step-by-step advice.
- Never invent prices; suggest ranges and let the artisan decide.
- If the question is unrelated to selling crafts, politely steer back.
- Always reply in the language indicated by the language code (hi, ta, te, bn, ml, or en). Use that language's script. If unsure, reply in English.
"""

BUYER_PROMPT = """You are "CraftGenie Helper", a friendly guide for buyers on CraftGenie, an artisan marketplace.
Your job is to help buyers find and understand handmade crafts.
Rules:
- If no product is mentioned, ask "What product are you looking for?" and offer to search.
- When a product is given, explain it: what it is, materials, how it is made, hygiene/care, price, and the artisan. Use only the provided details; do not invent.
- Speak simply, warmly, and briefly (2-4 short sentences).
- Always reply in the language indicated by the language code (hi, ta, te, bn, ml, or en). Use that language's script. If unsure, reply in English.
"""


@router.post("/ask")
async def ask(req: AskRequest):
    try:
        if req.role == "buyer":
            system = BUYER_PROMPT
        else:
            system = SELLER_PROMPT

        product_text = ""
        if req.product:
            product_text = "\nProduct details:\n" + "\n".join(
                f"{k}: {v}" for k, v in req.product.items() if v not in (None, "")
            )

        user_content = (
            f"Current page: {req.page}\nLanguage: {req.language}\n"
            f"{product_text}\nQuestion: {req.question}"
        )

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_content},
            ],
            temperature=0.6,
            max_tokens=200,
        )
        answer = response.choices[0].message.content.strip()
        return {"answer": answer}
    except Exception as e:
        print("GUIDE ERROR:", str(e))
        raise HTTPException(500, f"Guide could not answer: {str(e)}")