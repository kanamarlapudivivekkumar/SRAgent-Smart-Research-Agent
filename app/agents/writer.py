import json
from app.models.research_schema import ResearchReport
from app.services.fallback_service import generate_report_locally
from app.services.llm_service import extract_text_content, get_client, llm_enabled


def _parse_report_payload(content: str) -> dict:
    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.startswith("json"):
            cleaned = cleaned[4:].strip()

    payload = json.loads(cleaned)
    report = ResearchReport.model_validate(payload)
    return report.model_dump(exclude_none=True)


def generate_report(
    question: str,
    analysis: str,
    references: list,
    provider: str | None = None,
    model: str | None = None,
    fallback_stages: list[str] | None = None,
):
    if not llm_enabled(provider):
        if fallback_stages is not None:
            fallback_stages.append("writing")
        return generate_report_locally(question, analysis, references)

    try:
        client = get_client(provider or "openai")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an academic research writer. "
                        "Create a complete structured research report. "
                        "Respond with valid JSON only. "
                        "Use these keys exactly: title, abstract, introduction, methodology, comparative_analysis, conclusion, key_findings, references."
                    ),
                },
                {
                    "role": "user",
                    "content": f"""
Research Question:
{question}

Analysis:
{analysis}

References:
{json.dumps(references)}
"""
                },
            ],
        )
        return _parse_report_payload(extract_text_content(response.choices[0].message))
    except Exception:
        if fallback_stages is not None:
            fallback_stages.append("writing")
        return generate_report_locally(question, analysis, references)