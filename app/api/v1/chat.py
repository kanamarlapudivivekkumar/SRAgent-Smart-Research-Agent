import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from openai import AuthenticationError, RateLimitError
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import SessionLocal, get_db
from app.db.models import ChatMessage, ChatSession
from app.services.fallback_service import generate_chat_reply
from app.services.llm_service import (
    extract_text_content,
    get_client,
    llm_enabled,
    resolve_provider_context,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])

SYSTEM_MESSAGE = {"role": "system", "content": "You are an intelligent research assistant."}
MAX_HISTORY = 20


# --------------- Schemas ---------------

class SessionCreate(BaseModel):
    title: Optional[str] = "New chat"
    mode: str = "chat"


class SessionUpdate(BaseModel):
    title: Optional[str] = None
    mode: Optional[str] = None


class MessageCreate(BaseModel):
    message: str = Field(..., min_length=1)
    provider: Optional[str] = None
    model: Optional[str] = None


# --------------- Session CRUD ---------------

@router.post("/sessions")
def create_session(body: SessionCreate, db: Session = Depends(get_db)):
    session = ChatSession(id=uuid.uuid4().hex[:16], title=body.title, mode=body.mode)
    db.add(session)
    db.commit()
    db.refresh(session)
    return _session_dict(session)


@router.get("/sessions")
def list_sessions(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    sessions = (
        db.query(ChatSession)
        .order_by(ChatSession.updated_at.desc())
        .limit(limit)
        .all()
    )
    return [_session_dict(s) for s in sessions]


@router.get("/sessions/{session_id}")
def get_session(session_id: str, db: Session = Depends(get_db)):
    session = _get_session_or_404(session_id, db)
    return _session_dict(session)


@router.patch("/sessions/{session_id}")
def update_session(session_id: str, body: SessionUpdate, db: Session = Depends(get_db)):
    session = _get_session_or_404(session_id, db)
    if body.title is not None:
        session.title = body.title
    if body.mode is not None:
        session.mode = body.mode
    session.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)
    return _session_dict(session)


@router.delete("/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db)):
    session = _get_session_or_404(session_id, db)
    db.delete(session)
    db.commit()
    return {"status": "deleted", "session_id": session_id}


# --------------- Messages ---------------

@router.get("/sessions/{session_id}/messages")
def get_messages(session_id: str, db: Session = Depends(get_db)):
    _get_session_or_404(session_id, db)
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    return [_message_dict(m) for m in messages]


@router.post("/sessions/{session_id}/messages")
def post_message(session_id: str, body: MessageCreate, db: Session = Depends(get_db)):
    session = _get_session_or_404(session_id, db)
    provider_ctx = resolve_provider_context(body.provider, body.model)

    # Save user message
    user_msg = ChatMessage(session_id=session_id, role="user", content=body.message)
    db.add(user_msg)
    db.commit()

    # Build LLM context
    llm_messages = _build_llm_messages(session_id, db)

    # Get response
    fallback_stages: list[str] = []
    reply = _get_llm_reply(body.message, llm_messages, provider_ctx, fallback_stages)

    # Save assistant message
    assistant_msg = ChatMessage(
        session_id=session_id,
        role="assistant",
        content=reply,
        provider=provider_ctx["provider"],
        model=provider_ctx["model"],
    )
    db.add(assistant_msg)

    # Auto-title
    msg_count = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).count()
    if session.title == "New chat" and msg_count <= 2:
        session.title = body.message[:80]
    session.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "session": _session_dict(session),
        "message": _message_dict(assistant_msg),
        "meta": {
            "provider": provider_ctx["provider"],
            "model": provider_ctx["model"],
            "fallback_used": bool(fallback_stages),
            "fallback_stages": fallback_stages,
        },
    }


# --------------- Streaming ---------------

