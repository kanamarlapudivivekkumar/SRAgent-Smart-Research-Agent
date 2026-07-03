from functools import lru_cache
from typing import Any

from openai import OpenAI

from app.config import (
    DEFAULT_PROVIDER,
    GROQ_API_KEY,
    GROQ_DEFAULT_MODEL,
    GROQ_MODELS,
    OPENAI_API_KEY,
    OPENAI_DEFAULT_MODEL,
    OPENAI_MODELS,
)


class LLMUnavailableError(RuntimeError):
    pass


def _provider_definitions() -> dict[str, dict[str, Any]]:
    return {
        "openai": {
            "label": "OpenAI",
            "api_key": OPENAI_API_KEY,
            "default_model": OPENAI_DEFAULT_MODEL,
            "models": OPENAI_MODELS,
            "base_url": None,
        },
        "groq": {
            "label": "Groq",
            "api_key": GROQ_API_KEY,
            "default_model": GROQ_DEFAULT_MODEL,
            "models": GROQ_MODELS,
            "base_url": "https://api.groq.com/openai/v1",
        },
    }


def get_provider_catalog() -> list[dict[str, Any]]:
    catalog: list[dict[str, Any]] = []
    for provider, definition in _provider_definitions().items():
        catalog.append(
            {
                "provider": provider,
                "label": definition["label"],
                "available": bool(definition["api_key"]),
                "default_model": definition["default_model"],
                "models": definition["models"],
            }
        )
    return catalog


def _catalog_map() -> dict[str, dict[str, Any]]:
    return {item["provider"]: item for item in get_provider_catalog()}


def get_default_provider() -> str:
    catalog = _catalog_map()
    preferred = DEFAULT_PROVIDER if DEFAULT_PROVIDER in catalog else "openai"

    if catalog[preferred]["available"]:
        return preferred

    for provider, definition in catalog.items():
        if definition["available"]:
            return provider

    return preferred


def resolve_provider_context(provider: str | None = None, model: str | None = None) -> dict[str, Any]:
    catalog = _catalog_map()
    requested_provider = (provider or "").strip().lower() or get_default_provider()
    resolved_provider = requested_provider if requested_provider in catalog else get_default_provider()
    fallback_reason = None

    if requested_provider not in catalog:
        fallback_reason = f"Unknown provider '{requested_provider}', using {resolved_provider}."

    if not catalog[resolved_provider]["available"]:
        replacement = next(
            (name for name, item in catalog.items() if item["available"]),
            resolved_provider,
        )
        if replacement != resolved_provider:
            fallback_reason = (
                f"Provider '{resolved_provider}' is not configured, using {replacement}."
            )
            resolved_provider = replacement

    requested_model = (model or "").strip() or None
    resolved_model = requested_model or catalog[resolved_provider]["default_model"]
    allowed_models = catalog[resolved_provider]["models"]

    if resolved_model not in allowed_models:
        fallback_reason = (
            fallback_reason
            or f"Model '{resolved_model}' is not available for provider '{resolved_provider}', using the default model."
        )
        resolved_model = catalog[resolved_provider]["default_model"]

    return {
        "requested_provider": requested_provider,
        "requested_model": requested_model,
        "provider": resolved_provider,
        "model": resolved_model,
        "provider_available": catalog[resolved_provider]["available"],
        "fallback_reason": fallback_reason,
    }


@lru_cache(maxsize=4)
def get_client(provider: str) -> OpenAI:
    definitions = _provider_definitions()
    if provider not in definitions:
        raise LLMUnavailableError(f"Unknown provider '{provider}'.")

    definition = definitions[provider]
    if not definition["api_key"]:
        raise LLMUnavailableError(f"{definition['label']} is not configured.")

    client_kwargs: dict[str, Any] = {"api_key": definition["api_key"]}
    if definition["base_url"]:
        client_kwargs["base_url"] = definition["base_url"]

    return OpenAI(**client_kwargs)


def llm_enabled(provider: str | None = None) -> bool:
    return bool(resolve_provider_context(provider)["provider_available"])


def extract_text_content(message: Any) -> str:
    content = getattr(message, "content", "")
    if isinstance(content, str):
        return content.strip()

    if isinstance(content, list):
        text_parts: list[str] = []
        for item in content:
            if isinstance(item, dict) and item.get("type") == "text":
                text_parts.append(item.get("text", ""))
        return "\n".join(part.strip() for part in text_parts if part).strip()

    return ""