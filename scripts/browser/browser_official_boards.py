"""Real HTTP checks for separately sourced official and paper rankings."""
from pathlib import Path
from urllib.parse import urlencode
import json
import shutil
import socket
import subprocess
import time

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = Path('/tmp/vla-radar-official-test-site')
OUT = Path('/tmp/radar-official-boards')
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(['python',str(ROOT/'scripts/build/stage_site.py'),'--output',str(PUBLIC)],check=True)
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0))
    port=sock.getsockname()[1]
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1'],
    cwd=PUBLIC,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.3)
base=f'http://127.0.0.1:{port}/'
with (ROOT/'catalog/sr-leaderboards.json').open(encoding='utf-8') as handle:
    selected={b['dataset']:b['records'] for b in json.load(handle)['boards']}
lib=json.loads((PUBLIC/'data/library.json').read_text(encoding='utf-8'))
index=json.loads((PUBLIC/lib['boardIndexUrl']).read_text(encoding='utf-8'))
boards=json.loads((PUBLIC/'data/leaderboards.json').read_text(encoding='utf-8'))
requests=[]
errors=[]
count=0


def check(label,result):
    global count
    assert result,label
    count+=1


def show(page,dataset,**legacy):
    args={'view':'leaderboards','dataset':dataset,**legacy}
    page.goto(base+'?'+urlencode(args),wait_until='networkidle')
    page.wait_for_selector('.sr-board #bf-plot [data-report]')
    current=page.locator('.sr-board').get_attribute('data-dataset')
    if dataset in selected:
        check(f'{dataset} stays on its own board',current==dataset)
    else:
        check(f'{dataset} cannot open an unlisted board',current in selected and current!=dataset)
        check('retired dataset notice tells the reader which board opened',
              current in page.locator('.sr-retired').inner_text())
    check('old URL controls are discarded',page.evaluate(
        "Array.from(new URLSearchParams(location.search).keys()).every(k=>['view','dataset','lbSource'].includes(k))"))
    return current


def verify_board(page,dataset):
    label=dataset+' · '
    scope=next(s for s in index['settings'] if s['dataset']==dataset)
    rows=[r for r in boards['results'] if r['settingId']==scope['id']]
    expected=selected[dataset]
    check(label+'one primary board',page.locator('.sr-board').count()==1 and
          page.locator('.sr-board').get_attribute('data-dataset')==dataset)
    check(label+'only SR in percent ranks the board',scope['metric']=='SR' and
          scope['unit']=='percent' and scope['direction']=='higher')
    check(label+'no official, configuration or case-study controls',not page.locator(
        '.benchmark-official, .official-table, [data-official-model], [data-board-kind], '
        '[data-rows-mode], #setting-select, .setting-advanced-link, #lb-track, #lb-group').count())
    check(label+'all source IDs are explicitly reviewed',
          len(rows)==scope['resultCount']==len(expected) and {r['id'] for r in rows}==set(expected))
    check(label+'all scores are primary author reports',all(
        r['evidence']=='checked' and r['sourceClass']=='paper-reported' and
        r['attribution']=='author-reported' and r['displayTier'] not in ('sweep','reference')
        for r in rows))
    check(label+'no duplicated models',len({r['method'].strip().casefold() for r in rows})==len(rows))
    check(label+'every SR comes from the selected overall column',all(
        r['sourceColumn']==expected[r['id']] and r['values']['SR']==source_sr[r['id']] for r in rows))

    points=page.locator('#bf-plot [data-report]')
    check(label+'overview limits the list to ten reports',points.count()==min(10,len(rows)))
    if len(rows)>10:
        page.locator('#sr-expand').click()
        page.wait_for_function("n=>document.querySelectorAll('#bf-plot [data-report]').length===n",arg=len(rows))
    shown=points.evaluate_all("""els=>els.map(el=>({
        id:el.dataset.report, label:el.getAttribute('aria-label'),
        sr:[...el.querySelectorAll('text')].find(t=>t.textContent.endsWith('%'))?.textContent
    }))""")
    check(label+'expansion contains every selected report and no other rows',
          len(shown)==len(rows) and {r['id'] for r in shown}==set(expected))
    check(label+'displayed percentages match source values in descending order',
          all(r['sr'] is not None and float(r['sr'][:-1])==source_sr[r['id']] for r in shown)
          and [source_sr[r['id']] for r in shown]==sorted((source_sr[i] for i in expected),reverse=True))
    by_id={r['id']:r for r in rows}
    check(label+'accessible labels identify each source model',
          all(by_id[r['id']]['method'] in r['label'] for r in shown))


