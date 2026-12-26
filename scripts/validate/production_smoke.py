"""Post-deploy Pages smoke: confirm current hashed assets and representative deep links."""
from __future__ import annotations
import argparse,hashlib,json,re,time
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request,urlopen

ROOT=Path(__file__).resolve().parents[2]

def fetch(url:str)->str:
    req=Request(url,headers={'User-Agent':'VLA-Radar-production-smoke/1.0','Cache-Control':'no-cache'})
    with urlopen(req,timeout=20) as r:
        if r.status!=200: raise RuntimeError(f'{url}: HTTP {r.status}')
        return r.read().decode('utf-8')

def main(base:str):
    base=base.rstrip('/')+'/'
    expected=hashlib.sha256((ROOT/'site/js/core/math.js').read_text(encoding='utf-8').encode('utf-8')).hexdigest()[:12]
    wanted=f'math.js?v={expected}'
    source=(ROOT/'site/index.html').read_text(encoding='utf-8')
    title=re.search(r'<title>VLA Research Radar · [^<]+</title>',source)
    assert title, 'Missing VLA Radar title in site/index.html'
    last=''
    for _ in range(8):
        try:
            html=fetch(base);last=html
            if wanted in html and title.group() in html: break
        except Exception as exc:
            last=str(exc)
        time.sleep(4)
    else:
        raise SystemExit(f'Pages did not expose current title and math asset: expected {title.group()} and {wanted}; last={last[:300]!r}')
    assert 'data-view="news"' not in html and 'data-view="timeline"' not in html and 'data-view="updates"' not in html and 'id="filter-code"' in html
    actual=json.loads(fetch(base+'data/library.json'))
    library=json.loads((ROOT/'data/library.json').read_text(encoding='utf-8'))
    assert actual == library, 'Live library differs from the published commit'
    refs=re.findall(r'(?:src|href)="([^"]+\.(?:js|css)\?v=[0-9a-f]{12})"',html)
    assert len(refs)>=10,refs
    math=fetch(urljoin(base,wanted))
    assert 'RadarMath' in math and 'renderParagraphs' in math
    deep=fetch(base+'?view=reader&paper=p001')
    assert wanted in deep and 'id="reader-section"' in deep
    close=fetch(base+'close-reading/p148/')
    assert 'id="original-html"' in close and '<iframe' not in close
    assert 'id="original-panel"' in close and 'id="original-html"' in close and 'id="original-html-file"' in close and 'id="source-toggle"' in close
    assert re.search(r'reader\.js\?v=[0-9a-f]{12}',close), 'missing versioned original-paper reader'
    report=fetch(base+'close-reading/p220/')
    assert 'id="original-panel"' in report and 'reader.js?v=' in report
    model_data=json.loads(fetch(base+json.loads(fetch(base+actual['boardIndexUrl']))['modelIndexUrl']))
    assert model_data['models']['robotwin2']['PICA-WAM']['team']=='上海交通大学'
    original=json.loads(fetch(base+'data/close-readings/p148.json'))
    assert original['paperId']=='p148' and original['pdfUrl'].startswith('https://arxiv.org/pdf/2611.08373v1')
    print(f'PASS production Pages smoke: {len(refs)} hashed assets; MathML, reader deep link, close-reading HTML source, in-browser import and page assets.')

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--base',required=True);args=ap.parse_args();main(args.base)
