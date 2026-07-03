import re
from typing import Iterable

from app.models.research_schema import ResearchReport

STOP_WORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "by",
    "for",
    "from",
    "how",
    "in",
    "into",
    "is",
    "it",
    "of",
    "on",
    "or",
    "that",
    "the",
    "their",
    "to",
    "what",
    "when",
    "where",
    "which",
    "why",
    "with",
}


def _extract_keywords(text: str, limit: int = 5) -> list[str]:
    words = re.findall(r"[A-Za-z][A-Za-z0-9'-]+", text.lower())
    keywords: list[str] = []

    for word in words:
        if len(word) < 4 or word in STOP_WORDS or word in keywords:
            continue
        keywords.append(word)
        if len(keywords) >= limit:
            break

    return keywords


def _unique(values: Iterable[str]) -> list[str]:
    seen: set[str] = set()
    result: list[str] = []

    for value in values:
        if not value or value in seen:
            continue
        seen.add(value)
        result.append(value)

    return result


def create_fallback_topics(question: str) -> list[str]:
    keywords = _extract_keywords(question, limit=3)
    focus = ", ".join(keywords) if keywords else "the topic"

    return [
        f"Core concepts and background for {focus}",
        f"Recent developments and trends related to {focus}",
        f"Benefits, risks, and trade-offs of {focus}",
        f"Real-world examples and case studies for {focus}",
        f"Future outlook and practical recommendations for {focus}",
    ]


def analyze_notes_locally(notes: str) -> str:
    sentences = re.split(r"(?<=[.!?])\s+", " ".join(notes.split()))
    highlights: list[str] = []

    for sentence in sentences:
        sentence = sentence.strip()
        if len(sentence) < 60:
            continue
        highlights.append(sentence)
        if len(highlights) >= 4:
            break

    if not highlights:
        return (
            "No external article text was collected, so the report is based on the "
            "question itself and a conservative local fallback analysis."
        )

    return "\n".join(f"- {item}" for item in highlights)


def generate_report_locally(question: str, analysis: str, references: list[str]) -> dict:
    keywords = _extract_keywords(question, limit=4)
    reference_list = _unique(references)
    key_findings = _unique(
        [
            f"Primary focus areas: {', '.join(keywords)}" if keywords else "Primary focus areas were inferred from the research prompt.",
            "Automated search and extraction were used when public web content was available.",
            "The application can continue operating in local fallback mode when the LLM provider is unavailable.",
            analysis.splitlines()[0].lstrip("- ") if analysis else "No analysis text was produced.",
        ]
    )

    report = ResearchReport(
        title=question.strip().rstrip("?.!") or "Research Report",
        abstract=(
            "This report summarizes the research request, collected web material, and a "
            "local synthesis of the findings so the application remains usable end to end."
        ),
        introduction=(
            f"The goal of this report is to address the question: {question.strip()} "
            "The system combines automated search, extraction, and synthesis steps."
        ),
        methodology=(
            "The pipeline generated topic slices, searched public web results, extracted article text, "
            "and synthesized findings. When the external LLM provider was unavailable, the system used "
            "deterministic local fallback logic to keep the workflow operational."
        ),
        comparative_analysis=analysis,
        conclusion=(
            "The available evidence should be reviewed against domain-specific goals, but the current "
            "workflow provides a stable baseline for exploration, summarization, and iterative refinement."
        ),
        key_findings=key_findings,
        references=reference_list,
    )

    return report.model_dump(exclude_none=True)


def generate_chat_reply(user_message: str) -> str:
    lowered = user_message.strip().lower()

    if not lowered:
        return "Ask a research or planning question and I will help you break it down."

    if "help" in lowered:
        return (
            "I can help with research planning, summarization, trade-off analysis, and turning a topic "
            "into a structured report."
        )

    if "research" in lowered or "report" in lowered:
        return (
            "Start by defining the question, desired outcome, constraints, and evidence sources. Then compare "
            "alternatives, summarize trade-offs, and turn the findings into recommendations."
        )

    return (
        f"Here is a practical way to approach '{user_message.strip()}': define the goal, gather a few reliable "
        "sources, compare trade-offs, and write down the decision criteria before choosing a direction."
    )