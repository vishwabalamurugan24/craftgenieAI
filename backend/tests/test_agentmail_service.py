import base64
import hashlib
import hmac
import json
import time
from datetime import datetime, timezone

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from agentmail.inboxes.types.inbox import Inbox
from agentmail.messages.types.send_message_response import SendMessageResponse
from app.api import agentmail as agentmail_api
from app.services.agentmail_service import AgentMailAdapter

WEBHOOK_SECRET = "whsec_" + base64.b64encode(b"craftgenie-test-webhook-secret").decode()


class FakeMessages:
    def __init__(self):
        self.sent = []
        self.replies = []

    def send(self, inbox_id, *, to=None, subject=None, text=None, **kwargs):
        self.sent.append({"inbox_id": inbox_id, "to": to, "subject": subject, "text": text})
        return SendMessageResponse(
            message_id=f"msg_out_{len(self.sent)}",
            thread_id=f"thr_out_{len(self.sent)}",
        )

    def reply(self, inbox_id, message_id, *, text=None, **kwargs):
        self.replies.append({"inbox_id": inbox_id, "message_id": message_id, "text": text})
        return SendMessageResponse(
            message_id=f"msg_reply_{len(self.replies)}",
            thread_id=f"thr_for_{message_id}",
        )


class FakeInboxes:
    def __init__(self):
        self.messages = FakeMessages()
        self.created = []
        self.next_id = 0

    def create(self, *, request=None, request_options=None):
        self.created.append(request)
        self.next_id += 1
        now = datetime.now(timezone.utc)
        return Inbox(
            pod_id="pod_1",
            inbox_id=f"inbox_{self.next_id}",
            email="shop@agentmail.to",
            display_name=request.display_name if request else None,
            updated_at=now,
            created_at=now,
        )


class FakeClient:
    def __init__(self):
        self.inboxes = FakeInboxes()


def make_adapter():
    client = FakeClient()
    return client, AgentMailAdapter(client)


def make_received_event(
    *,
    event_id="evt_1",
    message_id="msg_in_1",
    thread_id="thr_1",
    inbox_id="inbox_1",
    sender="buyer@example.com",
    text="Is this saree available?",
    event_type="message.received",
):
    now = datetime.now(timezone.utc).isoformat()
    return {
        "type": "event",
        "event_type": event_type,
        "event_id": event_id,
        "message": {
            "inbox_id": inbox_id,
            "thread_id": thread_id,
            "message_id": message_id,
            "labels": [],
            "timestamp": now,
            "from": sender,
            "to": ["shop@agentmail.to"],
            "subject": "Question about a saree",
            "text": text,
            "size": 32,
            "updated_at": now,
            "created_at": now,
        },
        "thread": {
            "inbox_id": inbox_id,
            "thread_id": thread_id,
            "labels": [],
            "timestamp": now,
            "senders": [sender],
            "recipients": ["shop@agentmail.to"],
            "subject": "Question about a saree",
            "last_message_id": message_id,
            "message_count": 1,
            "size": 32,
            "updated_at": now,
            "created_at": now,
        },
    }


def sign_webhook(raw_body, *, secret=WEBHOOK_SECRET, timestamp=None, svix_id="delivery_1"):
    ts = str(int(time.time()) if timestamp is None else timestamp)
    key = base64.b64decode(secret[len("whsec_"):])
    signed = f"{svix_id}.{ts}.".encode("utf-8") + raw_body
    signature = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode("ascii")
    return {"svix-id": svix_id, "svix-timestamp": ts, "svix-signature": f"v1,{signature}"}


def test_ensure_inbox_creates_once_and_reuses_id():
    client, adapter = make_adapter()
    first = adapter.ensure_inbox()
    second = adapter.ensure_inbox()
    assert first["created"] is True
    assert second["created"] is False
    assert first["inbox_id"] == second["inbox_id"] == "inbox_1"
    assert len(client.inboxes.created) == 1


