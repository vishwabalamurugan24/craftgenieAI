import os

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.services.agentmail_service import get_agentmail_adapter

router = APIRouter(prefix="/api/agentmail", tags=["agentmail"])


class SendRequest(BaseModel):
    to: str = Field(min_length=3)
    subject: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1)
    approved: bool = False


class ApproveRequest(BaseModel):
    text: str = Field(min_length=1)


@router.post("/inbox")
async def ensure_inbox():
    """Create the AgentMail inbox once and reuse its ID."""
    try:
        return get_agentmail_adapter().ensure_inbox()
    except RuntimeError as e:
        raise HTTPException(503, str(e))


@router.post("/send")
async def send_message(req: SendRequest):
    """Send an email. A human must approve the message first."""
    if not req.approved:
        raise HTTPException(403, "Human approval is required before sending an email.")
    try:
        return get_agentmail_adapter().send_message(
            to=req.to, subject=req.subject, text=req.text, approved=True
        )
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    except PermissionError as e:
        raise HTTPException(403, str(e))


@router.get("/pending")
async def list_pending_replies():
    """List inbound messages that wait for a human-approved reply."""
    try:
        return {"pending": get_agentmail_adapter().list_pending()}
    except RuntimeError as e:
        raise HTTPException(503, str(e))


@router.post("/pending/{pending_id}/approve")
async def approve_pending_reply(pending_id: str, req: ApproveRequest):
    """Send the reply that a human approved and wrote."""
    try:
        return get_agentmail_adapter().approve_pending_reply(pending_id, req.text)
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    except KeyError:
        raise HTTPException(404, "Pending reply not found.")
    except ValueError as e:
        raise HTTPException(409, str(e))


@router.post("/webhook")
async def agentmail_webhook(request: Request):
    """Receive AgentMail events. The signature is checked before parsing."""
    secret = os.environ.get("AGENTMAIL_WEBHOOK_SECRET", "").strip()
    if not secret:
        raise HTTPException(503, "AGENTMAIL_WEBHOOK_SECRET is not set.")
    try:
        adapter = get_agentmail_adapter()
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    raw_body = await request.body()
    headers = {key.lower(): value for key, value in request.headers.items()}
    result = adapter.handle_webhook(raw_body, headers, secret)
    if result["status"] == "rejected":
        raise HTTPException(400, "Invalid webhook signature.")
    return result