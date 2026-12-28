"""AgentMail adapter for the CraftGenie artisan inbox.

The module is import-safe: no client is created and no environment variable is
read until the live factory ``get_agentmail_adapter`` is called. Tests inject a
fake SDK client through ``AgentMailAdapter``.
"""

import base64
import hashlib
import hmac
import json
import os
import time
import uuid
from typing import Any, Mapping

from agentmail import AgentMail
from agentmail.events.types.message_received_event import MessageReceivedEvent
from agentmail.inboxes.types.create_inbox_request import CreateInboxRequest

WEBHOOK_TOLERANCE_SECONDS = 5 * 60
PENDING_APPROVAL = "pending_approval"
SENT = "sent"
INBOX_DISPLAY_NAME = "CraftGenie"


def _bare_address(value: str | None) -> str:
    if not value:
        return ""
    if "<" in value and ">" in value:
        value = value.split("<", 1)[1].split(">", 1)[0]
    return value.strip().lower()


def verify_webhook_signature(
    secret: str,
    raw_body: bytes,
    headers: Mapping[str, str],
    *,
    now: float | None = None,
    tolerance_seconds: int = WEBHOOK_TOLERANCE_SECONDS,
) -> bool:
    """Check the Svix-style AgentMail webhook signature over the raw body."""
    if not secret:
        return False
    lowered = {key.lower(): value for key, value in headers.items()}
    svix_id = lowered.get("svix-id")
    svix_timestamp = lowered.get("svix-timestamp")
    svix_signature = lowered.get("svix-signature")
    if not svix_id or not svix_timestamp or not svix_signature:
        return False
    try:
        timestamp = int(svix_timestamp)
    except (TypeError, ValueError):
        return False
    current = time.time() if now is None else now
    if abs(current - timestamp) > tolerance_seconds:
        return False
    key_text = secret[len("whsec_"):] if secret.startswith("whsec_") else secret
    try:
        key = base64.b64decode(key_text)
    except Exception:
        return False
    signed_content = f"{svix_id}.{svix_timestamp}.".encode("utf-8") + raw_body
    expected = base64.b64encode(hmac.new(key, signed_content, hashlib.sha256).digest()).decode("ascii")
    for token in svix_signature.split():
        version, _, provided = token.partition(",")
        if version == "v1" and hmac.compare_digest(provided, expected):
            return True
    return False


