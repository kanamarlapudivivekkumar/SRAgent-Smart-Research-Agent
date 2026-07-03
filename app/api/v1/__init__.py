from fastapi import APIRouter

from app.api.v1 import chat, health, providers, research

router = APIRouter(prefix="/api/v1")

router.include_router(health.router)
router.include_router(providers.router)
router.include_router(chat.router)
router.include_router(research.router)
