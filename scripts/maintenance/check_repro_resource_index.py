"""Inventory evidence in officially linked repositories without executing their code."""
import base64
import concurrent.futures
import json
import os
import re
import urllib.parse
import urllib.request
from pathlib import Path

def get(path):
    req = urllib.request.Request("https://api.github.com/repos/" + path, headers={
        "User-Agent": "VLA-Radar-editorial", "Authorization": "Bearer " + os.environ["GH_TOKEN"]})
    with urllib.request.urlopen(req, timeout=16) as response:
        return json.load(response)

def inspect(job):
    pid, links = job
    url = links.get("code", "")
    match = re.match(r"https://github\.com/([\w.-]+/[\w.-]+)", url)
    item = {"id": pid, "project": links.get("project"), "code": url or None}
    if not match:
        item["outcome"] = "no-official-github-code-link-in-catalog"
        return item
    repo = match.group(1).removesuffix(".git")
    try:
        info = get(repo)
        sha = get(repo + "/commits/" + urllib.parse.quote(info["default_branch"], safe=""))["sha"]
        readme = get(repo + "/readme?ref=" + sha)
        body = base64.b64decode(readme["content"]).decode(errors="replace")
        headers = [m.group(1).strip() for m in re.finditer(r"^#{1,5}\s+(.+)$", body, re.M)]
        item.update(outcome="readable-official-repository", commit=sha,
                    readme=f"https://github.com/{repo}/blob/{sha}/{readme['path']}",
                    license=(info.get("license") or {}).get("spdx_id"), archived=info["archived"])
        categories = {"training": r"train|fine.?tun", "inference": r"inferen|deployment|rollout",
                      "evaluation": r"evaluat|benchmark", "weights": r"checkpoint|pretrained model|model zoo|model weight",
                      "dataset": r"dataset|data preparation"}
        item["headings"] = {k: [h[:85] for h in headers if re.search(pat, h, re.I)][:3]
                           for k, pat in categories.items()}
    except Exception as error:
        item["outcome"] = "unresolved"
        item["reason"] = str(error)[:120]
    return item

resources = json.loads(Path("catalog/resources.json").read_text())["papers"]
records = json.loads(Path("catalog/reproducibility.json").read_text())["papers"]
jobs = [(pid, resources.get(pid, {})) for pid, record in records.items() if record["level"] == "baseline"]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for item in pool.map(inspect, jobs):
        print("AUDIT", json.dumps(item,ensure_ascii=False), flush=True)