@router.post("/sessions/{session_id}/stream")
def stream_message(session_id: str, body: MessageCreate, db: Session = Depends(get_db)):
    session = _get_session_or_404(session_id, db)
    provider_ctx = resolve_provider_context(body.provider, body.model)

    # Save user message
    user_msg = ChatMessage(session_id=session_id, role="user", content=body.message)
    db.add(user_msg)
    db.commit()

    # Build LLM context
    llm_messages = _build_llm_messages(session_id, db)

    # Auto-title
    msg_count = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).count()
    if session.title == "New chat" and msg_count <= 2:
        session.title = body.message[:80]
        session.updated_at = datetime.now(timezone.utc)
        db.commit()

    session_data = _session_dict(session)

    def event_stream():
        yield _sse({"type": "message_start", "session": session_data, "meta": {"provider": provider_ctx["provider"], "model": provider_ctx["model"]}})

        if not llm_enabled(provider_ctx["provider"]):
            reply = generate_chat_reply(body.message)
            yield _sse({"type": "token", "content": reply})
            _save_assistant_message(session_id, reply, provider_ctx)
            yield _sse({"type": "message_end", "fallback_used": True})
            return

        try:
            client = get_client(provider_ctx["provider"])
            stream = client.chat.completions.create(
                model=provider_ctx["model"],
                messages=llm_messages,
                stream=True,
            )
            full_reply: list[str] = []
            for chunk in stream:
                if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                    token = chunk.choices[0].delta.content
                    full_reply.append(token)
                    yield _sse({"type": "token", "content": token})

            complete = "".join(full_reply)
            _save_assistant_message(session_id, complete, provider_ctx)
            yield _sse({"type": "message_end", "fallback_used": False})
        except RateLimitError as exc:
            logger.error("LLM rate limit / quota exceeded for %s: %s", provider_ctx["provider"], exc)
            error_msg = _friendly_error(exc, provider_ctx["provider"])
            yield _sse({"type": "error", "error": error_msg})
            yield _sse({"type": "message_end", "fallback_used": True})
        except AuthenticationError as exc:
            logger.error("LLM authentication failed for %s: %s", provider_ctx["provider"], exc)
            error_msg = f"⚠️ **Authentication failed for {provider_ctx['provider'].title()}.**\n\nYour API key is invalid or has been revoked. Please update it in Settings or your `.env` file."
            yield _sse({"type": "error", "error": error_msg})
            yield _sse({"type": "message_end", "fallback_used": True})
        except Exception as exc:
            logger.exception("LLM streaming call failed for provider=%s model=%s: %s", provider_ctx["provider"], provider_ctx["model"], exc)
            error_msg = f"⚠️ **An error occurred while generating a response.**\n\n`{type(exc).__name__}: {exc}`\n\nPlease try again or switch to a different provider/model."
            yield _sse({"type": "error", "error": error_msg})
            yield _sse({"type": "message_end", "fallback_used": True})

    return StreamingResponse(event_stream(), media_type="text/event-stream")


# --------------- Helpers ---------------

def _get_session_or_404(session_id: str, db: Session) -> ChatSession:
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


def _build_llm_messages(session_id: str, db: Session) -> list[dict]:
    db_messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    llm_messages = [SYSTEM_MESSAGE]
    for m in db_messages[-MAX_HISTORY:]:
        llm_messages.append({"role": m.role, "content": m.content})
    return llm_messages


def _get_llm_reply(
    user_message: str,
    llm_messages: list[dict],
    provider_ctx: dict,
    fallback_stages: list[str],
) -> str:
    if not llm_enabled(provider_ctx["provider"]):
        fallback_stages.append("chat")
        return generate_chat_reply(user_message)
    try:
        client = get_client(provider_ctx["provider"])
        response = client.chat.completions.create(
            model=provider_ctx["model"],
            messages=llm_messages,
        )
        return extract_text_content(response.choices[0].message)
    except RateLimitError as exc:
        logger.error("LLM rate limit / quota exceeded: %s", exc)
        fallback_stages.append("chat")
        return _friendly_error(exc, provider_ctx["provider"])
    except AuthenticationError as exc:
        logger.error("LLM authentication failed: %s", exc)
        fallback_stages.append("chat")
        return f"⚠️ **Authentication failed for {provider_ctx['provider'].title()}.** Your API key is invalid or has been revoked."
    except Exception as exc:
        logger.exception("LLM chat call failed: %s", exc)
        fallback_stages.append("chat")
        return f"⚠️ **Error:** `{type(exc).__name__}: {exc}` — Please try again or switch provider."


def _friendly_error(exc: RateLimitError, provider: str) -> str:
    msg = str(exc).lower()
    provider_label = provider.title()

    if "insufficient_quota" in msg or "exceeded your current quota" in msg:
        return (
            f"⚠️ **{provider_label} API credits exhausted.**\n\n"
            f"Your {provider_label} API key has run out of credits. To fix this:\n\n"
            f"1. **Add credits** to your {provider_label} account, or\n"
            f"2. **Switch to a free provider** — select **Groq** from the model picker in the top‑right corner.\n\n"
            f"_Groq offers free-tier access to Llama, Qwen, Kimi and other models._"
        )

    return (
        f"⚠️ **Rate limit reached for {provider_label}.**\n\n"
        f"Too many requests — please wait a moment and try again, "
        f"or switch to a different provider/model."
    )


def _save_assistant_message(session_id: str, content: str, provider_ctx: dict):
    db = SessionLocal()
    try:
        msg = ChatMessage(
            session_id=session_id,
            role="assistant",
            content=content,
            provider=provider_ctx["provider"],
            model=provider_ctx["model"],
        )
        db.add(msg)
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        if session:
            session.updated_at = datetime.now(timezone.utc)
        db.commit()
    finally:
        db.close()


def _sse(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"


def _session_dict(s: ChatSession) -> dict:
    return {
        "id": s.id,
        "title": s.title,
        "mode": s.mode,
        "provider": s.provider,
        "model": s.model,
        "created_at": s.created_at.isoformat() if s.created_at else None,
        "updated_at": s.updated_at.isoformat() if s.updated_at else None,
    }


def _message_dict(m: ChatMessage) -> dict:
    return {
        "id": m.id,
        "session_id": m.session_id,
        "role": m.role,
        "content": m.content,
        "provider": m.provider,
        "model": m.model,
        "created_at": m.created_at.isoformat() if m.created_at else None,
    }