def test_approved_send_routes_through_inbox():
    client, adapter = make_adapter()
    result = adapter.send_message(
        to="buyer@example.com", subject="Your order", text="Hello", approved=True
    )
    assert client.inboxes.messages.sent == [
        {"inbox_id": "inbox_1", "to": "buyer@example.com", "subject": "Your order", "text": "Hello"}
    ]
    assert result["message_id"] == "msg_out_1"
    assert result["thread_id"] == "thr_out_1"


def test_approved_reply_uses_inbound_message_id_and_thread():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    result = adapter.reply_message("msg_in_1", text="Yes, it is available.", approved=True)
    assert client.inboxes.messages.replies == [
        {"inbox_id": "inbox_1", "message_id": "msg_in_1", "text": "Yes, it is available."}
    ]
    assert result["in_reply_to"] == "msg_in_1"
    assert result["thread_id"] == "thr_for_msg_in_1"


def test_missing_approval_produces_zero_sends():
    client, adapter = make_adapter()
    with pytest.raises(PermissionError):
        adapter.send_message(to="buyer@example.com", subject="Hi", text="Hello")
    with pytest.raises(PermissionError):
        adapter.reply_message("msg_in_1", text="Hello")
    assert client.inboxes.messages.sent == []
    assert client.inboxes.messages.replies == []


def test_duplicate_inbound_event_produces_one_pending_reply():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    event = make_received_event()
    first = adapter.handle_inbound_event(event)
    second = adapter.handle_inbound_event(event)
    assert first["status"] == "pending"
    assert second["status"] == "duplicate"
    pending = adapter.list_pending()
    assert len(pending) == 1
    assert pending[0]["status"] == "pending_approval"
    assert pending[0]["untrusted"] is True
    assert pending[0]["message_id"] == "msg_in_1"
    assert pending[0]["thread_id"] == "thr_1"
    assert pending[0]["text"] == "Is this saree available?"
    assert client.inboxes.messages.replies == []
    assert client.inboxes.messages.sent == []


def test_same_message_with_new_event_id_still_produces_one_pending_reply():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    adapter.handle_inbound_event(make_received_event(event_id="evt_1"))
    second = adapter.handle_inbound_event(make_received_event(event_id="evt_2"))
    assert second["status"] == "duplicate"
    assert len(adapter.list_pending()) == 1
    assert client.inboxes.messages.replies == []


def test_wrong_inbox_and_self_mail_produce_no_pending_or_send():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    wrong = adapter.handle_inbound_event(
        make_received_event(event_id="evt_w", message_id="msg_w", inbox_id="inbox_other")
    )
    self_mail = adapter.handle_inbound_event(
        make_received_event(
            event_id="evt_s", message_id="msg_s", sender="Shop <shop@agentmail.to>"
        )
    )
    assert wrong["status"] == "ignored"
    assert wrong["reason"] == "wrong_inbox"
    assert self_mail["status"] == "ignored"
    assert self_mail["reason"] == "self_mail"
    assert adapter.list_pending() == []
    assert client.inboxes.messages.replies == []
    assert client.inboxes.messages.sent == []


def test_non_received_event_is_ignored():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    result = adapter.handle_inbound_event(make_received_event(event_type="message.sent"))
    assert result["status"] == "ignored"
    assert result["reason"] == "unsupported_event"
    assert adapter.list_pending() == []


def test_approved_pending_reply_sends_once_in_same_thread():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    pending_id = adapter.handle_inbound_event(make_received_event())["pending"]["id"]
    assert client.inboxes.messages.replies == []
    result = adapter.approve_pending_reply(pending_id, "Yes, it is available.")
    assert client.inboxes.messages.replies == [
        {"inbox_id": "inbox_1", "message_id": "msg_in_1", "text": "Yes, it is available."}
    ]
    assert result["thread_id"] == "thr_for_msg_in_1"
    assert result["in_reply_to"] == "msg_in_1"
    assert adapter.list_pending() == []
    with pytest.raises(ValueError):
        adapter.approve_pending_reply(pending_id, "Again")
    assert len(client.inboxes.messages.replies) == 1