class AgentMailAdapter:
    def __init__(
        self,
        client: Any,
        *,
        inbox_id: str | None = None,
        inbox_email: str | None = None,
    ) -> None:
        self._client = client
        self._inbox_id = inbox_id
        self._inbox_email = inbox_email
        self._seen_event_ids: set[str] = set()
        self._seen_message_ids: set[str] = set()
        self._pending: dict[str, dict] = {}

    @property
    def inbox_id(self) -> str | None:
        return self._inbox_id

    def ensure_inbox(self, display_name: str = INBOX_DISPLAY_NAME) -> dict:
        """Create the inbox on first use and reuse its ID after that."""
        if self._inbox_id:
            return {"inbox_id": self._inbox_id, "email": self._inbox_email, "created": False}
        inbox = self._client.inboxes.create(request=CreateInboxRequest(display_name=display_name))
        self._inbox_id = inbox.inbox_id
        self._inbox_email = inbox.email
        return {"inbox_id": inbox.inbox_id, "email": inbox.email, "created": True}

    def send_message(
        self,
        *,
        to: str,
        subject: str,
        text: str,
        approved: bool = False,
    ) -> dict:
        if not approved:
            raise PermissionError("Human approval is required before sending an email.")
        inbox = self.ensure_inbox()
        response = self._client.inboxes.messages.send(
            inbox["inbox_id"], to=to, subject=subject, text=text
        )
        return {
            "inbox_id": inbox["inbox_id"],
            "to": to,
            "message_id": response.message_id,
            "thread_id": response.thread_id,
        }

    def reply_message(self, message_id: str, *, text: str, approved: bool = False) -> dict:
        if not approved:
            raise PermissionError("Human approval is required before replying to an email.")
        inbox = self.ensure_inbox()
        response = self._client.inboxes.messages.reply(
            inbox["inbox_id"], message_id, text=text
        )
        return {
            "inbox_id": inbox["inbox_id"],
            "in_reply_to": message_id,
            "message_id": response.message_id,
            "thread_id": response.thread_id,
        }

    def handle_webhook(self, raw_body: bytes, headers: Mapping[str, str], secret: str) -> dict:
        """Verify the signature before parsing any content from the body."""
        if not verify_webhook_signature(secret, raw_body, headers):
            return {"status": "rejected", "reason": "invalid_signature"}
        try:
            payload = json.loads(raw_body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            return {"status": "ignored", "reason": "invalid_payload"}
        if not isinstance(payload, dict):
            return {"status": "ignored", "reason": "invalid_payload"}
        return self.handle_inbound_event(payload)

    def handle_inbound_event(self, event: MessageReceivedEvent | dict) -> dict:
        """Queue a pending reply for a verified inbound message. Never sends."""
        if isinstance(event, dict):
            if event.get("event_type") != "message.received":
                return {"status": "ignored", "reason": "unsupported_event"}
            try:
                event = MessageReceivedEvent.model_validate(event)
            except Exception:
                return {"status": "ignored", "reason": "invalid_event"}
        elif getattr(event, "event_type", None) != "message.received":
            return {"status": "ignored", "reason": "unsupported_event"}

        message = event.message
        if not self._inbox_id or message.inbox_id != self._inbox_id:
            return {"status": "ignored", "reason": "wrong_inbox"}

        sender = _bare_address(message.from_)
        own_addresses = {
            _bare_address(address)
            for address in (self._inbox_id, self._inbox_email)
            if address
        }
        if sender in own_addresses:
            return {"status": "ignored", "reason": "self_mail"}

        if event.event_id in self._seen_event_ids or message.message_id in self._seen_message_ids:
            return {"status": "duplicate", "reason": "duplicate_event"}
        self._seen_event_ids.add(event.event_id)
        self._seen_message_ids.add(message.message_id)

        pending_id = uuid.uuid4().hex
        entry = {
            "id": pending_id,
            "status": PENDING_APPROVAL,
            "inbox_id": message.inbox_id,
            "thread_id": message.thread_id,
            "message_id": message.message_id,
            "from": message.from_,
            "subject": message.subject,
            "text": message.text,
            "untrusted": True,
            "created_at": time.time(),
        }
        self._pending[pending_id] = entry
        return {"status": "pending", "pending": dict(entry)}

    def list_pending(self) -> list[dict]:
        return [dict(entry) for entry in self._pending.values() if entry["status"] == PENDING_APPROVAL]

    def approve_pending_reply(self, pending_id: str, text: str) -> dict:
        """Send the reply after a human approves it with the reply text."""
        entry = self._pending.get(pending_id)
        if entry is None:
            raise KeyError(pending_id)
        if entry["status"] != PENDING_APPROVAL:
            raise ValueError("This inbound message was already answered.")
        result = self.reply_message(entry["message_id"], text=text, approved=True)
        entry["status"] = SENT
        entry["reply_message_id"] = result["message_id"]
        entry["reply_text"] = text
        result["pending_id"] = pending_id
        return result


def build_agentmail_adapter(
    api_key: str,
    *,
    inbox_id: str | None = None,
    inbox_email: str | None = None,
) -> AgentMailAdapter:
    if not api_key:
        raise RuntimeError("AGENTMAIL_API_KEY is not set.")
    return AgentMailAdapter(
        AgentMail(api_key=api_key),
        inbox_id=inbox_id,
        inbox_email=inbox_email,
    )


_live_adapter: AgentMailAdapter | None = None


def get_agentmail_adapter() -> AgentMailAdapter:
    """Live factory: reads AGENTMAIL_API_KEY from the process environment."""
    global _live_adapter
    if _live_adapter is None:
        api_key = os.environ.get("AGENTMAIL_API_KEY", "").strip()
        if not api_key:
            raise RuntimeError("AGENTMAIL_API_KEY is not set.")
        _live_adapter = build_agentmail_adapter(
            api_key,
            inbox_id=os.environ.get("AGENTMAIL_INBOX_ID", "").strip() or None,
        )
    return _live_adapter