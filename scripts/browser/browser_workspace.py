"""Real HTTP integration for the public reading workspace, not physical-device benchmarking."""
import sys as _sys
from pathlib import Path as _Path
_SCRIPT_ROOT=_Path(__file__).resolve().parents[1]
for _name in ('build','validate','browser','maintenance','discovery','migrations'):
    _candidate=str(_SCRIPT_ROOT/_name)
    if _candidate not in _sys.path:_sys.path.insert(0,_candidate)
import csv,json,os,shutil,tempfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from stage_site import stage

class StaticFiles(SimpleHTTPRequestHandler):
 # Windows MIME registry entries may not be suitable for browser modules.
 extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.json':'application/json'}
 def log_message(self,*args):pass

def browser_options():
 if os.name=='nt':
  for root in ('ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA'):
   if os.environ.get(root) and (Path(os.environ[root])/'Microsoft/Edge/Application/msedge.exe').is_file():
    return {'channel':'msedge'}
 return {'executable_path':shutil.which('chromium') or shutil.which('google-chrome')}

OUT=Path(os.environ.get('RADAR_WORKSPACE_OUTPUT') or tempfile.mkdtemp(prefix='radar-workspace-'))
OUT.mkdir(parents=True,exist_ok=True)
print('Workspace audit:',OUT)
checks=[];errors=[];requests=[]
def yes(name,value):
 assert value,name
 checks.append(name)
