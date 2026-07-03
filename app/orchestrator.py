from app.agents.planner import create_research_plan
from app.agents.web_researcher import research_with_sources
from app.agents.analyzer import analyze_notes
from app.agents.writer import generate_report
from app.services.llm_service import resolve_provider_context


def run_research_pipeline(
    question: str,
    provider: str | None = None,
    model: str | None = None,
    max_sources: int = 5,
):
    provider_context = resolve_provider_context(provider, model)
    fallback_stages: list[str] = []

    topics = create_research_plan(
        question,
        provider=provider_context["provider"],
        model=provider_context["model"],
        fallback_stages=fallback_stages,
    )

    all_notes = []
    all_refs = []

    for topic in topics:
        if topic.strip():
            notes, refs = research_with_sources(topic, max_articles=max_sources)
            all_notes.append(notes)
            all_refs.extend(refs)

    combined_notes = "\n".join(all_notes)

    analysis = analyze_notes(
        combined_notes,
        provider=provider_context["provider"],
        model=provider_context["model"],
        fallback_stages=fallback_stages,
    )

    report = generate_report(
        question,
        analysis,
        all_refs,
        provider=provider_context["provider"],
        model=provider_context["model"],
        fallback_stages=fallback_stages,
    )

    return {
        "report": report,
        "meta": {
            "provider": provider_context["provider"],
            "model": provider_context["model"],
            "requested_provider": provider_context["requested_provider"],
            "requested_model": provider_context["requested_model"],
            "provider_available": provider_context["provider_available"],
            "fallback_reason": provider_context["fallback_reason"],
            "fallback_used": bool(fallback_stages) or not provider_context["provider_available"],
            "fallback_stages": sorted(set(fallback_stages)),
            "topics": topics,
            "source_count": len(dict.fromkeys(all_refs)),
            "max_sources": max_sources,
        },
    }