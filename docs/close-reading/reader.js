/* Source-aligned reader. External arXiv HTML is linked; the user's complete annotated HTML
   can be rendered locally, unit-by-unit, without uploading or republishing copyrighted text. */
'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pagePath = location.pathname;
  const match = pagePath.match(/\/close-reading\/(p\d{3,})\/?(?:index\.html)?$/);
  const pid = match ? match[1] : new URLSearchParams(location.search).get('paper');
  const prefix = match ? '../../' : '../';
  const validId = /^p\d{3,}$/.test(pid || '');
  const named = {thesis:'核心论点',concept:'关键术语',evidence:'实证证据',concession:'让步/反驳',method:'方法论'};
  let doc = null;
  let inlineOriginal = new Map();
  let q = '', beforeSearch;
  const allUnits = d => d.sections.reduce((n,s)=>n+s.units.length,0);
  const validUrl = u => {try{const x = new URL(u);return x.protocol==='https:'?x.href:'#'}catch{return '#'}};
  const htmlSource = () => doc ? validUrl(doc.pdfUrl.replace('/pdf/', '/html/').split('#')[0]) : '#';
  const articleHost=$('#original-html');
  let loading=false, sourceReady=false;
  const htmlTags=new Set('article section header div h1 h2 h3 h4 h5 h6 p span small strong b i em sup sub code pre blockquote abbr br hr cite a ul ol li dl dt dd figure figcaption img table caption thead tbody tfoot th tr td'.split(' '));
  const mathTags=new Set('math mi mn mo mtext ms mrow mfrac msqrt mroot msup msub msubsup mover munder munderover mmultiscripts mprescripts none mspace menclose mstyle mtable mtr mtd semantics mpadded mphantom'.split(' '));
  const skipped=new Set('script style template iframe form object embed svg annotation annotation-xml button noscript'.split(' '));
  function cleanSource(node,base){
    if(node.nodeType===3)return document.createTextNode(node.data);
    if(node.nodeType===1&&node.localName==='object'&&node.getAttribute('type')==='image/svg+xml'){
      // Load SVG strictly in image context, never as an embedded document.
      const image=document.createElement('img');
      image.setAttribute('src',node.getAttribute('data')||'');
      image.alt='arXiv 矢量图';image.id=node.id;
      for(const key of ['width','height'])if(node.hasAttribute(key))image.setAttribute(key,node.getAttribute(key));
      return cleanSource(image,base);
    }
    if(node.nodeType===1&&node.localName==='svg'){
      // Recover the text in LaTeXML diagram boxes without executing SVG markup.
      const pieces=Array.from(node.querySelectorAll('foreignObject .ltx_text'),n=>n.textContent.trim()).filter(Boolean);
      return document.createTextNode(pieces.join(' '));
    }
    if(node.nodeType!==1||skipped.has(node.localName))return document.createDocumentFragment();
    const tag=node.localName,math=mathTags.has(tag);
    const el=math?document.createElementNS('http://www.w3.org/1998/Math/MathML',tag):
      htmlTags.has(tag)?document.createElement(tag):document.createDocumentFragment();
    if(el.nodeType===1){
      if(node.id)el.id='ax-'+node.id;
      for(const key of ['tabular','tr','thead','tbody','th','td','caption','equation','equationgroup','abstract','authors','title_document']){
        if(node.classList.contains('ltx_'+key))el.classList.add('ax-'+key);
      }
      if(math)for(const k of ['display','mathvariant','stretchy','accent','fence','columnalign','rowspan','columnspan'])
        if(node.hasAttribute(k))el.setAttribute(k,node.getAttribute(k));
      if(['td','th'].includes(tag))for(const k of ['colspan','rowspan'])
        if(/^[1-9]\d?$/.test(node.getAttribute(k)))el.setAttribute(k,node.getAttribute(k));
      if(tag==='a'||tag==='img'){
        try{
          const raw=node.getAttribute(tag==='a'?'href':'src');
          if(!raw)return document.createTextNode(node.textContent);
          const url=new URL(raw,base);
          if(tag==='a'&&url.protocol==='https:'){
            el.href=url.href;el.target='_blank';el.rel='noreferrer noopener';
            if(url.href.split('#')[0]===base&&url.hash)el.dataset.anchor=url.hash.slice(1);
          }
          if(tag==='img'&&url.origin==='https://arxiv.org'&&url.href.startsWith(base+'/')){
            const width=Number(node.getAttribute('width')),height=Number(node.getAttribute('height'));
            if(width>0&&height>0&&width/height<30&&height/width<30)el.style.aspectRatio='auto '+width+' / '+height;
            el.loading='lazy';el.decoding='async';el.referrerPolicy='no-referrer';
            el.alt=node.getAttribute('alt')||'arXiv 原图';el.src=url.href;
          }
        }catch{return document.createTextNode(node.textContent);}
      }
    }
    for(const child of node.childNodes)el.append(cleanSource(child,base));
    return el;
  }
