from pydantic import BaseModel, Field
from typing import List, Optional


class ResearchReport(BaseModel):
    title: Optional[str] = None
    abstract: Optional[str] = None
    introduction: Optional[str] = None
    methodology: Optional[str] = None
    comparative_analysis: Optional[str] = None
    conclusion: Optional[str] = None

    key_findings: List[str] = Field(default_factory=list)
    references: List[str] = Field(default_factory=list)