def test_webhook_rejects_untrusted_events_before_parsing():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    raw = json.dumps(make_received_event()).encode("utf-8")
    assert adapter.handle_webhook(raw, {}, WEBHOOK_SECRET)["status"] == "rejected"
    assert adapter.handle_webhook(raw, sign_webhook(raw, secret="whsec_b3RoZXI="), WEBHOOK_SECRET)["status"] == "rejected"
    tampered = raw.replace(b"available", b"TAMPERED")
    assert adapter.handle_webhook(tampered, sign_webhook(raw), WEBHOOK_SECRET)["status"] == "rejected"
    stale = sign_webhook(raw, timestamp=int(time.time()) - 600)
    assert adapter.handle_webhook(raw, stale, WEBHOOK_SECRET)["status"] == "rejected"
    assert adapter.handle_webhook(b"not-json", {}, WEBHOOK_SECRET)["status"] == "rejected"
    assert adapter.list_pending() == []
    valid_headers = sign_webhook(b"not-json")
    bad_payload = adapter.handle_webhook(b"not-json", valid_headers, WEBHOOK_SECRET)
    assert bad_payload["status"] == "ignored"
    assert bad_payload["reason"] == "invalid_payload"
    assert client.inboxes.messages.replies == []


def test_webhook_accepts_verified_event_and_deduplicates_replay():
    client, adapter = make_adapter()
    adapter.ensure_inbox()
    raw = json.dumps(make_received_event()).encode("utf-8")
    headers = sign_webhook(raw)
    first = adapter.handle_webhook(raw, headers, WEBHOOK_SECRET)
    replay = adapter.handle_webhook(raw, headers, WEBHOOK_SECRET)
    assert first["status"] == "pending"
    assert replay["status"] == "duplicate"
    assert len(adapter.list_pending()) == 1
    assert client.inboxes.messages.replies == []


@pytest.fixture
def api():
    client = FakeClient()
    adapter = AgentMailAdapter(client)
    app = FastAPI()
    app.include_router(agentmail_api.router)
    original = agentmail_api.get_agentmail_adapter
    agentmail_api.get_agentmail_adapter = lambda: adapter
    try:
        yield TestClient(app), client, adapter
    finally:
        agentmail_api.get_agentmail_adapter = original


def test_api_webhook_and_approval_flow(api, monkeypatch):
    http, client, adapter = api
    monkeypatch.setenv("AGENTMAIL_WEBHOOK_SECRET", WEBHOOK_SECRET)
    adapter.ensure_inbox()
    raw = json.dumps(make_received_event()).encode("utf-8")
    assert http.post("/api/agentmail/webhook", content=raw, headers=sign_webhook(raw, secret="whsec_b3RoZXI=")).status_code == 400
    accepted = http.post("/api/agentmail/webhook", content=raw, headers=sign_webhook(raw))
    assert accepted.status_code == 200
    assert accepted.json()["status"] == "pending"
    assert client.inboxes.messages.replies == []
    pending_id = http.get("/api/agentmail/pending").json()["pending"][0]["id"]
    approved = http.post(f"/api/agentmail/pending/{pending_id}/approve", json={"text": "Yes, it is available."})
    assert approved.status_code == 200
    assert approved.json()["thread_id"] == "thr_for_msg_in_1"
    assert len(client.inboxes.messages.replies) == 1


def test_api_send_requires_approval(api):
    http, client, adapter = api
    blocked = http.post("/api/agentmail/send", json={"to": "buyer@example.com", "subject": "Hi", "text": "Hello"})
    assert blocked.status_code == 403
    assert client.inboxes.messages.sent == []
    sent = http.post(
        "/api/agentmail/send",
        json={"to": "buyer@example.com", "subject": "Hi", "text": "Hello", "approved": True},
    )
    assert sent.status_code == 200
    assert len(client.inboxes.messages.sent) == 1


def test_api_webhook_fails_closed_without_secret(api, monkeypatch):
    http, client, adapter = api
    monkeypatch.delenv("AGENTMAIL_WEBHOOK_SECRET", raising=False)
    raw = json.dumps(make_received_event()).encode("utf-8")
    assert http.post("/api/agentmail/webhook", content=raw, headers=sign_webhook(raw)).status_code == 503
    assert adapter.list_pending() == []