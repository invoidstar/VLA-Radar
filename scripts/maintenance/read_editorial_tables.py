import hashlib
import pathlib
import re
import subprocess
import tempfile
import urllib.request

papers = [["p159","2610.18867","v2"],["p157","2611.41634","v1"],["p158","2611.41666","v1"]]
with tempfile.TemporaryDirectory() as temporary:
    for paper_id, arxiv_id, version in papers:
        path = pathlib.Path(temporary, paper_id + ".pdf")
        url = f"https://arxiv.org/pdf/{arxiv_id}{version}"
        urllib.request.urlretrieve(url, path)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        raw = subprocess.check_output(["pdftotext", "-layout", str(path), "-"]).decode()
        print("PAPER", paper_id, url, digest, flush=True)
        for p, page in enumerate(raw.split("\f")[:15], 1):
            lines = page.splitlines()
            for i, line in enumerate(lines):
                if re.match(r"\s*(Table|TABLE)\s+[1-9IVX]+[.: ]", line):
                    print("CAPTION", p, " ".join(line.split())[:180], flush=True)
                    for j in range(max(0, i-12),min(len(lines),i+24)):
                        row=lines[j].strip()
                        if len(re.findall(r'\d+(?:\.\d+)?',row))>=2 and len(row)<230:
                            print("ROW",p," ".join(row.split()),flush=True)
