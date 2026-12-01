import json
import re
import urllib.request

dois = {"p044":"10.1109/LRA.2026.3692345","p048":"10.1109/LRA.2022.3180108","p059":"10.1109/ICRA57147.2024.10611477","p068":"10.15607/RSS.2025.XXI.011","p079":"10.15607/RSS.2024.XX.050","p094":"10.1109/ICRA55743.2025.11127809"}
for pid, doi in dois.items():
    try:
        with urllib.request.urlopen("https://api.crossref.org/works/" + doi, timeout=20) as response:
            work = json.load(response)["message"]
        keys = ["title","published","published-print","published-online","issued","event","volume","issue","page"]
        print("RECORD",pid,json.dumps({k:work[k] for k in keys if k in work},ensure_ascii=False),flush=True)
        link=work.get("resource",{}).get("primary",{}).get("URL","")
        if "ieee" in link:
            req=urllib.request.Request(link.replace("http://","https://"),headers={"User-Agent":"Mozilla/5.0"})
            with urllib.request.urlopen(req,timeout=15) as response:
                html=response.read(1600000).decode(errors="replace")
            print("PUBLISHER",pid,re.findall(r'"(?:dateOfPublication|publicationDate|dateAddedToXplore|dateOfCurrentVersion)"\s*:\s*"[^"]+"', html)[:12],flush=True)
    except Exception as e:
        print("SOURCE_LIMIT",pid,str(e),flush=True)
