from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.agents.chat_agent import chat_with_agent
from app.api.v1 import router as v1_router
from app.chat_memory import clear_history
from app.config import has_groq_key, has_openai_key
from app.db.database import init_db
from app.models.requests import ChatRequest, ResearchRequest
from app.orchestrator import run_research_pipeline
from app.services.llm_service import get_default_provider, get_provider_catalog, resolve_provider_context

app = FastAPI(title="Smart Research Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

app.include_router(v1_router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "openai_configured": has_openai_key(),
        "groq_configured": has_groq_key(),
        "default_provider": get_default_provider(),
        "providers": get_provider_catalog(),
        "fallback_enabled": True,
    }


@app.get("/providers")
def providers():
    return {
        "default_provider": get_default_provider(),
        "providers": get_provider_catalog(),
    }


@app.post("/research")
def research(req: ResearchRequest):
    try:
        return run_research_pipeline(
            req.question,
            provider=req.provider,
            model=req.model,
            max_sources=req.max_sources,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
def chat(req: ChatRequest):
    try:
        provider_context = resolve_provider_context(req.provider, req.model)
        fallback_stages: list[str] = []
        reply = chat_with_agent(
            session_id=req.session_id,
            user_message=req.message,
            provider=provider_context["provider"],
            model=provider_context["model"],
            fallback_stages=fallback_stages,
        )
        return {
            "reply": reply,
            "meta": {
                "provider": provider_context["provider"],
                "model": provider_context["model"],
                "requested_provider": provider_context["requested_provider"],
                "requested_model": provider_context["requested_model"],
                "provider_available": provider_context["provider_available"],
                "fallback_reason": provider_context["fallback_reason"],
                "fallback_used": bool(fallback_stages) or not provider_context["provider_available"],
                "fallback_stages": sorted(set(fallback_stages)),
            },
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/chat/{session_id}")
def delete_chat_history(session_id: str):
    clear_history(session_id)
    return {"status": "cleared", "session_id": session_id}