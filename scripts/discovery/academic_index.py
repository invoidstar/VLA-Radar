"""Read one academic-index snapshot on request. No writes or editorial decisions."""
import argparse
import json
from urllib.parse import urlencode

from discovery_coverage import day, require
from http_public import fetch


def read_page(url):
    body, _, _ = fetch(url, attempts=1, accept="application/json", timeout=30)
    return json.loads(body)


def collect(start, end, request=read_page, page_limit=30):
    """Try independent providers in order. Keep partial pages separate from successes."""
    require(day(start) <= day(end), "Reversed search window")
    attempts = []
    for provider in ("OpenAlex", "Semantic Scholar"):
        pages, rows, seen, tokens = [], [], set(), set()
        result = dict(provider=provider, queries=pages, records=rows, status="blocked")
        attempts.append(result)
        total = token = None
        try:
            for page in range(1, page_limit + 1):
                if provider == "OpenAlex":
                    url = "https://api.openalex.org/works?" + urlencode({
                        "filter": f"from_publication_date:{start},to_publication_date:{end},title.search:vision-language-action",
                        "per_page": 100, "page": page, "select": "id,display_name,doi,publication_date",
                    })
                else:
                    params = {"query": '"vision-language-action"', "publicationDateOrYear": f"{start}:{end}",
                              "fields": "title,publicationDate,externalIds"}
                    if token:
                        params["token"] = token
                    url = "https://api.semanticscholar.org/graph/v1/paper/search/bulk?" + urlencode(params)
                pages.append(url)
                response = request(url)
                require(isinstance(response, dict), "Invalid page")
                if provider == "OpenAlex":
                    meta = response["meta"]
                    require(isinstance(meta, dict) and meta["page"] == page, "Unexpected page")
                    count, batch = meta["count"], response["results"]
                    id_key, title_key = "id", "display_name"
                else:
                    count, batch = response["total"], response["data"]
                    token = response.get("token")
                    id_key, title_key = "paperId", "title"
                require(type(count) is int and count >= 0 and isinstance(batch, list), "Invalid result count")
                require(total is None or count == total, "Index changed during retrieval")
                total = result["reportedTotal"] = count
                for row in batch:
                    require(isinstance(row, dict) and isinstance(row.get(id_key), str) and row[id_key]
                            and isinstance(row.get(title_key), str) and row[title_key].strip(), "Missing identity")
                    require(row[id_key] not in seen, "Duplicate ID across pages")
                    seen.add(row[id_key])
                    rows.append(row)
                require(len(rows) <= total, "Count exceeded")
                if len(rows) == total and not token:
                    result["status"] = "success"
                    return attempts
                require(batch, "Empty page before end")
                if provider == "Semantic Scholar":
                    require(token and token not in tokens, "Missing or repeated continuation token")
                    tokens.add(token)
            raise ValueError("Page limit reached. Split the date range.")
        except (OSError, ValueError, KeyError, TypeError) as exc:
            result.update(status="partial" if rows else "blocked", error=str(exc))
    return attempts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--from", dest="start", required=True)
    parser.add_argument("--to", dest="end", required=True)
    args = parser.parse_args()
    attempts = collect(args.start, args.end)
    print(json.dumps(attempts, ensure_ascii=False, indent=2))
    raise SystemExit(0 if attempts[-1]["status"] == "success" else 2)
