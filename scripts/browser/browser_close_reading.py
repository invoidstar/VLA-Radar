"""Real HTTP browser regression for V3.1 annotated reading, including mobile viewport.

Runs in pinned Playwright Chromium/Firefox/WebKit; no physical phone claims.
"""
from __future__ import annotations
import json, os, shutil, socket, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.getenv("RADAR_CLOSE_READING_OUTPUT","/tmp/radar-close-reading"))
OUT.mkdir(parents=True,exist_ok=True)
PUBLIC=Path("/tmp/vla-radar-close-reading-public")
subprocess.run([sys.executable,str(ROOT/"scripts/build/stage_site.py"),"--output",str(PUBLIC)],check=True)
sock=socket.socket();sock.bind(("127.0.0.1",0));port=sock.getsockname()[1];sock.close()
base=f"http://127.0.0.1:{port}/"
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],
                        cwd=PUBLIC,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
checks=[]
errors=[]

def yes(label,value):
    assert value,label
    checks.append(label)

def page_errors(msg):
    errors.append(str(msg))

def block_fonts(page):
    page.route("https://fonts.googleapis.com/**",lambda route:route.abort())
    page.route("https://fonts.gstatic.com/**",lambda route:route.abort())

try:
    time.sleep(.35)
    with sync_playwright() as p:
        for engine in ("chromium","firefox","webkit"):
            e=getattr(p,engine)
            opts={"headless":True}
            if engine=="chromium":
                opts["executable_path"]=shutil.which("chromium") or shutil.which("google-chrome")
                opts["args"]=["--no-sandbox"]
            browser=e.launch(**opts)
            context=browser.new_context(viewport={"width":1340,"height":900})
            page=context.new_page()
            page.on("pageerror",page_errors)
            requests=[]
            page.on("request",lambda req:requests.append(req.url))
            block_fonts(page)
            # CI verifies the source address and navigation, not arXiv availability.
            page.route("https://arxiv.org/**",lambda route:route.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*"},content_type="text/html",body='<article class="ltx_document"><h1>SLA: Test</h1><p onclick="bad()" id="abstract1.1">Selectable text</p><script>bad()</script><p id="S1.p4.1">Earlier idea. We therefore propose SLA part two.</p><figure id="S4.T3">Example</figure></article>'))
            page.goto(base,wait_until="domcontentloaded")
            page.wait_for_selector(".paper-card",timeout=20000)
            yes(engine+" lazy initial load",not any("/data/close-readings/p148.json" in x for x in requests))
            page.locator('[data-nav-group="discover"] [data-view="close-reading"]').click()
            page.wait_for_selector("#close-reading-section:not(.hidden) .close-card",timeout=20000)
            yes(engine+" paper list",page.locator(".close-card").count()==len(list((ROOT/"catalog/close-readings").glob("p*.json"))))
            yes(engine+" paper list URL","view=close-reading" in page.url)
            page.locator('.close-card .close-open[href="close-reading/p148/"]').click()
            page.wait_for_function("window.RadarCloseReadingTest?.units===123",timeout=20000)
            yes(engine+" source-linked route","/close-reading/p148/" in page.url)
            yes(engine+" 101 + 22 original locations",page.locator("article.reading-row").count()==123)
            yes(engine+" exact paper and section identity",page.locator("#P001").count()==1 and page.locator("#TAB3").count()==1 and page.locator("#FIG1").count()==1)
            yes(engine+" 18 chapters",page.locator(".paper-section").count()==18)
            yes(engine+" official HTML panel enabled",page.locator("body.source-open #original-panel").count()==1)
            page.wait_for_selector('#original-html article p')
            yes(engine+" native sanitized original", not page.locator('#original-panel iframe, #original-html script, #original-html [onclick]').count())
            page.fill('#source-find','selectable')
            yes(engine+" text search",page.locator('#original-html .matched').count()==1)
            yes(engine+" external official HTML fallback",page.locator("#source-external").get_attribute("href").endswith("https://arxiv.org/html/2611.08373v1#abstract1.1"))
            yes(engine+" 123 source jump controls",page.locator(".source-jump").count()==123)
            yes(engine+" 5 highlight dimensions",page.locator("[data-dimension]").count()==5)
            yes(engine+" no inline mirrored PDF imagery",page.locator("img[src^='data:']").count()==0 and page.locator(".reading-row img").count()==0)
            yes(engine+" source citations",page.locator("#P001 .source-link").get_attribute("href").endswith("#page=1"))
            yes(engine+" text itself is marked",page.locator('[data-ref="P001"].ax-active .ink').inner_text()=='Selectable text')
            page.locator('#P006 .source-jump').click()
            yes(engine+" shared paragraph selects only later sentences",page.locator('.ax-active .ink').inner_text()=='We therefore propose SLA part two.')
            page.locator('[data-ref="P005"]').click()
            yes(engine+" reverse selection",page.locator('#P005.selected').count()==1 and page.locator('.ax-active .ink').inner_text()=='Earlier idea.')
            page.locator('#next').click()
            yes(engine+" navigation updates URL",page.url.endswith('#P006'))
            page.locator('#settings').click()
            # Validate local HTML-to-annotation pairs in all three browser engines.
            # The synthetic fixture does not contain copyrighted paper text.
            source=json.loads((ROOT/"catalog/close-readings/p148.json").read_text(encoding="utf-8"))
            fixture=['<html><head><title>SLA local fixture</title></head><body>']
            for section in source["sections"]:
                for unit in section["units"]:
                    uid=unit["id"]
                    en='<p class="en"><mark data-dim="method">Synthetic '+uid+'</mark> source paragraph</p>'
                    zh='<div class="translation"><div class="zh-block"><p lang="zh-CN">本地测试对应 '+uid+'</p></div></div>'
                    fixture.append('<article class="reading-row" data-unit="'+uid+'"><div class="reading-main">'+en+zh+'</div></article>')
            fixture.append('</body></html>')
            page.locator("#original-html-file").set_input_files({"name":"SLA_local.html","mimeType":"text/html","buffer":"".join(fixture).encode("utf-8")})
            page.wait_for_function("document.querySelectorAll('.has-inline-original').length===123",timeout=15000)
            yes(engine+" 123 local originals aligned",page.locator(".has-inline-original").count()==123)
            yes(engine+" paired source and annotation",page.locator("#P001 .original-block").count()==1 and
                page.locator("#P001 aside.annotation").count()==1 and
                "Synthetic P001" in page.locator("#P001 .original-english").inner_text())
            yes(engine+" 123 source/translation blocks",page.locator(".original-translation").count()==123)
            yes(engine+" imported content inline",not page.locator("body").evaluate("e=>e.classList.contains('source-open')"))
            page.locator("#clear-source").click()
            yes(engine+" clear removes local content",page.locator(".original-block").count()==0)

            yes(engine+" canonical Benchmarks",page.locator("#TAB3 .source-button-row a[href*='view=leaderboards']").count()==1)
            if engine=="chromium":
                page.screenshot(path=str(OUT/"desktop.png"),full_page=False)
                page.locator("#TAB3 .source-jump").click()
                yes("arXiv HTML section jump",page.locator("#source-external").get_attribute("href").endswith("#S4.T3"))
                page.locator("#source-toggle").click()
                yes("HTML collapse toggle",not page.locator("body").evaluate("e=>e.classList.contains('source-open')"))
                page.locator("#source-toggle").click()
                yes("HTML expand toggle",page.locator("body").evaluate("e=>e.classList.contains('source-open')"))
                page.locator("#unit-search").fill("RoboTwin")
                page.wait_for_function("window.RadarCloseReadingTest.visible()>0 && window.RadarCloseReadingTest.visible()<123",timeout=12000)
                yes("search filters source content",0<page.locator("article.reading-row").count()<123)
                page.locator("#unit-search").fill("")
                page.wait_for_function("window.RadarCloseReadingTest.visible()===123",timeout=12000)
                page.locator("#settings").click()
                page.locator("#notes-toggle").uncheck()
                yes("notes toggle hides right side",page.locator("body").evaluate("e=>e.classList.contains('no-notes')"))
                page.locator("#notes-toggle").check()
                page.locator("#language-mode").select_option("zh")
                yes("Chinese focus mode",page.locator("body").evaluate("e=>e.classList.contains('only-chinese')"))
                page.locator("#language-mode").select_option("bilingual")
                page.locator('[data-dimension="method"]').click()
                yes("highlight toggle",page.locator("body").evaluate("e=>e.classList.contains('hide-method')"))
                mobile=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,device_scale_factor=1)
                m=mobile.new_page()
                m.on("pageerror",page_errors)
                block_fonts(m)
                m.route("https://arxiv.org/**",lambda route:route.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*"},content_type="text/html",body='<article class="ltx_document"><h1>SLA: Test</h1><p onclick="bad()" id="abstract1.1">Selectable text</p><script>bad()</script><p id="S1.p4.1">Earlier idea. We therefore propose SLA part two.</p><figure id="S4.T3">Example</figure></article>'))
                m.goto(base+"close-reading/p148/#TAB3",wait_until="domcontentloaded")
                m.wait_for_function("window.RadarCloseReadingTest?.units===123",timeout=20000)
                dimension=m.evaluate("({width:innerWidth,documentWidth:document.documentElement.scrollWidth})")
                yes("mobile no horizontal page overflow",dimension["documentWidth"]<=dimension["width"]+2)
                yes("mobile deep-link TAB3",m.locator("#TAB3").count()==1)
                m.wait_for_selector('#TAB3.selected .excerpt figure')
                yes("mobile source and note share one view",m.locator('#TAB3 .excerpt').inner_text()=='Example')
                m.locator('#full-source').click()
                yes("mobile full text keeps target",m.locator('.ax-active[data-ref="TAB3"]').is_visible())
                m.locator('#full-source').click()
                m.screenshot(path=str(OUT/"mobile.png"),full_page=False)
                mobile.close()
            # The public page must rebuild image-only SVGs and link standalone equations.
            page.unroute("https://arxiv.org/**")
            for paper, title in (("p136","Fast-VLA"),("p218","La-JEPA")):
                reading=json.loads((ROOT/f"catalog/close-readings/{paper}.json").read_text(encoding="utf-8"))
                eq=next(u for s in reading["sections"] for u in s["units"] if u["htmlAnchor"]=="S3.E1")
                fig=next(u for s in reading["sections"] for u in s["units"] if u["id"]=="FIG2")
                version=reading["pdfUrl"].split("/")[-1]
                body=f'<article class="ltx_document"><h1>{title}</h1><p>Body</p><table id="S3.E1"><tr><td><math><mi>y</mi></math></td></tr></table><figure id="{fig["htmlAnchor"]}"><object type="image/svg+xml" data="{version}/demo.svg"></object><object type="text/html" data="bad"></object></figure></article>'
                page.route("https://arxiv.org/**",lambda route:route.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*"},content_type="text/html",body=body))
                page.goto(base+"close-reading/"+paper+"/#FIG2",wait_until="domcontentloaded")
                page.wait_for_selector(".ax-active img",state="attached")
                yes(engine+" "+paper+" SVG as image",page.locator('.ax-active img').get_attribute('src')=='https://arxiv.org/html/'+version+'/demo.svg' and not page.locator('object,iframe,embed').count())
                page.locator('#'+eq['id']+' .source-jump').click()
                yes(engine+" "+paper+" equation mapping",page.locator('.ax-active math').count()==1)
                page.unroute("https://arxiv.org/**")
            report_url='https://www.pi.website/download/pi1.pdf'
            page.route(report_url,lambda route:route.fulfill(status=503,headers={'Access-Control-Allow-Origin':'*'},body='Offline'))
            page.goto(base+'close-reading/p220/#FIG7',wait_until='domcontentloaded')
            page.wait_for_selector('.original-fallback button',state='attached')
            yes(engine+' no embedded viewer',not page.locator('iframe,object,embed').count())
            yes(engine+' original page reference',page.locator('#source-external').get_attribute('href')==report_url+'#page=9')
            page.locator('#P001 .source-jump').click()
            yes(engine+' fallback tracks selected annotation',page.locator('#source-external').get_attribute('href')==report_url+'#page=1')
            if os.environ.get('RADAR_PI1_PDF'):
                page.unroute(report_url)
                page.route(report_url,lambda route:route.fulfill(path=os.environ['RADAR_PI1_PDF'],
                    headers={'Access-Control-Allow-Origin':'*'},content_type='application/pdf'))
                page.locator('.original-fallback button').click()
                page.wait_for_selector('#original-html .linked',timeout=40000)
                yes(engine+' full paragraph coverage',page.locator('#original-html .linked').count()==156)
                for key in ['FIG7','P031','TAB2']:
                    page.locator('#'+key+' .source-jump').click()
                    page.wait_for_selector('#original-html .ax-active img[src]',timeout=20000)
                    yes(engine+' linked '+key,page.locator('#original-html .ax-active').get_attribute('data-ref')==key)
            context.close()
            browser.close()
        yes("no uncaught page errors",not errors)
    (OUT/"audit.json").write_text(json.dumps({"status":"pass","checks":checks,"count":len(checks),"errors":errors,
      "scope":"Real HTTP pinned Chromium/Firefox/WebKit, mobile viewport simulation (not a physical phone)"},ensure_ascii=False,indent=2))
    print("PASS close-reading browser",len(checks),"checks")
except Exception as exc:
    (OUT/"failure.json").write_text(json.dumps({"error":str(exc),"checks":checks,"errors":errors},ensure_ascii=False,indent=2))
    raise
finally:
    server.terminate()
    server.wait()
