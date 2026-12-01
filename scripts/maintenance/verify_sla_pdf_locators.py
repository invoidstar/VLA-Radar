"""Check curated locators against the text layer of the public, versioned SLA PDF."""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

def normalize(text):
    text = unicodedata.normalize("NFKC", text).casefold()
    text = re.sub(r"(?<=\w)-\s*\n\s*(?=\w)", "", text)
    return " ".join(re.findall(r"[a-z0-9]+", text))

def main():
    source = Path(sys.argv[1])
    raw = subprocess.check_output(["pdftotext", "-layout", str(source), "-"])
    pages = raw.decode("utf-8").rstrip("\f\n").split("\f")
    if len(pages) != 31:
        raise ValueError(f"Unexpected PDF page count: {len(pages)}")
    page_text = [" " + normalize(page) + " " for page in pages]
    data = json.loads(Path("catalog/close-readings/p148.json").read_text())
    for section in data["sections"]:
        for unit in section["units"]:
            page = unit["pdfPage"]
            keys = [normalize(k["text"]) for k in unit["englishKeywords"]]
            matches = [[i + 1 for i, text in enumerate(page_text) if f" {key} " in text] for key in keys]
            on_page = [key for key, found in zip(keys, matches) if page in found]
            distinctive = [key for key, found in zip(keys, matches) if found == [page]]
            print(json.dumps(dict(unit=unit["id"], page=page, matched=on_page,
                                  uniqueToPage=distinctive, totalKeys=len(keys))))
if __name__ == "__main__":
    main()
