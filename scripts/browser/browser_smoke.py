import sys as _sys
from pathlib import Path as _Path
_SCRIPT_ROOT=_Path(__file__).resolve().parents[1]
for _name in ('build','validate','browser','maintenance','discovery','migrations'):
    _candidate=str(_SCRIPT_ROOT/_name)
    if _candidate not in _sys.path:_sys.path.insert(0,_candidate)
import json,subprocess,time,socket
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
PUBLIC_ROOT=Path('/tmp/vla-radar-public')
subprocess.run(['python',str(root/'scripts/build/stage_site.py'),'--output',str(PUBLIC_ROOT)],check=True)
import os,shutil
out=Path(os.environ.get('RADAR_SMOKE_OUTPUT','/tmp/radar-browser'));out.mkdir(parents=True,exist_ok=True)
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1'],cwd=PUBLIC_ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':1000});errors=[];requests=[];console=[];failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  page.on('console',lambda m:console.append({'type':m.type,'text':m.text}))
  page.on('requestfailed',lambda r:failed.append({'url':r.url,'failure':r.failure}))
  page.goto(f'http://127.0.0.1:{port}/',wait_until='networkidle')
  # Network idleness alone is not a guarantee that async app initialization finished.
  # Keep the exact first-page and lazy-loading assertions; fail with useful evidence.
  try:
   page.wait_for_function('Boolean(window.RadarTest)',timeout=15000)
   assert page.locator('.paper-card').count()==12
  except Exception:
   diagnostic={'status':'failure','stage':'initial-render','cards':page.locator('.paper-card').count(),'errors':errors,'console':console,'failedRequests':failed,'requests':requests,'body':page.locator('body').inner_text()[:12000]}
   (out/'initial-failure.json').write_text(json.dumps(diagnostic,ensure_ascii=False,indent=2));print(json.dumps(diagnostic,ensure_ascii=False),flush=True)
   page.screenshot(path=str(out/'initial-failure.png'),full_page=True)
   raise
  # Native MathML must render in the real browser without external CDN/font requests.
  math_source=r'inline $a_t = \\frac{\\Delta x}{\\Delta t}$ and display \\[L=\\sum_{t=1}^{T}\\lVert a_t-\\hat{a}_t\\rVert^2\\]'
  math_audit=page.evaluate("""(source) => {
    const host=document.createElement('div');
    host.id='math-smoke';
    host.style.width='320px';
    host.innerHTML=window.RadarMath.renderText(source);
    document.body.appendChild(host);
    const inline=host.querySelector('.math-inline math'),display=host.querySelector('.math-display math');
    const displayWrap=host.querySelector('.math-display');
    return {
      mathCount:host.querySelectorAll('math').length,
      inlineWidth:inline?.getBoundingClientRect().width||0,
      displayWidth:display?.getBoundingClientRect().width||0,
      displayOverflow:getComputedStyle(displayWrap).overflowX,
      rawDollar:host.textContent.includes('$a_t'),
      rawDelimiter:host.textContent.includes('\\\\['),
      pageOverflow:document.documentElement.scrollWidth>innerWidth+1
    };
  }""",math_source)
  assert math_audit['mathCount']==2,math_audit
  assert math_audit['inlineWidth']>0 and math_audit['displayWidth']>0,math_audit
  assert math_audit['displayOverflow']=='auto',math_audit
  assert not math_audit['rawDollar'] and not math_audit['rawDelimiter'],math_audit
  assert not math_audit['pageOverflow'],math_audit
  page.locator('#math-smoke').evaluate('(el)=>el.remove()')
  assert not any('search-index.' in u or 'board-index.' in u or '/details/' in u or '/reproducibility/' in u for u in requests), requests
  # Search intent warms the index before typing, without requesting it at startup.
  page.locator('#search').focus()
  page.wait_for_timeout(700)
  assert any('search-index.' in u for u in requests), 'Search focus did not warm the full-text index'
  # Detail must not wait for a slow/blocked independent reproducibility shard.
  isolated=browser.new_page(viewport={'width':1100,'height':850})
  isolated.goto(f'http://127.0.0.1:{port}/',wait_until='networkidle')
  isolated.wait_for_selector('.paper-card')
  isolated.evaluate("""() => {
    const original=window.RadarRuntime.loadJson;
    window.RadarRuntime.loadJson=path=>path.includes('/reproducibility/')
      ? new Promise(()=>{}) : original(path);
  }""")
  isolated.locator('.detail-btn').first.click()
  isolated.wait_for_selector('.note-section',timeout=8000)
  assert isolated.locator('.note-section').count()>=8, 'Paper note was blocked by pending resource metadata'
  isolated.close()
  # Official resources are separate from evidence: render only when verified and never add placeholders.
  page.locator('#search').fill('OpenVLA');page.wait_for_timeout(900)
  openvla=page.locator('[data-paper="p064"]').first;assert openvla.count()==1
  card=openvla.locator('xpath=ancestor::article[contains(@class,"paper-card")]')
  assert card.locator('.paper-resource.project').count()==1 and card.locator('.paper-resource.code').count()==1
  assert 'openvla.github.io' in card.locator('.paper-resource.project').get_attribute('href')
  assert 'github.com/openvla/openvla' in card.locator('.paper-resource.code').get_attribute('href')
  card.locator('.detail-btn').click();page.wait_for_selector('.note-section')
  assert page.locator('#paper-detail .paper-resources .paper-resource').count()==2
  # Verified paper lineage/series is rendered from catalog/relations.json, not inferred in-browser.
  assert page.locator('#paper-detail .relation-section').count()==1
  assert 'Follow-up' in page.locator('#paper-detail .relation-section').inner_text()
  assert 'Same Series · OpenVLA' in page.locator('#paper-detail .relation-section').inner_text()
  assert page.locator('#paper-detail .relation-section [data-paper="p069"]').count()>=1
  # Reproducibility Card distinguishes an official link from audited release completeness.
  assert page.locator('#paper-detail .reproducibility-card').count()==1
  assert any('/data/reproducibility/p064.json' in u for u in requests),requests
  assert '深度逐维审计' in page.locator('#paper-detail .repro-heading').inner_text()
  assert '可用' in page.locator('#paper-detail [data-repro-dim="weights"]').inner_text()
  assert '部分开放' in page.locator('#paper-detail [data-repro-dim="license"]').inner_text()
  assert page.locator('#paper-detail [data-repro-dim="weights"] a').count()>=1
  for link in page.locator('#paper-detail .paper-resources .paper-resource').all():
   assert link.get_attribute('target')=='_blank' and 'noopener' in (link.get_attribute('rel') or '')
  page.locator('#paper-detail [data-focus="p064"]').click();page.wait_for_selector('.reader-title-tools')
  assert page.locator('.reader-title-tools a',has_text='项目主页').count()==1
  assert page.locator('.reader-title-tools a',has_text='开源代码').count()==1
  page.locator('.reader-toolbar [data-view="papers"]').click();page.wait_for_selector('#search');page.wait_for_timeout(250)
  page.locator('#search').fill('Qwen-RobotManip');page.wait_for_timeout(900)
  qwen=page.locator('[data-paper="p114"]').first;assert qwen.count()==1
  qwen.locator('xpath=ancestor::article[contains(@class,"paper-card")]').locator('.detail-btn').click();page.wait_for_selector('.note-section')
  assert '未开放' in page.locator('#paper-detail [data-repro-dim="weights"]').inner_text()
  assert '部分开放' in page.locator('#paper-detail [data-repro-dim="code"]').inner_text()
  assert page.locator('#paper-detail [data-repro-dim="weights"] .repro-evidence').count()==1
  assert page.locator('#paper-detail [data-repro-dim="weights"] a:not(.repro-evidence)').count()==0
  page.keyboard.press('Escape');page.wait_for_timeout(150)
  page.locator('#search').fill('In-Context VLA');page.wait_for_timeout(900)
  nores=page.locator('[data-paper="p006"]').first;assert nores.count()==1
  nores_card=nores.locator('xpath=ancestor::article[contains(@class,"paper-card")]')
  assert nores_card.locator('.paper-resources').count()==0
  nores_card.locator('.detail-btn').click();page.wait_for_selector('.note-section')
  assert '基础官方资源核验' in page.locator('#paper-detail .repro-heading').inner_text()
  assert '未核验' in page.locator('#paper-detail [data-repro-dim="weights"]').inner_text()
  assert any('/data/reproducibility/p006.json' in u for u in requests),requests
  page.keyboard.press('Escape');page.wait_for_timeout(150)
  page.locator('#search').fill('LIBERO');page.wait_for_timeout(900)
  assert any('search-index.' in u for u in requests)
  assert page.locator('.paper-card').count()>0
  page.locator('[data-paper="p001"]').first.click() if page.locator('[data-paper="p001"]').count() else page.locator('.detail-btn').first.click()
  page.wait_for_selector('.note-section')
  assert page.locator('.note-section').count()>=8
  page.locator('[data-note-tab="life"]').click();assert page.locator('#paper-detail #panel-life .life-grid').is_visible()
  page.locator('[data-note-tab="results"]').click();page.wait_for_timeout(300)
  page.keyboard.press('Escape');page.locator('.nav-link[data-view="leaderboards"]').click()
  try:
   page.wait_for_selector('.sr-board[data-dataset="LIBERO"] #bf-plot [data-report]',timeout=12000)
  except Exception:
   diagnostic={'status':'failure','stage':'benchmark-sr-render','url':page.url,'errors':errors,'console':console[-30:],'failedRequests':failed[-30:],'body':page.locator('body').inner_text()[:12000]}
   (out/'benchmark-setting-failure.json').write_text(json.dumps(diagnostic,ensure_ascii=False,indent=2));print(json.dumps(diagnostic,ensure_ascii=False),flush=True)
   page.screenshot(path=str(out/'benchmark-setting-failure.png'),full_page=True)
   raise
  assert page.locator('.sr-board').count()==1
  assert page.locator('#bf-plot [data-report]').count()==10
  datasets=page.locator('[data-setting-dataset]').evaluate_all('(els)=>els.map(el=>el.dataset.settingDataset)')
  assert 2<=len(datasets)<=10 and len(datasets)==len(set(datasets)),datasets
  page.locator('[data-setting-dataset="RoboTwin"]').click()
  page.wait_for_selector('.sr-board[data-dataset="RoboTwin"] #bf-plot [data-report]')
  page.wait_for_function('new URLSearchParams(location.search).get("dataset")==="RoboTwin"')
  assert page.locator('.sr-board').count()==1
  assert page.locator('#setting-select, .setting-advanced-link, #lb-track').count()==0
  page.screenshot(path=str(out/'desktop.png'),full_page=False)
  assert not any('/data/leaderboards.json' in u for u in requests),requests
  page.locator('.nav-link[data-view="papers"]').click();page.wait_for_timeout(200)
  # Clear and test saved state persistence across a real HTTP reload.
  page.locator('#search').fill('');page.wait_for_timeout(300)
  page.locator('.paper-card [data-save]').first.click();saved=page.evaluate('localStorage.getItem("vla-radar.reading.v1")');assert saved and 'true' in saved
  page.reload(wait_until='networkidle');assert page.evaluate('localStorage.getItem("vla-radar.reading.v1")')==saved
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(450);page.evaluate('window.scrollTo(0,0)')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  page.screenshot(path=str(out/'mobile.png'),full_page=False)
  assert not errors, errors
  (out/'audit.json').write_text(json.dumps({'status':'pass','tests':['HTTP initial lazy-load boundary','native MathML formula rendering','search worker index loading','official project/code resources and absent-placeholder behavior','verified paper lineage and same-series rendering','full reproducibility coverage with deep/baseline lazy cards and explicit unavailable weights','8-section notes','lifecycle tab','paper results tab','one primary SR board per dataset','LIBERO to RoboTwin switching','no full-board download','localStorage reload persistence','mobile overflow','no uncaught JS errors'],'errors':errors,'requestCount':len(requests),'environment':'local Chromium 1440x1000 and 390x844; not production or real mobile hardware'},indent=2))
  print('PASS browser HTTP integration, persistence, lazy-loading, worker search and mobile overflow')
  browser.close()
finally:server.terminate();server.wait()