const notes=$('#reading-units');
  const status=$('.original-fallback');
  const mobile=matchMedia('(max-width: 800px)');
  const targets=new Map(), indexed=new Map(), chapterOf=new Map();
  let active, all=[], visible=[], sourceMode='both', hold=0, scrollTimer, searchTimer;
  const row=u=>u&&document.getElementById(u.id);
  const tag=u=>u.equationLabel?u.equationLabel:/\.fig\d+$/.test(u.htmlAnchor)?'附图':/\.tab\d+$/.test(u.htmlAnchor)?'附表':/^alg\d+$/i.test(u.htmlAnchor)?'算法 '+u.htmlAnchor.slice(3):u.kind==='figure'?'图 '+u.id.slice(3):u.kind==='table'?'表 '+u.id.slice(3):
    /\.E\d+$/i.test(u.htmlAnchor)?'式 '+u.htmlAnchor.split('.E').pop():u.id;

  // Shared LaTeXML paragraphs are split at a checked phrase, never at a guessed pixel offset.
  function pageGuide(unit){
    const part=document.createElement('div');
    part.className='report-location';
    part.id='ax-'+unit.htmlAnchor;
    const page=unit.pdfPage;
    part.innerHTML=`<small>${esc(chapterOf.get(unit).englishTitle)} · ${esc(tag(unit))}</small>
      <strong>${esc(unit.title)}</strong>
      <a href="${esc(validUrl(unit.sourceUrl))}" target="_blank" rel="noopener noreferrer">原稿第 ${page} 页 ↗</a>`;
    return part;
  }
  async function reportGuide(){
    loading=true;
    articleHost.classList.add('report-content');
    articleHost.setAttribute('aria-label','π1 原文');
    const controller=new AbortController();
    // A report can take over a minute on a slow connection. Time out only if work stops.
    let timeout,shown='';
    const keepAlive=()=>{
      clearTimeout(timeout);
      timeout=setTimeout(()=>controller.abort(),65000);
    };
    const progress=msg=>{
      keepAlive();
      if(shown===msg)return;
      shown=msg;status.textContent=msg;$('#mobile-load').textContent=msg;
    };
    const mb=n=>(n/1000000).toFixed(1);
    const received=(size,total,done)=>{
      if(done){
        progress('正在重排正文与图表…');
        articleHost.textContent='正在定位对应段落…';
        return;
      }
      progress('读取原文 · '+mb(size)+(total>=size?' / '+mb(total):'')+' MB');
    };
    progress('正在读取 Physical Intelligence 原文…');
    articleHost.textContent='原文载入期间，可先阅读中文批注。';
    try{
      const {articleFromReport}=await import(new URL('../report.js?v=c5db3ee9090d',document.baseURI).href);
      keepAlive();
      await articleFromReport(doc,articleHost,controller.signal,
        (p,n)=>progress('正在定位原文 · '+p+' / '+n),received);
      indexSource();sourceReady=true;$('#source-find').disabled=false;
      progress('');goToSource();
    }catch{
      controller.abort();
      articleHost.textContent='暂时无法读取对应版本，可从页码链接查看原稿。';
      for(const el of [status,$('#mobile-load')]){
        el.textContent='原文暂不可用。';
        const btn=document.createElement('button');
        btn.textContent='重试';btn.onclick=loadArticle;el.append(btn);
      }
    }finally{clearTimeout(timeout);loading=false;}
  }
  function indexSource(){
    const groups=new Map();
    for(const u of all){
      if(!groups.has(u.htmlAnchor))groups.set(u.htmlAnchor,[]);
      groups.get(u.htmlAnchor).push(u);
    }
    for(const [anchor,units] of groups){
      let target=document.getElementById('ax-'+anchor);
      if(!target&&units[0].pdfOnly&&pid!=='p220'){
        target=pageGuide(units[0]);
        articleHost.querySelector('article')?.prepend(target);
      }
      if(!target||!articleHost.contains(target))continue;
      let pieces=[target];
      if(units.length>1){
        const phrase=units[1].splitBefore;
        if(units.length!==2||!phrase||target.localName!=='p')continue;
        const split=target.textContent.indexOf(phrase);
        if(split<=0||target.textContent.lastIndexOf(phrase)!==split)continue;
        let pos=0;
        const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
        let n;
        while((n=walker.nextNode())&&pos+n.length<=split)pos+=n.length;
        if(!n)continue;
        const tail=document.createRange();
        tail.selectNodeContents(target);tail.setStart(n,split-pos);
        pieces=[document.createElement('span'),document.createElement('span')];
        pieces[1].append(tail.extractContents());
        pieces[0].append(...target.childNodes);target.append(...pieces);
      }
      pieces.forEach((part,i)=>{
        const u=units[i];
        if(target.localName==='p'){
          const ink=document.createElement('span');
          ink.className='ink';ink.append(...part.childNodes);part.append(ink);
        }
        // A wrapper gives a table its own scrollport and keeps the equation intact.
        if(part.localName==='table'){
          const wrap=document.createElement('div');
          part.before(wrap);wrap.append(part);part=wrap;
        }
        targets.set(u.id,part);
        part.classList.add('linked');part.dataset.ref=u.id;
        part.tabIndex=0;
        part.title='查看中文批注 · '+u.title;
      });
    }
  }
  function align(el){
    if(!el||articleHost.clientHeight===0)return;
    articleHost.scrollTop+=el.getBoundingClientRect().top-articleHost.getBoundingClientRect().top-24;
  }
  function sourceExcerpt(){
    const dest=row(active)?.querySelector('.excerpt');
    if(!dest||!mobile.matches||sourceMode!=='both'||inlineOriginal.size||!sourceReady||dest.childNodes.length)return;
    const target=targets.get(active.id);
    if(!target){dest.textContent='没有匹配到精确段落，请打开 arXiv 核对。';return;}
    const clone=target.cloneNode(true);
    for(const el of [clone,...clone.querySelectorAll('[id],[data-ref]')]){
      for(const k of ['id','data-ref','tabindex','title'])el.removeAttribute(k);
      el.classList.remove('linked','ax-active');
    }
    dest.append(clone);
    if(clone.querySelector('.ink')&&clone.getBoundingClientRect().height>240){
      const expand=document.createElement('button');
      expand.className='expand';expand.lang='zh-CN';
      const toggle=opened=>{
        clone.classList.toggle('short',!opened);
        expand.setAttribute('aria-expanded',String(opened));
        expand.textContent=opened?'收起原段 ↑':'展开完整原段 ↓';
      };
      toggle(false);
      expand.onclick=()=>{toggle(clone.classList.contains('short'));reveal(active);};
      dest.append(expand);
    }
  }
  function goToSource(move=true){
    const target=targets.get(active.id);
    articleHost.querySelector('.ax-active')?.classList.remove('ax-active');
    if(target){
      target.classList.add('ax-active');
      if(move)align(target);
      for(const img of target.querySelectorAll('img'))img.loading='eager';
      status.textContent=active.pdfOnly&&pid!=='p220'?'官方 PDF 第 '+active.pdfPage+' 页 · 点页码查看原稿':active.id+' · '+(target.querySelector('.ink')?'高亮文字对应当前批注':'已框选对应图表或公式')+' · 点选其他编号可反查批注';
    }else{
      const section=document.getElementById('ax-'+active.htmlAnchor.split('.')[0]);
      if(move&&section)align(section);
      status.textContent=section?'仅定位到所在章节，请在 arXiv 核对原文。':'未匹配到原文，请打开 arXiv 核对。';
    }
    sourceExcerpt();
  }
  function openSource(u,move=true){
    $('#source-page').textContent=u.id+' · p.'+u.pdfPage;
    $('#source-external').href=u.pdfOnly?validUrl(u.sourceUrl):htmlSource()+'#'+u.htmlAnchor;
    $('#source-external').textContent=u.pdfOnly?'PDF ↗':'arXiv ↗';
    if(sourceReady)goToSource(move);
    else if(!loading&&!status.querySelector('button'))loadArticle();
  }
  function handleSource(e){
    const anchor=e.target.closest('a[data-anchor]')?.dataset.anchor;
    if(anchor){
      const target=document.getElementById('ax-'+anchor);
      if(target){
        e.preventDefault();
        if(mobile.matches)setMode('source');
        align(target);
      }
      return;
    }
    if(e.target.closest('a'))return;
    if(e.target.closest('img')){
      const image=e.target.closest('img').cloneNode();
      image.removeAttribute('id');image.loading='eager';
      image.onclick=()=>image.classList.toggle('large');
      $('#image-scroll').replaceChildren(image);$('#zoom').showModal();
      return;
    }
    const ref=e.target.closest('[data-ref]')?.dataset.ref;
    if(ref&&window.getSelection().isCollapsed){
      if(!visible.includes(indexed.get(ref)))clearQuery();
      if(sourceMode==='source')setMode('both');
      choose(indexed.get(ref),{moveSource:false});
    }
  }
  articleHost.addEventListener('click',handleSource);
  articleHost.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('[data-ref]'))handleSource(e);
  });
  $('#refocus').onclick=()=>{if(sourceReady)goToSource();else loadArticle();};

  const find=$('#source-find');
  let hits=[],hit=0;
  function highlightHit(){
    $('#source-hits').textContent=find.value.trim()?(hits.length?(hit+1)+' / '+hits.length:'无匹配'):'';
    articleHost.querySelector('.hit-current')?.classList.remove('hit-current');
    $('#source-next').disabled=$('#source-prev').disabled=hits.length<2;
    if(hits.length){
      const {el,range}=hits[hit];
      el.classList.add('hit-current');
      if(window.Highlight&&CSS.highlights)CSS.highlights.set('current-find',new Highlight(range));
      align(range);
    }
  }
  function searchText(){
    const query=find.value.trim().toLowerCase();
    for(const h of hits)h.el.classList.remove('matched','hit-current');
    hits=[];hit=0;
    if(window.Highlight&&CSS.highlights)CSS.highlights.delete('current-find');
    if(query){
      const w=document.createTreeWalker(articleHost,NodeFilter.SHOW_TEXT);
      let node;
      while((node=w.nextNode())){
        const s=node.data.toLowerCase();
        if(s.length!==node.length)continue;
        for(let from=0;(from=s.indexOf(query,from))!==-1;from+=query.length){
          const range=document.createRange();
          range.setStart(node,from);range.setEnd(node,from+query.length);
          const el=node.parentElement.closest('p,figcaption,h1,h2,h3,tr,li')||node.parentElement;
          el.classList.add('matched');hits.push({el,range});
        }
      }
    }
    highlightHit();
  }
  find.addEventListener('input',searchText);
  function nextHit(delta){if(hits.length){hit=(hit+delta+hits.length)%hits.length;highlightHit();}}
  $('#source-next').onclick=()=>nextHit(1);
  $('#source-prev').onclick=()=>nextHit(-1);
  find.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();nextHit(e.shiftKey?-1:1);}
    if(e.key==='Escape'&&find.value){e.preventDefault();find.value='';searchText();goToSource();}
  };
  async function loadArticle(){
    if(loading||sourceReady)return;
    if(pid==='p220')return reportGuide();
    loading=true;document.body.classList.remove('unavailable');
    const status=$('.original-fallback'),base=htmlSource();
    status.textContent='正从 arXiv 读取对应版本…';
    $('#mobile-load').textContent=status.textContent;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
    try{
      if(!/^https:\/\/arxiv\.org\/html\/\d{4}\.\d{4,5}v\d+$/.test(base))throw Error('version');
      const response=await fetch(base,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!response.ok||response.url.split('#')[0]!==base)throw Error('source');
      const template=document.createElement('template');
      template.innerHTML=await response.text();
      const article=template.content.querySelector('article.ltx_document');
      // MathML serializes superscripts after subscripts in headings (π0.6∗).
      const titleKey=s=>s.normalize('NFKC').toLowerCase().replace(/[-*∗]/g,'');
      const heading=article?.querySelector('h1')?.textContent||'';
      if(!article?.querySelector('p')||!titleKey(heading).includes(titleKey(doc.title.split(/[: ·]/)[0])))throw Error('identity');
      articleHost.replaceChildren(cleanSource(article,base));
      indexSource();sourceReady=true;$('#mobile-load').textContent='';
      $('#source-find').disabled=false;
      status.textContent='原文由 arXiv 提供 · '+doc.sourceVersion+' · 图表可横向滚动';
      if(document.body.classList.contains('source-open'))goToSource();
    }catch{
      document.body.classList.add('unavailable');status.innerHTML='暂时无法读取 arXiv 原文。<button type="button">重试</button> 或从上方打开原文。中文批注仍可使用。';
      status.querySelector('button').onclick=loadArticle;
      $('#mobile-load').innerHTML='原文暂不可用。<button type="button">重试</button> 或 <a target="_blank" rel="noopener noreferrer" href="'+htmlSource()+'">查看 arXiv ↗</a>';
      $('#mobile-load button').onclick=loadArticle;
    }finally{clearTimeout(timer);loading=false;}
  }
  function allowedInline(node) {
    if(node.nodeType===3)return esc(node.textContent);
    if(node.nodeType!==1)return '';
    const tag=node.tagName.toLowerCase();
    const inside=[...node.childNodes].map(allowedInline).join('');
    if(tag==='mark'){
      const dim=node.getAttribute('data-dim')||node.className;
      return '<mark class="'+(named[dim]?esc(dim):'')+'">'+inside+'</mark>';
    }
    if(['em','strong','i','b','sub','sup','code'].includes(tag))
      return '<'+tag+'>'+inside+'</'+tag+'>';
    if(tag==='br')return ' ';
    return inside;
  }
  function originalBlock(unit) {
    const orig=inlineOriginal.get(unit.id);
    if(!orig)return '';
    const english=orig.en ? '<div class="source-label">EN · 原论文对应段落</div><p class="original-english" lang="en">'+orig.en+'</p>' : '';
    const translation=orig.zh ? '<div class="source-label">中文 · 对应学术意译</div><div class="original-translation" lang="zh-CN">'+orig.zh.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>' : '';
    const graphic=orig.image ? '<figure class="original-local-figure"><img loading="lazy" alt="'+esc(unit.id)+' · 个人提供的原稿图表" src="'+orig.image+'"><figcaption>仅在本机显示的原始图表，未上传到本站</figcaption></figure>' : '';
    return '<div class="original-block" data-source-unit="'+esc(unit.id)+'">'+english+graphic+translation+'</div>';
  }
  async function importOriginal(file) {
    if(!doc||doc.paperId!=='p148')throw new Error('只支持 SLA 双语文件。');
    if(!file || !/\.html?$/i.test(file.name) || file.size>20*1024*1024)
      throw new Error('请选择不超过 20MB 的原始双语精读 HTML。');
    const template=document.createElement('template');template.innerHTML=await file.text();
    const parsed=template.content;
    const expected=new Set(doc.sections.flatMap(s=>s.units.map(u=>u.id)));
    const rows=[...parsed.querySelectorAll('article.reading-row[data-unit]')];
    if(!parsed.querySelector('title')?.textContent.includes('SLA') || rows.length!==expected.size)
      throw new Error('文件不是完整的 SLA 双语精读版，或段落数量不一致。');
    const loaded=new Map();
    for(const row of rows){
      const id=row.dataset.unit;
      if(!expected.has(id)||loaded.has(id))throw new Error('原稿编号与精读批注不匹配：'+id);
      const main=row.querySelector('.reading-main');
      if(!main)throw new Error('原稿缺少阅读内容：'+id);
      const en=main.querySelector('p.en, div.en');
      const zh=[...main.querySelectorAll('.translation .zh-block p[lang], .translation .zh-block p')]
        .map(x=>x.textContent.trim()).filter(Boolean);
      if(id.startsWith('P') && (!en || !zh.length))throw new Error(id+' 缺失英文原文或中文意译。');
      const figure=main.querySelector('.asset-figure img, figure img');
      const src=figure?.getAttribute('src')||'';
      const image=/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(src) && src.length<=5*1024*1024 ? src : '';
      loaded.set(id,{
        en:en?[...en.childNodes].map(allowedInline).join(''):'',
        zh,image,
        search:(en?.textContent||'')+' '+zh.join(' ')
      });
    }
    if(loaded.size!==expected.size)throw new Error('原文段落没有全部匹配，请使用完整原版文件。');
    inlineOriginal=loaded;
    setMode('notes');
    $('#clear-source').hidden=false;
    $('#inline-source-status').textContent='已在本机载入 '+loaded.size+' 个逐段对照单元；英文、中文意译与研究批注一一对应。';
    renderUnits();
  }

