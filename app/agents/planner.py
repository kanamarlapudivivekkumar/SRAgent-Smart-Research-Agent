from app.services.fallback_service import create_fallback_topics
from app.services.llm_service import extract_text_content, get_client, llm_enabled

EXPECTED_TOPICS = 5


def create_research_plan(
    question: str,
    provider: str | None = None,
    model: str | None = None,
    fallback_stages: list[str] | None = None,
):
    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    if not llm_enabled(provider):
        if fallback_stages is not None:
            fallback_stages.append("planning")
        return create_fallback_topics(question)

    try:
        client = get_client(provider or "openai")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a research planner.\n"
                        "Return EXACTLY 5 short research topics.\n"
                        "Each topic must be on a new line.\n"
                        "No numbering. No explanations. No extra text."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Research Question: {question}"
                }
            ],
        )

        plan_text = extract_text_content(response.choices[0].message)

        # Split safely
        topics = [
            line.strip("-•1234567890. ").strip()
            for line in plan_text.split("\n")
            if line.strip()
        ]

        # Enforce exactly 5 topics
        if len(topics) != EXPECTED_TOPICS:
            raise RuntimeError(
                f"Expected {EXPECTED_TOPICS} topics, got {len(topics)}"
            )

        return topics

    except Exception:
        if fallback_stages is not None:
            fallback_stages.append("planning")
        return create_fallback_topics(question)