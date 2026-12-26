"""Real HTTP tests of primary success rates, model comparison and evidence exports."""
import sys as _sys
from pathlib import Path as _Path
_SCRIPT_ROOT=_Path(__file__).resolve().parents[1]
for _name in ('build','validate','browser','maintenance','discovery','migrations'):
    _candidate=str(_SCRIPT_ROOT/_name)
    if _candidate not in _sys.path:_sys.path.insert(0,_candidate)
import csv
import json
import os
import re
import shutil
import socket
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_ROOT = Path('/tmp/vla-radar-public')
subprocess.run(['python', str(ROOT/'scripts/build/stage_site.py'), '--output', str(PUBLIC_ROOT)], check=True)
OUT = Path(os.environ.get('RADAR_LEADERBOARD_OUTPUT', '/tmp/radar-leaderboard'))
OUT.mkdir(parents=True, exist_ok=True)
with socket.socket() as s:
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
server = subprocess.Popen(['python', '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=PUBLIC_ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(.3)
base = f'http://127.0.0.1:{port}/'
checks, errors, requests = [], [], []
boards = json.loads((PUBLIC_ROOT/'data/leaderboards.json').read_text(encoding='utf-8'))
lib = json.loads((PUBLIC_ROOT/'data/library.json').read_text(encoding='utf-8'))
index = json.loads((PUBLIC_ROOT/lib['boardIndexUrl']).read_text(encoding='utf-8'))


def yes(name, value):
    assert value, name
    checks.append(name)


def visible_ids(page):
    return page.locator('#bf-plot [data-report]').evaluate_all('(els)=>els.map(el=>el.dataset.report)')


def option_disabled(option):
    # Read native option state directly. A disabled option can have an enabled parent select.
    return option.evaluate("el => el.disabled && el.matches(':disabled')")


def wait_ids(page, ids):
    page.wait_for_function("""ids=>{
        const rows=[...document.querySelectorAll('#bf-plot [data-report]')];
        return ids.length===rows.length && rows.every((el,i)=>el.dataset.report===ids[i]);
    }""",arg=ids)


try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),headless=True,args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':1440,'height':1100},accept_downloads=True)
        page=context.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:requests.append(r.url))
        page.goto(base,wait_until='networkidle');page.wait_for_selector('.paper-card')
        yes('home still has twelve cards',page.locator('.paper-card').count()==12)
        dates = [r['firstPublished'][:7] for r in lib['papers'] if r['firstPublished']]
        latest = max(dates)
        page.locator('#analysis-toggle').click()
        yes('publication month controls chart and filter',
            page.locator('[data-period="'+latest+'"] b').inner_text() == str(dates.count(latest)))
        page.locator('[data-period="'+latest+'"]').click()
        yes('publication filter URL', 'month='+latest in page.url)
        yes('publication filter value',page.locator('#filter-month').input_value()==latest)
        yes('chart data and optional code not loaded on home',not any('experience.js?' in u or 'board-index.' in u or '/data/boards/' in u for u in requests))
        # Resolve metadata from the same lightweight manifest as the public entry point.
        settings={s['dataset']:s for s in index['settings']}
        yes('each dataset has a single SR setting',
            2<=len(settings)==len(index['settings'])<=10 and all(s['metric']=='SR' for s in settings.values()))
        yes('no figure code, index or SR data requested by the library',
            not any('benchmark-figures.js' in u or lib['boardIndexUrl'] in u
                    or any(s['resultUrl'] in u for s in settings.values()) for u in requests))
        page.evaluate('localStorage.setItem("vla-radar.reading.v1", JSON.stringify({p001:{status:"reading",saved:true}}))')
        reading=page.evaluate('localStorage.getItem("vla-radar.reading.v1")')
        page.goto(base+'?view=leaderboards',wait_until='networkidle')
        page.wait_for_selector('.sr-board[data-dataset="LIBERO"] #bf-plot [data-report]')
        yes('one tab per admitted SR dataset',page.locator('[data-setting-dataset]').evaluate_all(
            '(els)=>els.map(el=>el.dataset.settingDataset)')==list(settings))
        yes('default chart requests only the LIBERO shard',
            {d for d,s in settings.items() if any(s['resultUrl'] in u for u in requests)}=={'LIBERO'})
        yes('removed menus stay absent',not page.locator(
            '#setting-select, .setting-summary, .setting-advanced-link, #lb-track, [data-board-kind], [data-rows-mode]').count())

        # Compare SVG row identity to the public export, including the tenth-place tie.
        setting=settings['LIBERO']
        rows=[r for r in boards['results'] if r['settingId']==setting['id']]
        ranked=page.evaluate("""rows=>rows.sort((a,b)=>b.values.SR-a.values.SR||
            a.method.localeCompare(b.method,'en'))""",rows)
        ids=[r['id'] for r in ranked]
        yes('LIBERO has original reports beyond the top ten',len(ids)==setting['resultCount'] and len(ids)>10)
        yes('overview ranks by SR and breaks ties by model name',visible_ids(page)==ids[:10])
        yes('first figure displays success percentages','%' in page.locator('#bf-plot svg').text_content())
        page.screenshot(path=str(OUT/'sr-desktop.png'))
        page.locator('[data-sort="Spatial"]').click()
        yes('column header updates descending order',page.input_value('[data-filter=lbDim]')=='Spatial')
        values={r['id']:r['values'].get('Spatial') for r in ranked}
        yes('highest spatial scores only',[values[i] for i in visible_ids(page)]==sorted((v for v in values.values() if v is not None),reverse=True)[:10])
        page.select_option('[data-filter=lbDim]',value='SR')
        page.locator('#sr-expand').click()
        wait_ids(page,ids)
        yes('expand shows every report exactly once in SR order',visible_ids(page)==ids)

        page.locator('#sr-expand').click()
        wait_ids(page,ids[:10])
        yes('collapsing the ranked list restores the top ten',visible_ids(page)==ids[:10])

        # Search must reach beyond the initial ten, and clearing it must restore the board.
        search=page.locator('#sr-search')
        target=next(row for row in reversed(ranked[10:]) if sum(
            row['method'].casefold() in r['method'].casefold() for r in ranked)==1)
        search.fill(target['method'].lower())
        wait_ids(page,[target['id']])
        yes('model search is case insensitive and reaches lower-ranked rows',visible_ids(page)==[target['id']])
        page.locator('[data-figure="pair"]').click()
        searched_pair=page.locator('#bf-pair select')
        yes('a unique match is kept as A when comparison reopens all models',
            searched_pair.first.input_value()==target['id'] and searched_pair.last.locator('option').count()==len(ids))
        yes('single result cannot be paired with itself',searched_pair.last.input_value()!=target['id']
            and option_disabled(searched_pair.last.locator('option[value="'+target['id']+'"]')))
        page.locator('[data-figure="overview"]').click()
        search.fill('nonexistentmodel987654321')
        wait_ids(page,[])
        yes('no-match search removes stale scores',not visible_ids(page))
        yes('empty selection disables both downloads',
            page.locator('#bf-save').is_disabled() and page.locator('#export-setting-csv').is_disabled())
        search.fill('')
        page.wait_for_selector('#bf-plot [data-report]')
        yes('clearing model filter restores rankings',visible_ids(page)[:10]==ids[:10])

        # Keyboard and pointer activation should identify the exact source report.
        points=page.locator('#bf-plot [data-report]')
        dialog=page.locator('dialog#bf-info[open]')
        points.first.focus()
        page.keyboard.press('Enter')
        dialog.wait_for()
        row=ranked[0]
        yes('report links to the correct library paper',dialog.locator('[data-paper]').first.get_attribute('data-paper')==row['paperId'])
        yes('source is the exact paper report',row['source'] in dialog.locator('a[href]').evaluate_all(
            '(els)=>els.map(a=>a.getAttribute("href"))'))
        yes('source report retains the original table locator',row['locator'] in dialog.text_content())
        page.keyboard.press('Escape')
        dialog.wait_for(state='hidden')
        points.nth(1).click()
        dialog.wait_for()
        yes('second row opens a different report',ranked[1]['method'] in dialog.text_content())
        dialog.locator('[data-pair-start]').click()
        dialog.wait_for(state='hidden')
        page.wait_for_selector('#bf-pair select')
        sides=page.locator('#bf-pair select')
        yes('comparison starts with the selected row',sides.count()==2 and sides.first.input_value()==ids[1])
        yes('same report cannot be compared with itself',sides.last.input_value()!=ids[1] and
            sides.last.locator('option:checked').evaluate("el=>!el.disabled") and
            option_disabled(sides.last.locator('option[value="'+ids[1]+'"]')))
        other=next(r for r in ranked[2:] if r['values']['SR']!=ranked[1]['values']['SR'])
        sides.last.select_option(other['id'])
        yes('changing B keeps the selected report A',sides.first.input_value()==ids[1] and sides.last.input_value()==other['id'])
        pair=page.locator('#bf-plot svg').text_content()
        delta=float(ranked[1]['values']['SR'])-float(other['values']['SR'])
        yes('difference is in percentage points','A − B' in pair and f'{delta:+.10g} pp' in pair)
        with page.expect_download() as download:
            page.locator('#bf-save').click()
        artifact=download.value
        svg=ET.parse(artifact.path()).getroot()
        content=''.join(svg.itertext())
        yes('vector export preserves comparison and board',artifact.suggested_filename.endswith('.svg') and
            svg.tag=='{http://www.w3.org/2000/svg}svg' and 'LIBERO' in content and 'A − B' in content)
        page.screenshot(path=str(OUT/'sr-pair.png'))

        page.locator('[data-figure="scatter"]').click()
        scatter=page.locator('#bf-plot svg')
        yes('scatter shows even the lower-ranked reports',sorted(visible_ids(page))==sorted(ids))
        yes('scatter uses team logos and distinguishes missing parameter counts',
            scatter.locator('[data-report] image').count()>0 and
            scatter.locator('[data-report] circle[stroke-dasharray]').count()>0)
        yes('scatter displays timeline and SR', '首发日期' in scatter.text_content() and '成功率 (%)' in scatter.text_content())
        scatter.evaluate("(el)=>el.scrollIntoView({block:'center',behavior:'instant'})")
        rect = scatter.bounding_box()
        page.mouse.move(rect['x']+rect['width']*.57, rect['y']+30)
        page.mouse.down()
        page.mouse.move(rect['x']+rect['width']-15, rect['y']+rect['height']*.66, steps=14)
        page.mouse.up()
        yes('brush zoom reduces visible set',0<len(visible_ids(page))<len(ids))
        page.locator('#bf-back').click()
        yes('undo restores all points',sorted(visible_ids(page))==sorted(ids))
        page.locator('#bf-scale').select_option('linear')
        page.locator('#bf-from').fill(page.locator('#bf-to').input_value())
        page.locator('#bf-from').blur()
        yes('single day zoom',0<len(visible_ids(page))<len(ids))
        page.locator('#bf-reset').click()
        page.locator('#bf-spread input').check()
        yes('separating overlapping methods preserves reports',sorted(visible_ids(page))==sorted(ids))
        scatter.locator('[data-report]').first.focus()
        yes('keyboard can inspect a scatter point',page.locator('#bf-hover').is_visible())
        page.keyboard.press('Enter')
        dialog.wait_for()
        yes('scatter links to the same evidence',dialog.locator('.bf-profile').is_visible())
        page.keyboard.press('Escape')
        page.locator('[data-figure="overview"]').click()
        page.wait_for_selector('#bf-plot [data-report]')
        with page.expect_download() as download:
            page.locator('#export-setting-csv').click()
        artifact=download.value
        artifact.save_as(str(OUT/'sr.csv'))
        with (OUT/'sr.csv').open(encoding='utf-8-sig',newline='') as handle:
            csv_rows=list(csv.DictReader(handle))
        yes('SR CSV exports the full selected dataset in rank order',artifact.suggested_filename.endswith('.csv')
            and [r['Method'] for r in csv_rows]==[r['method'] for r in ranked])
        yes('CSV includes source, locator and reported SR',all(
            c['Source']==r['source'] and c['Locator']==r['locator'] and float(c['SR'])==r['values']['SR']
            for c,r in zip(csv_rows,ranked)))

        page.locator('[data-setting-dataset="RoboTwin"]').click()
        page.wait_for_selector('.sr-board[data-dataset="RoboTwin"] #bf-plot [data-report]')
        page.locator('[data-scope="paper"]').click()
        page.wait_for_selector('.sr-board[data-source="paper"] [data-report]')
        twin_ids=visible_ids(page)
        accepted={r['id'] for r in boards['results'] if r['settingId']==settings['RoboTwin']['id']}
        yes('RoboTwin replaces LIBERO reports',len(twin_ids)==min(10,len(accepted)) and set(twin_ids)<=accepted)
        page.reload(wait_until='networkidle')
        page.wait_for_selector('.sr-board[data-dataset="RoboTwin"] #bf-plot [data-report]')
        yes('dataset selection persists on refresh',visible_ids(page)==twin_ids)
        page.goto(base+'?view=leaderboards&track=leanwam-robotwin10',wait_until='networkidle')
        page.wait_for_selector('.sr-board[data-dataset="RoboTwin"] #bf-plot [data-report]')
        yes('retired ten-task track resolves to the primary RoboTwin board',visible_ids(page)==twin_ids and
            'leanwam-robotwin10' not in settings['RoboTwin']['trackIds'] and not page.locator('#lb-track').count())
        yes('retired scope is disclosed and removed from the URL',page.locator('.sr-retired').is_visible()
            and page.evaluate("!new URLSearchParams(location.search).has('track')"))
        yes('browser never requests the complete evidence export',
            not any('/data/leaderboards.json' in u for u in requests))
        yes('original reading storage unchanged',page.evaluate('localStorage.getItem("vla-radar.reading.v1")')==reading)
        yes('no uncaught JavaScript errors',not errors)
        yes('plot uses local public shards only',all(u.startswith(base) or u.startswith('data:') for u in requests))
        (OUT/'audit.json').write_text(json.dumps({'status':'pass','count':len(checks),'checks':checks,'pageErrors':errors,'mode':'Real HTTP Chromium; mobile viewport simulation, not physical hardware or production network'},ensure_ascii=False,indent=2))
        print(f'PASS leaderboard HTTP integration: {len(checks)} checks')
        browser.close()
except Exception as exc:
    (OUT/'failure.json').write_text(json.dumps({'error':str(exc),'checks':checks,'pageErrors':errors},ensure_ascii=False,indent=2))
    try:page.screenshot(path=str(OUT/'failure.png'),full_page=True)
    except Exception:pass
    raise
finally:
    server.terminate();server.wait()
