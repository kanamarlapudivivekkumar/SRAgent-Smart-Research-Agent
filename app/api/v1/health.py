from fastapi import APIRouter

from app.config import has_groq_key, has_openai_key
from app.services.llm_service import get_default_provider, get_provider_catalog

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "openai_configured": has_openai_key(),
        "groq_configured": has_groq_key(),
        "default_provider": get_default_provider(),
        "providers": get_provider_catalog(),
        "fallback_enabled": True,
    }
