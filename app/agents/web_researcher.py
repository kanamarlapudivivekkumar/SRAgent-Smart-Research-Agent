from app.services.search_services import search_web
from app.services.extraction_services import extract_article_text

MAX_ARTICLES = 5
MAX_CHARS_PER_ARTICLE = 4000   # prevents LLM token overflow
MIN_CONTENT_LENGTH = 500


def research_with_sources(topic: str, max_articles: int = MAX_ARTICLES):

    urls = search_web(topic) or []

    texts = []
    references = []

    for url in urls[:max_articles]:
        try:
            content = extract_article_text(url)

            # Validate extracted content
            if not content or len(content.strip()) < MIN_CONTENT_LENGTH:
                continue

            # Normalize whitespace + truncate
            content = " ".join(content.split())
            content = content[:MAX_CHARS_PER_ARTICLE]

            texts.append(content)
            references.append(url)

        except Exception as e:
            print(f"[Research Warning] Skipping {url}: {e}")
            continue

    combined_text = "\n\n".join(texts)

    return combined_text, references