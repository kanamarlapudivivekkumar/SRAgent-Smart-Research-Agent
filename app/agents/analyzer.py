from app.services.fallback_service import analyze_notes_locally
from app.services.llm_service import extract_text_content, get_client, llm_enabled

SYSTEM_PROMPT = (
    "You are a professional research analyst. "
    "Extract key insights, trends, comparisons, and important conclusions clearly."
)

def analyze_notes(
    notes: str,
    provider: str | None = None,
    model: str | None = None,
    fallback_stages: list[str] | None = None,
):

    # Validate input safely
    if not notes or not notes.strip():
        return "No research notes available to analyze."

    if not llm_enabled(provider):
        if fallback_stages is not None:
            fallback_stages.append("analysis")
        return analyze_notes_locally(notes)

    try:
        client = get_client(provider or "openai")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": (
                        "Analyze the following research notes and extract insights:\n\n"
                        f"{notes}"
                    ),
                },
            ],
        )

        # Safety check
        if not response.choices:
            raise RuntimeError("Empty response from model")

        content = extract_text_content(response.choices[0].message)

        return content

    except Exception:
        if fallback_stages is not None:
            fallback_stages.append("analysis")
        return analyze_notes_locally(notes)