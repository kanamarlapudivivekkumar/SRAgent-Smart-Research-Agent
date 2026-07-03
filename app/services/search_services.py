import requests
from bs4 import BeautifulSoup
from urllib.parse import parse_qs, unquote, urlparse


SEARCH_URL = "https://html.duckduckgo.com/html/"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
    )
}


def _normalize_result_url(url: str) -> str:
    parsed = urlparse(url)

    if parsed.path.startswith("/l/"):
        redirect = parse_qs(parsed.query).get("uddg")
        if redirect:
            return unquote(redirect[0])

    return url

def search_web(query: str):
    try:
        response = requests.get(
            SEARCH_URL,
            params={"q": query},
            headers=HEADERS,
            timeout=15,
        )
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")
        links: list[str] = []
        seen: set[str] = set()

        for anchor in soup.select("a.result__a"):
            href = anchor.get("href", "").strip()
            if not href:
                continue

            normalized = _normalize_result_url(href)
            if not normalized.startswith("http") or normalized in seen:
                continue

            seen.add(normalized)
            links.append(normalized)

            if len(links) >= 5:
                break

        return links
    except requests.RequestException:
        return []