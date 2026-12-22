"""Project manually selected primary SR reports from canonical paper evidence.

No inferred means, automatic promotion, best-of sweeps or per-paper boards.
Each reviewed source ID explicitly names its published overall SR column.
"""
import json
import math
import re
from pathlib import Path

# Spelling differences apply only to optional breakdowns, never to the ranking.
ALIASES = {
    "RoboTwin": {"Random": ["Randomized"]},
    "RoboDojo": {"Long-Horizon": ["Long Horizon"]},
    "SimplerEnv": {
        "Spoon": ["Put spoon", "Spoon on towel"],
        "Carrot": ["Put carrot", "Carrot on plate"],
        "Cube": ["Stack cube", "Stack block"],
        "Eggplant": ["Put eggplant", "Eggplant in basket"],
    },
}


def percentage(value):
    return type(value) in (int, float) and math.isfinite(value) and 0 <= value <= 100


def project(config, tracks, results):
    boards = config["boards"]
    if config["schemaVersion"] != 1 or not 1 <= len(boards) <= 10:
        raise ValueError("Choose one to ten SR boards")
    sources = {t["id"]: t for t in tracks}
    reports = {r["id"]: r for r in results}
    replaced = {r["supersedes"] for r in results if r["evidence"] == "checked" and r["supersedes"]}
    published, used = {}, set()
    for spec in boards:
        dataset = spec["dataset"]
        sid = "sr-" + re.sub(r"[^a-z0-9]+", "-", dataset.lower()).strip("-")
        columns = ["SR", *spec["breakdown"]]
        if sid in published or not spec["scope"] or len(set(columns)) != len(columns):
            raise ValueError("Repeated or invalid SR board: " + dataset)
        rows, models = [], set()
        for rid, key in spec["records"].items():
            r = reports.get(rid)
            if not r or rid in replaced or rid in used or r["evidence"] != "checked":
                raise ValueError("Missing, duplicate or inactive SR report: " + rid)
            t = sources[r["trackId"]]
            if (t["dataset"] != dataset or r["attribution"] != "author-reported"
                    or r["sourceClass"] != "paper-reported" or r["displayTier"] in {"sweep", "reference"}
                    or t.get("columnUnits", {}).get(key, t["unit"]) != "percent"
                    or t.get("columnDirections", {}).get(key, t["direction"]) != "higher"
                    or key not in {"Average", "Overall", "Total", "WidowX VM"}
                    or not percentage(r["values"].get(key))):
                raise ValueError("Not a primary, directly reported success rate: " + rid)
            name = r["method"].strip().casefold()
            if name in models:
                raise ValueError("Duplicate model in one SR board: " + rid)
            values = {"SR": r["values"][key]}
            for column in columns[1:]:
                keys = [column, *ALIASES.get(dataset, {}).get(column, [])]
                found = [r["values"][k] for k in keys if r["values"].get(k) is not None]
                if len(found) > 1 or (found and not percentage(found[0])):
                    raise ValueError("Ambiguous SR breakdown: " + rid)
                values[column] = found[0] if found else None
            used.add(rid)
            models.add(name)
            rows.append({**r, "values": values, "settingId": sid, "sourceColumn": key})
        if len({r["paperId"] for r in rows}) < 2:
            raise ValueError("SR comparison needs at least two reporting papers: " + dataset)
        rows.sort(key=lambda r: (-r["values"]["SR"], r["method"].casefold(), r["id"]))
        for i, row in enumerate(rows):
            row["rank"] = rows[i-1]["rank"] if i and row["values"]["SR"] == rows[i-1]["values"]["SR"] else i + 1
        board = dict(id=sid, dataset=dataset, name=dataset+" · "+spec["scope"], scope=spec["scope"],
                     unit="percent", direction="higher", metric="SR", columns=columns,
                     trackIds=sorted({r["trackId"] for r in rows}), resultCount=len(rows))
        published[sid] = (board, rows)
    return list(published.values())


def outputs(root, updated, tracks, results, out, hashed):
    config = json.loads((Path(root)/"catalog/sr-leaderboards.json").read_text(encoding="utf-8"))
    boards = project(config, tracks, results)
    index, rows = [], []
    for spec, selected in boards:
        path = hashed("data/settings/"+spec["id"],
                      dict(schemaVersion=1, settingId=spec["id"], results=selected), out)
        index.append({**spec, "resultUrl": path})
        rows.extend(selected)
    meta = dict(schemaVersion=1, updatedAt=updated, settingCount=len(index), resultCount=len(rows))
    url = hashed("data/board-index", {**meta, "settings": index}, out)
    return url, {**meta, "settings": [s for s, _ in boards], "results": rows}