const showMeta=u=>[u.id,u.title,u.argumentRole,u.function,u.criticalNote,u.sourcePageLabel,
    ...u.englishKeywords.map(t=>t.text),...u.evidenceTracks,inlineOriginal.get(u.id)?.search||''].join(' ').normalize('NFKC').toLowerCase();
  function unitHtml(u){
    const evidence=u.evidenceTracks.map((t,i)=>'<a href="'+prefix+'index.html?view=leaderboards&track='+encodeURIComponent(t)+'" title="'+esc(t)+'">榜单'+(u.evidenceTracks.length>1?' '+(i+1):'')+' ↗</a>').join('');
    const terms=u.englishKeywords.map(t=>'<mark class="'+esc(t.dimension)+'">'+esc(t.text)+'</mark>').join('');
    const detail=u.function!==u.title&&u.function!==u.argumentRole?u.function:'';
    const role=detail&&detail.length<=14?detail:named[u.dimension];
    const lead=[u.argumentRole,detail!==role?detail:''].filter(s=>s&&s!==u.title);
    return '<article class="reading-row'+(inlineOriginal.has(u.id)?' has-inline-original':'')+'" id="'+u.id+'" data-unit="'+u.id+'">'+
      '<div class="unit-meta"><a class="unit-id" href="#'+u.id+'">'+esc(tag(u))+'</a><span>'+esc(role)+'</span>'+
      '<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+validUrl(u.sourceUrl)+'">PDF p.'+u.pdfPage+' ↗</a></div>'+
      '<h3>'+esc(u.title)+'</h3><div class="excerpt" lang="en"></div>'+originalBlock(u)+
      lead.map(s=>'<p class="lead">'+esc(s)+'</p>').join('')+
      '<aside class="annotation" aria-label="'+u.id+' 中文论证批注"><p>'+esc(u.criticalNote)+'</p></aside>'+
      (terms?'<div class="keywords" lang="en">'+terms+'</div>':'')+
      '<div class="source-button-row"><button class="source-jump" data-unit-id="'+u.id+'" aria-pressed="false">'+('定位原文')+'</button>'+
      evidence+'<button class="copy" title="复制这条批注的链接">复制链接</button></div></article>';
  }
  function renderUnits(){
    const words=q.normalize('NFKC').toLowerCase().trim().split(/\s+/);
    visible=[];
    notes.innerHTML=doc.sections.map((s,i)=>{
      const found=s.units.filter(u=>!q||words.every(w=>showMeta(u).includes(w)));
      visible.push(...found);
      return found.length?'<section class="paper-section" id="chapter-'+s.id+'"><h2><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(s.title)+'</h2>'+
        found.map(unitHtml).join('')+'</section>':'';
    }).join('')||'<div class="loading">未找到批注。<button id="reset">清除搜索</button></div>';
    $('#search-status').textContent=q?visible.length+' 条':'';
    if(!visible.length){
      clearTimeout(scrollTimer);
      $('#jump-unit').disabled=true;
      $('#progress-bar').style.width='0%';
      $('#position').textContent='0 / 0';$('#prev').disabled=$('#next').disabled=true;
    }
    notes.scrollTop=0;
  }
  function renderOutline(){
    const d=doc;
    $('#paper-title').textContent=d.title;
    $('#paper-title').title=d.title;
    document.title=d.title+' · VLA-Radar 精读';
    $('.source-import').hidden=d.origin.kind!=='user-provided-bilingual-annotation-HTML';
    $('#chapter-nav').innerHTML=d.sections.map((s,i)=>'<a href="#chapter-'+s.id+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(s.title)+'<small>'+s.units.length+'</small></a>').join('');
    $('#assets').innerHTML=all.filter(u=>u.kind!=='paragraph'||tag(u)!==u.id).map(u=>'<a href="#'+u.id+'" title="'+esc(u.title)+'">'+esc(tag(u))+'</a>').join('');
    $('#overview-content').innerHTML='<h3>'+esc(d.title)+'</h3><p>'+esc(d.subtitle)+'</p><small>'+esc(d.sourceVersion)+' · '+d.totals.paragraphs+' 条正文与公式批注 · '+(d.totals.tables+d.totals.figures)+' 个图表</small>'+
      '<p class="claim">'+esc(d.argument.claim)+'</p>'+
      d.argument.chain.map((c,i)=>'<h3>'+(i+1)+'　'+esc(c.step)+'</h3><p>'+esc(c.detail)+'</p>').join('')+
      '<h3>最强证据</h3><p>'+esc(d.argument.strength)+'</p><h3>适用边界</h3><p>'+esc(d.argument.weakness)+'</p>'+
      '<a href="'+validUrl(d.paperId==='p220'?d.pdfUrl:d.sourceUrl)+'" target="_blank" rel="noopener noreferrer">原始论文 ↗</a>　<a href="../../index.html#paper='+pid+'">文献库笔记 ↗</a>';
  }
  function setMode(mode){
    sourceMode=mode;
    clearTimeout(scrollTimer);
    document.body.classList.toggle('source-open',mode!=='notes');
    document.body.classList.toggle('original-only',mode==='source');
    $('#source-toggle').setAttribute('aria-pressed',String(mode==='notes'));
    $('#show-both').setAttribute('aria-pressed',String(mode==='both'));
    $('#source-toggle').setAttribute('aria-expanded',String(mode!=='notes'));
    $('#full-source').setAttribute('aria-pressed',String(mode==='source'));
    if(!active)return;
    if(mode!=='notes')openSource(active);
    if(mode!=='source')reveal(active);
  }
  function reveal(u){
    const r=row(u);
    if(!r)return;
    hold=performance.now()+210;
    const anchor=r.previousElementSibling?.matches('h2')?r.previousElementSibling:r;
    notes.scrollTop+=anchor.getBoundingClientRect().top-notes.getBoundingClientRect().top-12;
  }
  function choose(u,{moveSource=true,moveNotes=true,hash=true}={}){
    if(!u||!row(u))return;
    clearTimeout(scrollTimer);
    const old=row(active);
    if(old&&active!==u){
      old.classList.remove('selected');
      old.querySelector('.source-jump').setAttribute('aria-pressed','false');
      old.querySelector('.excerpt').replaceChildren();
    }
    active=u;
    const r=row(u);
    r.classList.add('selected');r.querySelector('.source-jump').setAttribute('aria-pressed','true');
    const i=visible.indexOf(u);
    $('#prev').disabled=i<=0;$('#next').disabled=i>=visible.length-1;
    $('#position').textContent=(i+1)+' / '+visible.length;
    $('#jump-unit').disabled=false;
    $('#jump-unit').setAttribute('aria-label','跳转批注，当前第 '+(i+1)+' 条，共 '+visible.length+' 条');
    $('#progress-bar').style.width=100*(i+1)/visible.length+'%';
    $('#chapter-name').textContent=chapterOf.get(u).title;
    for(const a of document.querySelectorAll('#contents nav a')){
      const current=a.hash==='#chapter-'+chapterOf.get(u).id||a.hash==='#'+u.id;
      a.classList.toggle('current',current);
      if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    if(sourceMode!=='notes')openSource(u,moveSource);
    if(moveNotes)reveal(u);
    if(hash)history.replaceState(null,'','#'+u.id);
  }
  function clearQuery(){
    clearTimeout(searchTimer);
    if(!q&&!$('#unit-search').value)return;
    q='';beforeSearch=null;$('#unit-search').value='';renderUnits();
  }
  function navigate(hash){
    clearQuery();
    if(hash==='#argument-map'){$('#argument-map').showModal();return;}
    const u=indexed.get(hash.slice(1))||doc.sections.find(s=>hash==='#chapter-'+s.id)?.units[0];
    if(u)choose(u);
  }
  function step(delta){
    const u=visible[visible.indexOf(active)+delta];
    if(u)choose(u);
  }
  async function copyLink(btn,id){
    const url=new URL(location.href);url.hash=id;
    try{
      await navigator.clipboard.writeText(url.href);btn.textContent='已复制';
      setTimeout(()=>btn.textContent='复制链接',1700);
    }catch{window.prompt('复制批注链接',url.href);}
  }
  function resetSearch(){
    const restore=beforeSearch||active;
    clearQuery();choose(restore);
    $('#unit-search').focus();
  }
  function applySearch(){
    clearTimeout(searchTimer);
    const text=$('#unit-search').value.slice(0,200).trim();
    if(!text){resetSearch();return;}
    if(!q)beforeSearch=active;
    q=text;renderUnits();
    choose(visible.includes(active)?active:visible[0]);
  }
  function prepareToolbar(){
    const modes=$('.views');
    modes.setAttribute('role','group');
    modes.setAttribute('aria-label','阅读模式');
    modes.insertAdjacentHTML('afterbegin','<button id="show-both" aria-pressed="true" aria-controls="original-panel notes">对照</button>');
    $('#source-toggle').textContent='批注';
    $('#source-toggle').setAttribute('aria-pressed','false');
    $('#source-toggle').title='只看中文批注';
    $('#source-toggle').setAttribute('aria-controls','original-panel notes');
    $('#full-source').textContent='原文';
    $('#full-source').title='原文全屏';
    $('#show-both').onclick=()=>setMode('both');
    const count=$('#position');
    count.insertAdjacentHTML('beforebegin','<button id="jump-unit" aria-haspopup="dialog" title="按序号跳转"></button>');
    $('#jump-unit').append(count);
    document.body.insertAdjacentHTML('beforeend',`<dialog id="jump-dialog" aria-labelledby="jump-title">
      <div class="dialog-head"><h2 id="jump-title">跳转批注</h2><button aria-label="关闭">×</button></div>
      <form id="jump-form"><label id="jump-label" for="jump-number"></label>
        <div><input id="jump-number" type="number" inputmode="numeric" required min="1" step="1">
        <button type="submit">跳转</button></div></form></dialog>`);
    $('#jump-unit').onclick=()=>{
      const number=$('#jump-number');
      number.max=String(visible.length);
      number.value=String(visible.indexOf(active)+1);
      $('#jump-label').textContent=(q?'检索结果中的序号':'批注序号')+'（1 – '+visible.length+'）';
      $('#jump-dialog').showModal();
      number.focus();number.select();
    };
    $('#jump-form').onsubmit=e=>{
      e.preventDefault();
      const target=visible[$('#jump-number').valueAsNumber-1];
      if(!target)return;
      $('#jump-dialog').close();choose(target);
    };
    $('#preferences > p').textContent='按 ← → 切换批注，点击进度数字可跳转。按 / 搜索，Enter 前往下一条，Shift + Enter 返回上一条，Esc 退出搜索或原文全屏。';
    $('#unit-search').setAttribute('aria-keyshortcuts','/');
    $('#unit-search').title='按 / 搜索批注，按 Esc 返回搜索前的位置';
  }
  function attachControls(){
    for(const [id,dialog] of [['chapters','contents'],['overview','argument-map'],['settings','preferences']])
      $('#'+id).onclick=()=>{
        $('#'+dialog).showModal();
        if(id==='chapters')$('#chapter-nav .current')?.scrollIntoView({block:'center'});
      };
    for(const dlg of document.querySelectorAll('dialog')){
      dlg.querySelector('.dialog-head button').onclick=()=>dlg.close();
      dlg.addEventListener('click',e=>{if(e.target===dlg&&e.target.getBoundingClientRect){
        const b=dlg.getBoundingClientRect();
        if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close();
      }});
    }
    $('#contents').onclick=e=>{
      const a=e.target.closest('a[href^="#"]');if(!a)return;
      e.preventDefault();$('#contents').close();navigate(a.hash);
    };
    $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
    $('#source-toggle').onclick=()=>setMode(sourceMode==='notes'?'both':'notes');
    $('#full-source').onclick=()=>setMode(sourceMode==='source'?'both':'source');
    const input=$('#unit-search');
    input.oninput=e=>{
      clearTimeout(searchTimer);
      if(!e.isComposing)searchTimer=setTimeout(applySearch,140);
    };
    input.oncompositionend=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(applySearch,140);};
    input.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'&&(input.value||q)){e.preventDefault();resetSearch();}
      if(e.key==='Enter'){
        e.preventDefault();
        if(input.value.slice(0,200).trim()!==q)applySearch();
        else if(q&&visible.length)choose(visible[(visible.indexOf(active)+(e.shiftKey?-1:1)+visible.length)%visible.length]);
      }
    };
    $('#language-mode').onchange=e=>document.body.classList.toggle('only-chinese',e.target.value==='zh');
    $('#notes-toggle').onchange=e=>document.body.classList.toggle('no-notes',!e.target.checked);
    $('#print-button').onclick=()=>{$('#preferences').close();window.print();};
    $('#type-size').onchange=e=>{
      document.documentElement.style.setProperty('--size',e.target.value+'px');
      if(active){reveal(active);if(sourceReady)goToSource();}
    };
    $('#original-html-file').onchange=async e=>{
      try{if(e.target.files?.[0]){
        await importOriginal(e.target.files[0]);$('#preferences').close();choose(visible[0]);
      }}catch(error){$('#inline-source-status').textContent='导入失败 · '+error.message;}
      finally{e.target.value='';}
    };
    $('#clear-source').onclick=()=>{
      inlineOriginal.clear();$('#clear-source').hidden=true;
      $('#inline-source-status').textContent='已退出本地原文模式。';
      clearQuery();renderUnits();setMode('both');choose(active);
    };
    notes.onclick=e=>{
      if(e.target.closest('#reset')){resetSearch();return;}
      if(e.target.closest('.excerpt')){handleSource(e);return;}
      const id=e.target.closest('[data-unit]')?.dataset.unit;
      if(!id||!window.getSelection().isCollapsed)return;
      const u=indexed.get(id),copy=e.target.closest('.copy');
      if(copy){copyLink(copy,id);return;}
      if(e.target.closest('.unit-id')){e.preventDefault();choose(u);return;}
      if(e.target.closest('a'))return;
      if(e.target.closest('.source-jump')){
        if(inlineOriginal.has(id)){setMode('notes');choose(u);return;}
        if(sourceMode==='notes')setMode('both');
        find.value='';searchText();choose(u);
        if(mobile.matches)row(u).querySelector('.expand[aria-expanded="false"]')?.click();
        return;
      }
      choose(u,{moveNotes:mobile.matches});
    };
    for(const b of document.querySelectorAll('[data-dimension]'))b.onclick=()=>{
      const enabled=b.getAttribute('aria-pressed')==='true';
      b.setAttribute('aria-pressed',String(!enabled));
      document.body.classList.toggle('hide-'+b.dataset.dimension,enabled);
    };
    notes.addEventListener('scroll',()=>{
      clearTimeout(scrollTimer);
      if(performance.now()<hold||mobile.matches||!$('#follow').checked||sourceMode!=='both')return;
      scrollTimer=setTimeout(()=>{
        const line=notes.getBoundingClientRect().top+Math.min(150,notes.clientHeight*.3);
        const u=visible.find(x=>row(x).getBoundingClientRect().bottom>line);
        if(u&&active!==u)choose(u,{moveNotes:false});
      },145);
    },{passive:true});
    addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input,select,textarea'))return;
      if(e.key==='/'&&!e.isComposing){
        const target=sourceMode==='source'?find:input;
        if(!target.disabled){e.preventDefault();target.focus();target.select();}
      }
      if(e.key==='Escape'&&sourceMode==='source')setMode('both');
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        if(e.target.closest('figure,table,.linked')?.scrollWidth>e.target.clientWidth)return;
        e.preventDefault();step(e.key==='ArrowRight'?1:-1);
      }
    });
    addEventListener('hashchange',()=>navigate(location.hash));
    mobile.addEventListener('change',()=>setMode(sourceMode));
  }
  async function init() {

    try {
      if(!validId)throw new Error('无效论文编号，请从 VLA-Radar 精读列表打开。');
      const response=await fetch(prefix+'data/close-readings/'+pid+'.json',{credentials:'omit',cache:'no-cache'});
      if(!response.ok)throw new Error('资源暂不可用（HTTP '+response.status+'）。');
      const data=await response.json();
      if(data.schemaVersion!==1 || data.paperId!==pid || !Array.isArray(data.sections) ||
         data.copyright?.originalFullTextRepublished!==false || data.copyright?.figuresMirrored!==false)
        throw new Error('精读内容校验未通过。');
      doc=data;
      for(const sec of data.sections)for(const u of sec.units){
        indexed.set(u.id,u);chapterOf.set(u,sec);all.push(u);
      }
      prepareToolbar();renderOutline();renderUnits();attachControls();
      if(location.hash)navigate(location.hash);
      if(!active)choose(all[0],{hash:false});
      window.RadarCloseReadingTest={paperId:pid,units:allUnits(doc),sections:doc.sections.length,visible:()=>visible.length};
    }catch(error){
      $('#reading-units').innerHTML='';
      $('#error').hidden=false;
      $('#error').textContent=error.message+' 可从原论文页直接阅读。';
      $('#search-status').textContent='未载入';
    }
  }
  init();
})();