def run(base,PUBLIC_ROOT):
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,**browser_options())
  context=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
  page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  page.goto(base,wait_until='networkidle');page.wait_for_selector('.paper-card')
  yes('startup has 12 cards',page.locator('.paper-card').count()==12)
  yes('optional modules remain lazy',not any('experience.js?' in u or '/data/experience/' in u for u in requests))
  page.screenshot(path=str(OUT/'library.png'))
  papers=json.loads((PUBLIC_ROOT/'data/library.json').read_text(encoding='utf-8'))['papers']
  yes('library defaults to latest publication',page.locator('#sort').input_value()=='newest')
  yes('retired filters and badges removed',not page.locator('#filter-year,#filter-week,#filter-priority,#time-context,#results [data-week],#results .priority').count())
  # Simulate a filter change before the keystroke debounce expires.
  page.evaluate("""() => {
    const input = document.querySelector('#search');
    input.value = 'OpenVLA';
    input.dispatchEvent(new Event('input', {bubbles:true}));
    document.querySelector('#filter-code').click();
  }""")
  page.wait_for_selector('#active-filters [data-clear=q]')
  yes('search survives immediate resource change',page.locator('#search').input_value()=='OpenVLA' and page.locator('#sort').input_value()=='relevance' and page.locator('.paper-card .paper-resource.code').count()==page.locator('.paper-card').count()>0)
  page.locator('#search').press('Escape')
  yes('Escape leaves resource filter active and restores dates',page.locator('#filter-code').get_attribute('aria-pressed')=='true' and not page.locator('#search').input_value() and page.locator('#sort').input_value()=='newest')
  counts=page.locator('#filter-month option[value]:not([value=""])').all_text_contents()
  yes('facet counts cover current result set',sum(int(label.rsplit('(',1)[-1].rstrip(')')) for label in counts)==int(page.locator('#result-count').inner_text().split()[0]))
  latest=max(paper['firstPublished'][:7] for paper in papers if paper.get('firstPublished'))
  expected=sorted((paper['firstPublished'] for paper in papers if (paper.get('firstPublished') or '')[:7]==latest),reverse=True)
  page.goto(base+'?month='+latest+'&year=1999&week=1999-W01&priority=overview&sort=recommended',wait_until='networkidle')
  page.wait_for_selector('.paper-card')
  yes('legacy filters do not narrow a month link',page.locator('#filter-month').input_value()==latest and page.locator('#result-count').inner_text().split()[0]==str(len(expected)))
  with page.expect_download() as dl:page.locator('#export-csv').click()
  with dl.value.path().open(encoding='utf-8-sig',newline='') as file:
   rows=list(csv.DictReader(file))
  yes('filtered CSV preserves month and newest-first dates',[row['首次公开'] for row in rows]==expected and all(row['首发月份']==latest for row in rows))
  yes('filtered CSV drops retired columns',not any(key.startswith(('首发周','首发年份','阅读建议')) for key in rows[0]))
  page.goto(base+'?view=reader&paper=p001',wait_until='networkidle');page.wait_for_selector('.reader-chapter')
  yes('reader direct route has full chapters',page.locator('.reader-chapter').count()>=9)
  page.locator('#reader-font').select_option('20');page.locator('#reader-line').select_option('2.15');page.locator('#reader-theme').select_option('night')
  yes('reader font setting applied',page.locator('#reader-content').evaluate('(el)=>el.style.getPropertyValue("--reader-font")')=='20px')
  page.locator('#reader-theme').select_option('paper');page.locator('[data-reader-jump="read-training"]').click();page.wait_for_timeout(600)
  saved=page.evaluate('JSON.parse(localStorage.getItem("vla-radar.reader.v1"))');yes('per-paper position saved',saved and 'p001' in saved)
  page.reload(wait_until='networkidle');page.wait_for_selector('.reader-chapter');yes('reader preferences persist',page.locator('#reader-font').input_value()=='20')
  page.locator('#reader-status').select_option('reading');yes('existing local reading key preserved','reading' in page.evaluate('localStorage.getItem("vla-radar.reading.v1")'))
  page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(300);page.screenshot(path=str(OUT/'reader-desktop.png'))
  page.locator('[data-reader-export]').first.click();page.wait_for_selector('#workspace-export[open]')
  yes('export dialog has accessible name',page.locator('#workspace-export').get_attribute('aria-labelledby')=='export-title')
  with page.expect_download() as dl:page.locator('#export-md').click()
  download=dl.value;target=OUT/download.suggested_filename;download.save_as(str(target));content=target.read_text(encoding='utf-8')
  yes('markdown retains reading version and body','arXiv 2608.27550' in content and '研究问题' in content)
  yes('markdown does not include private state','vla-radar.reading.v1' not in content)
  page.keyboard.press('Escape');yes('export Escape closes dialog',not page.locator('#workspace-export').evaluate('(d)=>d.open'))
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300);yes('reader mobile no document overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));page.screenshot(path=str(OUT/'reader-mobile.png'))
  page.set_viewport_size({'width':1440,'height':1000})
  page.goto(base+'?view=compare&compare=p001,p069,p051',wait_until='networkidle');page.wait_for_selector('.comparison-table')
  yes('comparison direct link 3 papers',page.locator('.compare-chip').count()==3)
  page.locator('.compare-excerpt').first.locator('summary').click();yes('comparison expandable sourced excerpt',page.locator('.compare-excerpt[open]').count()==1)
  page.screenshot(path=str(OUT/'compare-desktop.png'));page.locator('#compare-differences').check();yes('comparison differences filter remains functional',page.locator('.comparison-table').count()==1)
  page.locator('[data-remove-paper="p051"]').click();page.wait_for_timeout(200);yes('comparison removal persists','p051' not in page.evaluate('localStorage.getItem("vla-radar.compare.v1")'))
  page.locator('#compare-search').fill('PerAct');page.locator('[data-add-paper="p051"]').click();page.wait_for_timeout(200);yes('comparison search add works',page.locator('.compare-chip').count()==3)
  page.set_viewport_size({'width':390,'height':844});yes('comparison overflow remains inside table',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));page.screenshot(path=str(OUT/'compare-mobile.png'));page.set_viewport_size({'width':1440,'height':1000})
  page.goto(base,wait_until='networkidle');page.wait_for_selector('.paper-card')
  for jump in ('month','code','all'):
   stat=page.locator(f'#stats [data-jump="{jump}"]')
   stat.click()
   yes('count matches shortcut '+jump,page.locator('#result-count').inner_text().split()[0]==stat.locator('.stat-number').inner_text())
   if jump=='code':
    yes('code shortcut activates the filter',page.locator('#filter-code').get_attribute('aria-pressed')=='true')
  available=[paper for paper in papers if paper.get('resources',{}).get('code') and paper['codeStatus']=='available']
  page.locator('#filter-code').click()
  yes('filter shows only released code',page.locator('#result-count').inner_text().split()[0]==str(len(available)) and 'resource=code' in page.url)
  page.reload(wait_until='networkidle')
  yes('shared code filter restores marked cards',page.locator('#filter-code').get_attribute('aria-pressed')=='true' and page.locator('.paper-card.has-code .paper-resource.code').count()==min(len(available),12))
  page.locator('#layout-table').click()
  yes('compact rows preserve code links',page.locator('.papers-table .has-code .paper-resource.code').count()==min(len(available),12))
  yes('compact rows omit recommendation and week','阅读建议' not in page.locator('.papers-table thead').inner_text() and not page.locator('.papers-table [data-week],.papers-table .priority').count())
  page.locator('[data-clear="resource"]').click()
  yes('clear code chip resets button and URL',page.locator('#filter-code').get_attribute('aria-pressed')=='false' and 'resource=' not in page.url)
  page.locator('#layout-cards').click()
  page.locator('.detail-btn').first.click()
  page.wait_for_selector('#paper-detail .note-section')
  page.locator('.date-grid summary').click()
  yes('publication details expand in place',page.locator('.date-grid .wide').first.is_visible())
  page.locator('.date-grid summary').click()
  for width in (1440,390):
   page.set_viewport_size({'width':width,'height':844})
   page.locator('#paper-detail .note-toc button').last.click()
   page.wait_for_function("""() => {
     const anchor = [...document.querySelectorAll('#paper-detail [data-note-anchor]')].at(-1);
     const title = document.getElementById(anchor.dataset.noteAnchor).getBoundingClientRect();
     const tabs = document.querySelector('#paper-detail .research-tabs').getBoundingClientRect();
     return title.top>=tabs.bottom-1 && title.top<tabs.bottom+55;
   }""",timeout=5000)
   page.wait_for_timeout(400)
   yes('last note heading stays below pinned tabs '+str(width),page.evaluate("""() => {
     const dialog = document.querySelector('#paper-dialog');
     const top = dialog.querySelector('.dialog-top').getBoundingClientRect();
     const tabs = dialog.querySelector('.research-tabs').getBoundingClientRect();
     const title = [...dialog.querySelectorAll('.note-section h3')].at(-1).getBoundingClientRect();
     return tabs.top>=top.bottom-1 && title.top>=tabs.bottom && title.bottom<dialog.getBoundingClientRect().bottom;
   }"""))
   position=page.locator('#paper-dialog').evaluate('el=>el.scrollTop')
   # Click the visible, pinned controls directly. Locator.click() can recenter a
   # sticky element before pointerdown and move the text we are measuring.
   for tab in ('life','notes'):
    button=page.locator('#tab-'+tab)
    box=button.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    assert button.get_attribute('aria-selected')=='true' and page.locator('#panel-'+tab).is_visible()
   yes('note tab restores scroll position '+str(width),abs(page.locator('#paper-dialog').evaluate('el=>el.scrollTop')-position)<2)
  page.locator('#close-dialog').click()
  page.set_viewport_size({'width':1440,'height':1000})
  page.locator('[data-jump="close-reading"]').click()
  page.wait_for_selector('.close-card')
  page.locator('#close-filter').fill('pi0.5')
  yes('Latin PI matches the Greek paper title',page.locator('.close-card .close-open[href="close-reading/p072/"]').count()==1)
  page.locator('#close-filter').press('Escape')
  page.locator('#close-sort').select_option('earliest')
  page.locator('[data-close-view="list"]').click()
  yes('compact reading index retains every paper',page.locator('#close-list[data-view="list"] .close-card').count()==len(json.loads((PUBLIC_ROOT/'data/library.json').read_text(encoding='utf-8'))['closeReadings']))
  page.locator('#close-filter').fill('no-matching-paper-xyz')
  page.locator('.close-empty button').click()
  yes('empty search recovers and keeps sort',page.locator('#close-sort').input_value()=='earliest' and page.locator('#close-filter').input_value()=='')
  page.goto(base+'?view=topics',wait_until='networkidle');page.wait_for_selector('.heat-cell')
  yes('old topics link resolves to map',page.locator('.nav-link[data-view="coverage"][aria-current="page"]').count()==1)
  page.goto(base+'?view=coverage',wait_until='networkidle');page.wait_for_selector('.heat-cell')
  topics=json.loads((PUBLIC_ROOT/'data/library.json').read_text(encoding='utf-8'))['topics']
  boards=json.loads((PUBLIC_ROOT/'data/leaderboards.json').read_text(encoding='utf-8'))['settings']
  yes('map defaults to main datasets and includes each topic',page.locator('.heat-cell').count()==len(topics)*len(boards) and page.locator('[data-direction]').count()==len(topics))
  page.locator('.heat-cell:not(.heat-0)').first.click();yes('heatmap drilldown contains sourced papers',page.locator('.coverage-paper').count()>0);page.screenshot(path=str(OUT/'coverage-desktop.png'))
  page.locator('#coverage-measure').select_option('results')
  yes('heatmap metric toggles','条评测记录' in page.locator('.heat-cell:not(.heat-0)').first.get_attribute('aria-label'))
  page.locator('[data-range="all"]').click()
  yes('archived datasets remain accessible',page.locator('.heat-cell').count()>=100)
  page.fill('#map-find','RoboTwin')
  yes('dataset search filters columns',page.locator('.heatmap thead th').count()>=2 and page.locator('.heatmap thead th').count()<100)
  page.locator('[data-range="main"]').click()
  page.set_viewport_size({'width':390,'height':844})
  page.wait_for_selector('#map-next')
  yes('heatmap scroll contained on mobile',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  page.screenshot(path=str(OUT/'coverage-mobile.png'))
  page.locator('#map-next').click()
  page.wait_for_function("document.querySelector('.heat-scroll').scrollLeft>1")
  page.locator('#map-prev').click()
  page.wait_for_function("document.querySelector('.heat-scroll').scrollLeft<1")
  page.locator('.heat-cell:not(:disabled)').first.click()
  page.locator('#map-code').click()
  yes('source list has independent code filter',page.locator('#map-code').get_attribute('aria-pressed')=='true')
  page.locator('#map-back').click()
  yes('map restores selected cell focus',page.evaluate("document.activeElement.matches('.heat-cell[aria-pressed=true]')"))
  page.set_viewport_size({'width':1440,'height':1000})
  page.goto(base+'?view=updates',wait_until='networkidle');page.wait_for_selector('.paper-card')
  yes('retired update links resolve to the library',page.locator('.nav-link[data-view="papers"][aria-current="page"]').count()==1 and page.locator('#updates-section').count()==0)
  page.goto(base+'?view=leaderboards&dataset=RoboTwin',wait_until='networkidle')
  overview='.sr-board[data-dataset="RoboTwin"] #bf-plot [data-report]'
  page.wait_for_selector(overview)
  yes('direct link opens RoboTwin success rates','%' in page.locator('#bf-plot svg').text_content())
  page.locator('[data-figure="pair"]').click()
  page.wait_for_selector('#bf-pair select')
  pair=page.locator('#bf-pair select')
  yes('comparison uses two distinct reports',pair.count()==2 and pair.first.input_value()!=pair.last.input_value())
  yes('figure reports the signed difference','A − B' in page.locator('#bf-plot svg').text_content())
  values=[pair.nth(i).input_value() for i in (0,1)]
  page.locator('#bf-swap').click()
  yes('swap preserves both methods',[pair.nth(i).input_value() for i in (0,1)]==values[::-1])
  page.screenshot(path=str(OUT/'chart-desktop.png'))
  page.locator('[data-figure="overview"]').click()
  page.wait_for_selector(overview)
  yes('overview restores the same SR board',not page.locator('#bf-pair').is_visible() and page.locator(overview).count()>=2)
  with page.expect_download() as dl:page.locator('#export-setting-csv').click()
  yes('SR leaderboard CSV download',dl.value.suggested_filename.endswith('.csv'))
  page.goto(base,wait_until='networkidle');page.wait_for_selector('.paper-card');page.locator('.detail-btn').first.click();page.wait_for_selector('.note-section');page.locator('#paper-detail [data-focus]').click();page.wait_for_selector('.reader-chapter');yes('modal to dedicated reader closes modal',not page.locator('#paper-dialog').evaluate('(d)=>d.open'))
  yes('no uncaught JS errors',not errors)
  (OUT/'audit.json').write_text(json.dumps({'status':'pass','checks':checks,'count':len(checks),'errors':errors,'mode':'loopback HTTP, Chromium desktop and emulated mobile viewports','requests':len(requests)},ensure_ascii=False,indent=2),encoding='utf-8')
  print('PASS workspace integration:',len(checks),'checks; real HTTP');browser.close()

try:
 with tempfile.TemporaryDirectory(prefix='vla-radar-public-') as tmp:
  public_root=stage(Path(tmp)/'pages')
  with ThreadingHTTPServer(('127.0.0.1',0),partial(StaticFiles,directory=str(public_root))) as server:
   worker=Thread(target=server.serve_forever,daemon=True)
   worker.start()
   try:
    run(f'http://127.0.0.1:{server.server_port}/',public_root)
   finally:
    server.shutdown()
    worker.join()
except Exception as exc:
 (OUT/'failure.json').write_text(json.dumps({'error':str(exc),'checksPassed':checks,'pageErrors':errors},ensure_ascii=False,indent=2),encoding='utf-8');raise