try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),
            headless=True,args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1440,'height':1000})
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('request',lambda req:requests.append(req.url))
        settings=index['settings']
        check('one SR main board per admitted dataset',
              len(selected)==len(settings)<=10 and {s['dataset'] for s in settings}==set(selected))
        check('no remaining results from old official tables or custom tracks',
              len(boards['results'])==sum(len(rows) for rows in selected.values()))
        source_sr={}
        for records in selected.values():
            for rid,column in records.items():
                source=json.loads((ROOT/'catalog/results'/f'{rid}.json').read_text(encoding='utf-8'))
                source_sr[rid]=source['values'][column]

        show(page,'LIBERO')
        visible=page.locator('[data-setting-dataset]').evaluate_all('(els)=>els.map(el=>el.dataset.settingDataset)')
        check('no tabs for retired datasets',len(visible)==len(selected) and set(visible)==set(selected))
        for dataset in selected:
            if page.locator('.sr-board').get_attribute('data-dataset')!=dataset:
                page.locator(f'[data-setting-dataset="{dataset}"]').click()
                page.wait_for_selector(f'.sr-board[data-dataset="{dataset}"] #bf-plot [data-report]')
            if dataset in ('RoboTwin','RoboDojo'):
                page.locator('[data-scope="paper"]').click()
                page.wait_for_selector('[data-source="paper"] [data-report]')
            verify_board(page,dataset)

        for dataset, modes in [('RoboTwin', [('twin',39),('paper',len(selected['RoboTwin']))]),
                               ('RoboDojo',[('sim',67),('real',14),('agent',8),('gen',67),('task',67),('paper',len(selected['RoboDojo']))])]:
            show(page,dataset)
            for mode,expected in modes:
                page.locator(f'[data-scope="{mode}"]').click()
                page.wait_for_selector(f'[data-source="{mode}"] [data-report]')
                check(mode+' ranking count', page.locator('#bf-desc').inner_text()==str(expected)+' 个模型')
                if expected>10:
                    page.locator('#sr-expand').click()
                check(mode+' reports accessible',page.locator('#bf-plot [data-report]').count()==expected)
                if mode=='twin':
                    check('training style and depth are not filters',
                          not page.locator('[data-filter=lbTrain],[data-filter=lbDepth]').count())
                    check('the raw input flag is visible', '深度' in page.locator('#bf-plot svg').text_content())
                    page.select_option('[data-filter=lbData]',value='C+R')
                    page.wait_for_selector('[data-source="paper"] [data-report]')
                    check('mixed demonstrations select eligible papers', page.input_value('[data-filter=lbData]')=='C+R')
                    page.locator('[data-scope="twin"]').click()
                    page.wait_for_selector('[data-source="twin"] [data-report]')
                    page.select_option('[data-filter=lbTask]',index=1)
                    check('per task uses reported environment',page.input_value('[data-filter=lbDim]')=='Clean')
                if mode in ('agent','sim'):
                    check('unranked submissions kept separate',page.locator('.sr-refs div').count()==(4 if mode=='sim' else 19))
                    page.select_option('[data-filter=lbMetric]',value='sr')
                    check('success rates displayed in percent','%' in page.locator('#bf-plot svg').text_content())
                if mode=='paper' and dataset=='RoboTwin':
                    page.select_option('[data-filter=lbDim]',value='Clean')
                    page.fill('#sr-search','Fast-VLA')
                    check('component reports included',page.locator('#bf-plot [data-report]').count()==1)
                    page.select_option('[data-filter=lbDim]',value='SR')
                    check('no invented overall SR',not page.locator('#bf-plot [data-report]').count())
        check('all three official shards reached',all(any(x['resultUrl'] in url for url in requests)
                                                     for x in index['officialBoards'].values()))
        requests.clear()
        # Links shared before SR-only publication must never load the old snapshots.
        for dataset,params in (
            ('RoboDojo',dict(lbRows='all',lbType='cases',lbMetric='Score',lbOrder='asc')),
            ('RoboDojo real',dict(lbRows='all',lbMetric='Score')),
            ('RoboTwin',dict(lbRows='all',lbBrowse='all',setting='auto:clean-only')),
            ('LIBERO',dict(lbType='cases',lbMetric='Haz-B',lbCols='all')),
        ):
            current=show(page,dataset,**params)
            verify_board(page,current)
        check('old links never fetch official or full leaderboard exports',
              not any('/data/official' in u or '/data/leaderboards.json' in u or '/data/boards/' in u for u in requests))

        for width in (740,390,320):
            page.set_viewport_size({'width':width,'height':850})
            page.wait_for_timeout(120)
            check(f'overview fits at {width}px',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        page.screenshot(path=str(OUT/'sr-mobile.png'))
        page.locator('#bf-plot [data-report]').first.click()
        page.wait_for_selector('dialog#bf-info[open]')
        check('mobile evidence is reachable',page.locator('dialog#bf-info[open] a[href]').first.is_visible())
        page.locator('[data-pair-start]').click()
        page.wait_for_selector('#bf-pair select')
        check('mobile comparison does not widen the page',
              page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        page.screenshot(path=str(OUT/'sr-mobile-compare.png'))
        check('No browser JavaScript errors',not errors)
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
print(f'PASS: {count} SR admission and retired-link HTTP/browser assertions.')
