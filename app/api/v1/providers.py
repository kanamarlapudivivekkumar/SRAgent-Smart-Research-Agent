from fastapi import APIRouter

from app.services.llm_service import get_default_provider, get_provider_catalog

router = APIRouter(tags=["providers"])


@router.get("/providers")
def providers():
    return {
        "default_provider": get_default_provider(),
        "providers": get_provider_catalog(),
    }
