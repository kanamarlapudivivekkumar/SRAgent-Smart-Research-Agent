from app.chat_memory import get_history, save_message
from app.services.fallback_service import generate_chat_reply
from app.services.llm_service import extract_text_content, get_client, llm_enabled

SYSTEM_MESSAGE = {
    "role": "system",
    "content": "You are an intelligent research assistant."
}

MAX_HISTORY_MESSAGES = 20  # prevents token overflow


def chat_with_agent(
    session_id: str,
    user_message: str,
    provider: str | None = None,
    model: str | None = None,
    fallback_stages: list[str] | None = None,
):

    # Save user message
    save_message(session_id, "user", user_message)

    # Load history safely
    messages = get_history(session_id) or []

    # Ensure system message exists only once
    if not messages or messages[0].get("role") != "system":
        messages.insert(0, SYSTEM_MESSAGE)

    # Limit history size (keep latest messages)
    if len(messages) > MAX_HISTORY_MESSAGES:
        messages = [messages[0]] + messages[-MAX_HISTORY_MESSAGES:]

    if not llm_enabled(provider):
        reply = generate_chat_reply(user_message)
        save_message(session_id, "assistant", reply)
        if fallback_stages is not None:
            fallback_stages.append("chat")
        return reply

    try:
        client = get_client(provider or "openai")
        response = client.chat.completions.create(
            model=model,
            messages=messages
        )

        reply = extract_text_content(response.choices[0].message)

        # Save assistant reply
        save_message(session_id, "assistant", reply)

        return reply

    except Exception:
        reply = generate_chat_reply(user_message)
        save_message(session_id, "assistant", reply)
        if fallback_stages is not None:
            fallback_stages.append("chat")
        return reply