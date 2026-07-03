import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = (os.getenv("OPENAI_API_KEY") or "").strip()
GROQ_API_KEY = (os.getenv("GROQ_API_KEY") or "").strip()
OPENAI_DEFAULT_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
GROQ_DEFAULT_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
DEFAULT_PROVIDER = (os.getenv("DEFAULT_LLM_PROVIDER") or "openai").strip().lower()


def _parse_models(value: str, fallback: list[str]) -> list[str]:
	models = [item.strip() for item in value.split(",") if item.strip()]
	return models or fallback


OPENAI_MODELS = _parse_models(
	os.getenv("OPENAI_MODELS", ""),
	[OPENAI_DEFAULT_MODEL, "gpt-4.1-mini", "gpt-4o"],
)

GROQ_MODELS = _parse_models(
	os.getenv("GROQ_MODELS", ""),
	[GROQ_DEFAULT_MODEL, "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
)


def has_openai_key() -> bool:
	return bool(OPENAI_API_KEY)


def has_groq_key() -> bool:
	return bool(GROQ_API_KEY)