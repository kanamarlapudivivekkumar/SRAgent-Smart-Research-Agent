from typing import Optional

from pydantic import BaseModel, Field


class ResearchRequest(BaseModel):
    question: str = Field(..., min_length=1)
    provider: Optional[str] = None
    model: Optional[str] = None
    max_sources: int = Field(default=5, ge=1, le=10)


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1)
    provider: Optional[str] = None
    model: Optional[str] = None