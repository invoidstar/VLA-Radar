/* VLA Radar — dependency-free static application. Search and reading state stay in-browser. */
'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const REPO = 'https://github.com/invoidstar/VLA-Radar/tree/main';
  const STORE = 'vla-radar.reading.v1';
  const PAGE_SIZE = 12;

  const TIME_UNKNOWN = 'undated';

  const statusText = {unread:'未读',reading:'阅读中',read:'已读'};
  const evidenceText = {checked:'已复核片段',notes:'笔记待复核',metadata:'出版 / 摘要证据'};
  const views = {radar:'My Radar',papers:'文献库','close-reading':'论文精读',reading:'我的阅读',leaderboards:'Benchmark',reader:'专注阅读',compare:'论文对比',coverage:'研究地图',about:'关于本站'};
  const paths = {
    sliders:'<path d="M3 6h4m4 0h10M3 18h10m4 0h4M3 12h12m4 0h2"/><circle cx="9" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 15h2m3 0h2"/>',
    chart:'<path d="M4 3v17h17M9 15v-4m5 4V5m5 10V8"/>',
    quote:'<path d="M4 14c0-4 2-7 6-8v3c-2 1-3 2-3 4h3v5H4Zm10 0c0-4 2-7 6-8v3c-2 1-3 2-3 4h3v5h-6Z"/>',
    library:'<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l3-1 4 15-3 1z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    shield:'<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6zM8 12l3 3 5-6"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    external:'<path d="M14 3h7v7M10 14 21 3M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6"/>',
    github:'<path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.8-1.6 6.8-7.3a5.7 5.7 0 0 0-1.5-4 5.3 5.3 0 0 0-.1-4S18 0 15 2a14 14 0 0 0-7 0C5 0 3.8 0 3.8 0a5.3 5.3 0 0 0-.1 4 5.7 5.7 0 0 0-1.5 4c0 5.7 3.5 6.9 6.8 7.3A3.5 3.5 0 0 0 8 18v4" transform="translate(1 1) scale(.91)"/>',
    link:'<path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.9)"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    reset:'<path d="M3 10a9 9 0 1 1 2 8M3 3v7h7"/>',
    sort:'<path d="M8 3v18m-4-4 4 4 4-4M15 5h6M15 10h4M15 15h2"/>',
    cards:'<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/>',
    table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M10 3v18"/>',
    edit:'<path d="m16 3 5 5-12 12-6 1 1-6zM13 6l5 5"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    spark:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    book:'<path d="M12 5c-4-3-8-2-10-1v16c3-1 6-2 10 1 4-3 7-2 10-1V4c-2-1-6-2-10 1zM12 5v16"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.book}</svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const math = s => window.RadarMath?.renderParagraphs?window.RadarMath.renderParagraphs(s):`<p>${esc(s)}</p>`;
  const norm = s => String(s||'').normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').replace(/π/g,'pi').replace(/τ/g,'tau').trim();
  function safeUrl(url){try{const u=new URL(url);return /^https?:$/.test(u.protocol)?u.href:'#';}catch{return '#';}}
  // A repository may contain only a paper, a project page or a release notice.
  const hasCode = p => p.codeStatus==='available' && safeUrl(p.resources?.code)!=='#';
  let searchClient, searchScores=new Map(), searchQuery="", renderSequence=0, detailSequence=0;
  let data,  topicMap={}, reading={}, storageAvailable=true;
  const facets=['topic','month','venue','status'];
  let state={view:'papers',q:'',topic:'',month:'',venue:'',status:'',resource:'',sort:'newest',layout:'cards',page:1};
  let filtered=[], toastTimer, queryTimer, lastFocused=null;
  function readState(){try{const raw=JSON.parse(localStorage.getItem(STORE)||'{}');reading=cleanReading(raw);}catch{reading={};}}
  function cleanReading(raw){
    const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
    const allowed=new Set((data?.papers||[]).map(p=>p.id));
    for(const [id,v]of Object.entries(raw)){
      if(!allowed.has(id)||!v||typeof v!=='object')continue;
      out[id]={status:['unread','reading','read'].includes(v.status)?v.status:'unread',saved:v.saved===true};
    }return out;
  }
  function saveState(){try{localStorage.setItem(STORE,JSON.stringify(reading));}catch{storageAvailable=false;notify('浏览器禁止本地保存；关闭页面前请导出备份。');}}
  const local = id => reading[id]||{status:'unread',saved:false};
  function notify(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3600);}
  function parseUrl(){
    const q=new URLSearchParams(location.search);
    const requested=q.get('view')==='topics'?'coverage':q.get('view');
    state.view=Object.hasOwn(views,requested)?requested:'papers';
    state.analysis=q.get('analysis')==='1';
    state.resource=q.get('resource')==='code'?'code':'';
    for(const k of ['q','topic','month','venue'])state[k]=(q.get(k)||'').slice(0,240);
    const sort=q.get('sort');
    state.sort=['newest','oldest','title'].includes(sort)?sort:defaultSort();
    state.page=1;
  }
  function defaultSort(){return state.q.trim()?'relevance':'newest';}
  function updateSort(){
    const opt=$('#sort option[value="relevance"]');
    opt.hidden=!state.q.trim();
    if(opt.hidden&&state.sort==='relevance')state.sort='newest';
    $('#sort').value=state.sort;
  }
  function setQuery(value){
    const wasEmpty=!state.q.trim();
    state.q=value;
    if(wasEmpty&&state.q.trim())state.sort='relevance';
    state.page=1;
    $('#clear-search').hidden=!value;
    ++renderSequence;
    updateSort();
  }
  function makeUrl(includePaper=true,publicOnly=false){
    const u=new URL(location.href);u.search='';u.hash='';
    const view=publicOnly&&state.view==='reading'?'papers':state.view;
    if(view!=='papers')u.searchParams.set('view',view);
    else if(state.analysis)u.searchParams.set('analysis','1');
    for(const k of ['q','topic','month','venue'])if(state[k])u.searchParams.set(k,state[k]);
    if(state.resource)u.searchParams.set('resource',state.resource);
    if(state.sort!==defaultSort())u.searchParams.set('sort',state.sort);
    if(view==='leaderboards'){const params=new URLSearchParams(location.search);for(const k of ['dataset','track','lbMetric','lbSource','lbTask','lbData','lbType','lbTeam','lbDim','lbHide','lbOrder','lbChart','lbTime','lbBrowse']){const v=params.get(k);if(v)u.searchParams.set(k,v);}}
    if(['reader','compare'].includes(view)){const params=new URLSearchParams(location.search);for(const k of ['paper','compare']){const v=params.get(k);if(v)u.searchParams.set(k,v);}}
    if(includePaper)u.hash=location.hash;
    return u;
  }
  function syncUrl(push=false){try{history[push?'pushState':'replaceState']({},'',makeUrl());}catch{/* local-file preview */}}
  function updateFilterLabel(){
    const toggle=$('#more-filters');
    const count=facets.filter(k=>state[k]).length;
    $('#filter-label').textContent=(toggle.getAttribute('aria-expanded')==='true'?'收起筛选':'筛选')+(count?' · '+count:'');
    $('#reset-filters').disabled=!(count||state.q||state.resource);
    $('#clear-search').hidden=!state.q;
    for(const k of facets)$('#filter-'+k).closest('label').classList.toggle('applied',Boolean(state[k]));

  }
  function updateControls(){
    updateFilterLabel();
    $('#search').value=state.q;

    for(const k of facets)$('#filter-'+k).value=state[k];
    $('#filter-code').setAttribute('aria-pressed',String(state.resource==='code'));
    updateSort();
    for(const layout of ['cards','table']){const el=$('#layout-'+layout);el.classList.toggle('active',layout===state.layout);el.setAttribute('aria-pressed',String(layout===state.layout));}
    $$('.nav-link[data-view]').forEach(el=>{el.classList.toggle('active',el.dataset.view===state.view);if(el.dataset.view===state.view)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    $$('.side-topic').forEach(el=>el.classList.toggle('active',el.dataset.topic===state.topic&&['papers','reading'].includes(state.view)));
    $('#breadcrumb').textContent=views[state.view];
  }
  function showView(){
    clearTimeout(queryTimer);
    showAnalysis();
    if(state.view!=='leaderboards')window.RadarResearch.cancelBoards();
    $('#hero').classList.toggle('hidden',state.view!=='papers');$('#stats').classList.toggle('hidden',state.view!=='papers');
    $('#library-section').classList.toggle('hidden',!['papers','reading'].includes(state.view));
    for(const v of ['radar','about','leaderboards','reader','compare','coverage','close-reading'])$('#'+v+'-section').classList.toggle('hidden',state.view!==v);
    $('#reading-notice').classList.toggle('hidden',state.view!=='reading');
    $('#section-title').textContent=state.view==='reading'?'我的阅读清单':'检索与筛选';
    $('#section-title').classList.toggle('visually-quiet',state.view!=='reading');
    updateControls();if(['papers','reading'].includes(state.view))renderResults();if(state.view==='leaderboards')window.RadarResearch.renderBoards($('#leaderboards-content'));
    if(state.view==='radar'){window.RadarWorkspace.leave();window.RadarTools.show($('#radar-content'));}else if(['reader','compare','coverage'].includes(state.view))window.RadarWorkspace.show(state.view);else window.RadarWorkspace.leave();
    if(state.view==='close-reading')window.RadarCloseReading?.show($('#close-reading-content'),data.closeReadings||[],data);
    document.title=`${views[state.view]} · VLA Research Radar`;
  }
  function goView(view){
    state.view=view;state.page=1;
    if(!['papers','reading'].includes(view))clearFilters();
    syncUrl(true);showView();closeSidebar();window.scrollTo({top:0,behavior:'smooth'});
  }
  function closeSidebar(){$('#sidebar').classList.remove('open');$('#mobile-menu').setAttribute('aria-expanded','false');}
  const monthOf=p=>p.firstPublished?.slice(0,7)||TIME_UNKNOWN;
  const monthLabel=m=>m===TIME_UNKNOWN?'首发月待核实':m.replace(/^(\d{4})-0?(\d+)$/,'$1 年 $2 月');
  const yearOf=p=>p.firstPublished?.slice(0,4)||'';
  function setupAnalysis(months){
    const picker=$('#analysis-year'),panel=$('#library-analysis');
    const years=[...new Set(months.map(m=>m.slice(0,4)))].sort();
    picker.innerHTML='<option value="">历年</option>'+years.slice().reverse().map(y=>`<option value="${y}">${y} 年</option>`).join('');
    picker.value=years.at(-1)||'';
    const readings=new Set((data.closeReadings||[]).map(x=>x.paperId));
    function render(){
      const year=picker.value;
      const corpus=data.papers.filter(p=>!year||year===yearOf(p));
      const unknown=corpus.filter(p=>!yearOf(p)).length;
      const codes=corpus.filter(hasCode).length;
      const close=corpus.filter(p=>readings.has(p.id)).length;
      const bins=year?Array.from({length:12},(_,i)=>year+'-'+String(i+1).padStart(2,'0')):years;
      const series=bins.map(key=>{
        const papers=corpus.filter(p=>(year?monthOf(p):yearOf(p))===key);
        return {key,n:papers.length,code:papers.filter(hasCode).length};
      });
      const max=Math.max(1,...series.map(x=>x.n));
      const topics=data.topics.map(t=>({...t,n:data.papers.filter(p=>p.topics.includes(t.id)).length})).sort((a,b)=>b.n-a.n);
      $('#analysis-body').innerHTML=`<div class="la-trend">
        <p><b>${corpus.length} 篇</b> · 精读 ${close} 篇 · 开源代码 ${codes} 篇（${Math.round(codes*100/Math.max(1,corpus.length))}%）</p>
        <div class="la-series">${series.map(({key,n,code})=>{
          const title=key+' 首发 '+n+' 篇，其中开源代码 '+code+' 篇';
          return `<button data-period="${key}" aria-label="${title}" title="${title}" ${n?'':'disabled'}>
            <b>${n}</b><i style="height:${n*72/max}%"><i style="height:${code*100/(n||1)}%"></i></i>
            <span>${year?Number(key.slice(-2)):key}</span></button>`;
        }).join('')}</div>
        <div class="la-legend"><span>首发篇数 / ${year?'月':'年'}</span><span>其中开源</span>
          ${unknown?`<button data-period="undated">首发月待核实 ${unknown} 篇 ↗</button>`:''}
        </div></div>
        <div class="la-topics"><p><b>全库研究方向</b> · 点击筛选相关论文</p>
          ${topics.map(t=>`<button data-field="${esc(t.id)}" ${t.n?'':'disabled'}><span>${esc(t.name)}</span><i><i style="width:${100*t.n/(topics[0].n||1)}%"></i></i><b>${t.n}</b></button>`).join('')}
        </div>`;
    }
    picker.onchange=render;
    $('#analysis-toggle').onclick=()=>{state.analysis=!state.analysis;syncUrl();showAnalysis();};
    panel.onclick=e=>{
      const hit=e.target.closest('[data-period],[data-field]');
      if(!hit)return;
      const {period,field}=hit.dataset;
      if(period?.length===4){picker.value=period;render();return;}
      clearFilters();
      if(field)state.topic=field;
      else state.month=period;
      syncUrl(true);updateControls();renderResults();
      $('#library-section').scrollIntoView({behavior:'smooth',block:'start'});
    };
    render();
  }
  function showAnalysis(){
    const open=state.view==='papers'&&state.analysis;
    $('#library-analysis').hidden=!open;
    $('#analysis-toggle').setAttribute('aria-expanded',String(open));
    $('#analysis-toggle').title=open?'收起文献统计':'展开文献统计';
  }
  function populate(){
    data.topics.forEach(t=>topicMap[t.id]=t);
    $('#nav-total').textContent=data.papers.length;
    $('#updated-at').textContent='更新 '+data.updatedAt.replaceAll('-','.');
    $('#side-topics').innerHTML=data.topics.map(t=>`<button class="side-topic ${esc(t.color)}" data-topic="${esc(t.id)}"><i class="topic-dot"></i><span>${esc(t.name)}</span><span class="topic-count">${data.papers.filter(p=>p.topics.includes(t.id)).length}</span></button>`).join('');
    const months=[...new Set(data.papers.map(monthOf))].filter(m=>m!==TIME_UNKNOWN).sort();
    const latest=months.at(-1)||TIME_UNKNOWN;
    setupAnalysis(months);
    const stats=[
      ['all',data.papers.length,'全部论文'],
      ['month',data.papers.filter(p=>monthOf(p)===latest).length,latest===TIME_UNKNOWN?'首发月待核实':Number(latest.slice(-2))+' 月首发'],
      ['code',data.papers.filter(hasCode).length,'开源代码'],
      ['close-reading',data.closeReadings?.length||0,'论文精读']
    ];
    const statIcons={all:'library',month:'calendar',code:'github','close-reading':'book'};
    $('#stats').innerHTML=stats.map(([key,count,label])=>`<button class="stat" data-jump="${key}" aria-label="查看${label}，${count} 篇">
      ${icon(statIcons[key])}<span class="stat-number">${count}</span><span class="stat-label">${label}</span>${icon('arrow')}
    </button>`).join('');
    $('#stats').onclick=e=>{
      const key=e.target.closest('[data-jump]')?.dataset.jump;
      if(!key)return;
      if(key==='close-reading')return goView(key);
      clearFilters();
      if(key==='month')state.month=latest;
      if(key==='code')state.resource='code';
      syncUrl(true);updateControls();renderResults();
      $('#library-section').scrollIntoView({behavior:'smooth',block:'start'});
    };
    const addOptions=(el,list)=>{$(el).insertAdjacentHTML('beforeend',list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join(''));};
    addOptions('#filter-topic',data.topics.map(t=>[t.id,t.name]));
    addOptions('#filter-month',[...months.slice().reverse(),...(data.papers.some(p=>monthOf(p)===TIME_UNKNOWN)?[TIME_UNKNOWN]:[])].map(m=>[m,monthLabel(m)]));
    addOptions('#filter-venue',[...new Set(data.papers.map(p=>p.venue))].sort().map(v=>[v,v]));
    if(/Mac|iPhone|iPad/.test(navigator.platform))$('.command-launch kbd').textContent='⌘ K';
    window.RadarResearch.configure(data);
    window.RadarWorkspace.configure(data,{notify,closePaper,hasCode,navigate:(view,params={})=>{if($('#paper-dialog').open)closePaper();const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('view',view);for(const [k,v]of Object.entries(params))if(v)u.searchParams.set(k,v);history.pushState({},'',u);parseUrl();showView();closeSidebar();window.scrollTo({top:0,behavior:'instant'});},filtered:()=>filtered,local,setStatus:(id,status)=>{if(!['unread','reading','read'].includes(status))return;reading[id]={...local(id),status};saveState();renderResults();},copy,download});
    searchClient=window.RadarSearchClient.create(data.searchUrl,window.__RADAR_DATA__?data:null);

  }

  // Damerau-Levenshtein is only used for Latin title/tag words; numeric evidence is never fuzzy-matched.
  let cachedHighlightQuery=null,cachedHighlightRegex=null;
  function highlight(text){
    if(!state.q)return esc(text);
    if(cachedHighlightQuery!==state.q){
      cachedHighlightQuery=state.q;
      const terms=norm(state.q).split(/\s+/).filter(x=>x.length>1).sort((a,b)=>b.length-a.length);
      if(!terms.length)cachedHighlightRegex=null;
      else{
        const pattern=terms.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
        try{cachedHighlightRegex=new RegExp(pattern,'gi');}catch{cachedHighlightRegex=null;}
      }
    }
    if(!cachedHighlightRegex)return esc(text);
    try{
      const re=cachedHighlightRegex;re.lastIndex=0;
      let out='',at=0;String(text).replace(re,(hit,pos)=>{out+=esc(String(text).slice(at,pos))+'<mark>'+esc(hit)+'</mark>';at=pos+hit.length;return hit;});return out+esc(String(text).slice(at));
    }catch{return esc(text);}
  }
  // Each menu shows how many papers would match after changing just that field.
  function updateOptions(counts){
    for(const name of facets){
      const select=$('#filter-'+name);
      for(const option of select.options){
        if(!option.value)continue;
        const label=option.dataset.label??=option.textContent;
        const next=option.selected?label:label+' ('+(counts[name].get(option.value)||0)+')';
        if(option.textContent!==next)option.textContent=next;
      }
    }
  }
  function getFiltered(){
    const query=norm(state.q);
    const matches=[];
    const counts=Object.fromEntries(facets.map(name=>[name,new Map()]));
    for(const p of data.papers){
      const l=local(p.id);
      if(state.view==='reading'&&!l.saved&&l.status==='unread')continue;
      if(state.resource==='code'&&!hasCode(p))continue;
      const relevance=query?(searchQuery===query?searchScores.get(p.id):0):1;
      if(!relevance)continue;
      const values={topic:p.topics,month:[monthOf(p)],venue:[p.venue],status:l.saved?[l.status,'saved']:[l.status]};
      const failed=facets.filter(k=>state[k]&&!values[k].includes(state[k]));
      if(failed.length>1)continue;
      for(const k of failed.length?failed:facets){
        for(const value of values[k])counts[k].set(value,(counts[k].get(value)||0)+1);
      }
      if(!failed.length)matches.push({paper:p,relevance});
    }
    updateOptions(counts);
    matches.sort((a,b)=>{
      if(state.sort==='relevance'&&b.relevance!==a.relevance)return b.relevance-a.relevance;
      if(state.sort==='title')return a.paper.name.localeCompare(b.paper.name,'en');
      const ad=a.paper.firstPublished,bd=b.paper.firstPublished;
      if(!ad&&!bd)return a.paper.id.localeCompare(b.paper.id);if(!ad)return 1;if(!bd)return -1;
      return state.sort==='oldest'?ad.localeCompare(bd):bd.localeCompare(ad);
    });return matches.map(x=>x.paper);
  }

  function resourcesHtml(p,compact=false){const r=p.resources||{},items=[];if(r.project)items.push(['project','项目主页',r.project,'external']);if(r.code)items.push(hasCode(p)?['code','开源代码',r.code,'github']:['repository','资料仓库',r.code,'github']);return items.length?`<div class="paper-resources ${compact?'compact':''}" aria-label="官方资源">${items.map(([kind,label,href,ico])=>`<a class="paper-resource ${kind}" href="${esc(safeUrl(href))}" target="_blank" rel="noopener noreferrer">${icon(ico)}${label}</a>`).join('')}</div>`:'';}

  function relationsHtml(p){
    const rel=p.relations||{},previous=rel.previous||[],followups=rel.followups||[],series=rel.series||[];
    if(!previous.length&&!followups.length&&!series.length)return '';
    const relationButton=item=>`<button class="tag" data-paper="${esc(item.paperId)}" title="${esc(item.title||item.name)}">${esc(item.name||item.paperId)}</button>`;
    const evidence=sources=>(sources||[]).slice(0,2).map(s=>`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${icon('external')}${esc(s.label)}</a>`).join('');
    const blocks=[];
    if(previous.length)blocks.push(`<div class="relation-block"><label>Previous / Builds on</label><div class="paper-tags">${previous.map(relationButton).join('')}</div>${previous.map(x=>`<p><strong>${x.type==='extends'?'Extends':'Follow-up of'} · ${esc(x.name)}</strong> — ${esc(x.note)}</p><div class="source-links compact">${evidence(x.sources)}</div>`).join('')}</div>`);
    if(followups.length)blocks.push(`<div class="relation-block"><label>Follow-up</label><div class="paper-tags">${followups.map(relationButton).join('')}</div>${followups.map(x=>`<p><strong>${x.type==='extends'?'Extended by':'Followed by'} · ${esc(x.name)}</strong> — ${esc(x.note)}</p><div class="source-links compact">${evidence(x.sources)}</div>`).join('')}</div>`);
    for(const group of series)blocks.push(`<div class="relation-block"><label>Same Series · ${esc(group.name)}</label><div class="paper-tags">${(group.members||[]).map(relationButton).join('')}</div><p>${esc(group.note)}</p><div class="source-links compact">${evidence(group.sources)}</div></div>`);
    return `<section class="detail-section relation-section"><h3>${icon('link')}论文关系</h3>${blocks.join('')}<small>仅展示已在 VLA-Radar 中收录、并有公开来源核验的直接关系；同机构或仅使用相同 backbone 不自动建立关系。</small></section>`;
  }

  function reproducibilityHtml(p){
    const view=p.reproducibility||{},items=view.items||{};
    const labels={project:'Project',code:'Code',weights:'Weights',dataset:'Dataset',training:'Training',inference:'Inference',evaluation:'Evaluation',license:'License'};
    const statusText={available:'可用',partial:'部分开放',unavailable:'未开放',unknown:'未核验'};
    const order=['project','code','weights','dataset','training','inference','evaluation','license'];
    const cards=order.map(dim=>{
      const item=items[dim]||{status:'unknown',note:'Not yet independently audited in VLA-Radar.',url:null,source:null};
      const action=item.url?`<a href="${esc(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">访问资源 ${icon('external')}</a>`:'';
      const evidence=item.source&&item.source!==item.url?`<a class="repro-evidence" href="${esc(safeUrl(item.source))}" target="_blank" rel="noopener noreferrer">核验来源</a>`:'';
      return `<div class="repro-item ${esc(item.status)}" data-repro-dim="${esc(dim)}"><div class="repro-item-top"><span>${esc(labels[dim])}</span><strong>${esc(statusText[item.status]||item.status)}</strong></div><p>${esc(item.note||'')}</p><div class="repro-links">${action}${evidence}</div></div>`;
    }).join('');
    const level=view.level==='deep'?'深度逐维审计':view.level==='baseline'?'基础官方资源核验':'资源状态未审计';
    const auditNote=view.note?`<p class="repro-audit-note">${esc(view.note)}</p>`:'';
    return `<section class="reproducibility-card"><div class="repro-heading"><h3>${icon('check')}Reproducibility Card</h3><small>${view.verifiedAt?`${level} · ${esc(view.verifiedAt)}`:'Project / Code 来自官方资源 registry；其余维度待逐项核验'}</small></div>${auditNote}<div class="repro-grid">${cards}</div><p class="repro-note">可用 = 有公开且可执行资源；部分开放 = 只开放部分复现链路；未开放 = 官方明确未发布；未核验 ≠ 不存在。Baseline 仅表示已检查当前官方入口，不等于逐维深审。</p></section>`;
  }

  function baseReproducibility(p){
    const resources=p.resources||{},items={};
    for(const dim of ['project','code','weights','dataset','training','inference','evaluation','license']){
      if(dim==='project'&&resources.project){const url=resources.project;items[dim]={status:'available',note:'Official project page',url,source:url};}
      else if(dim==='code'&&resources.code){const url=resources.code;items[dim]={status:p.codeStatus||'unknown',note:hasCode(p)?'作者提供的公开代码。':'作者提供的资料仓库。',url,source:url};}
      else items[dim]={status:'unknown',note:'Not yet independently audited in VLA-Radar.',url:null,source:null};
    }
    return {verifiedAt:null,level:null,note:'No reproducibility audit record yet.',items};
  }
  async function loadReproducibility(p){
    const fallback=baseReproducibility(p);
    if(!p.reproducibilityUrl)return fallback;
    try{
      // Re-use the bounded in-session shard cache; keep the previous fallback semantics.
      const payload=await window.RadarRuntime.loadJson(p.reproducibilityUrl);
      if(payload.schemaVersion!==1||payload.paperId!==p.id||!payload.items)throw new Error('invalid reproducibility shard');
      return {verifiedAt:payload.verifiedAt||null,level:payload.level||null,note:payload.note||'',items:payload.items};
    }catch(error){console.warn('Reproducibility card:',error.message);return fallback;}
  }

  function saveButton(p){const saved=local(p.id).saved;return `<button class="save-btn ${saved?'saved':''}" data-save="${p.id}" aria-label="${saved?'取消收藏':'收藏'} ${esc(p.name)}" aria-pressed="${saved}">${icon('bookmark')}</button>`;}
  function topicButton(p){
    const t=topicMap[p.topics[0]];
    return `<button class="topic-label ${esc(t.color)}" data-topic="${esc(t.id)}" title="筛选${esc(t.name)}"><i class="topic-dot"></i>${esc(t.name)}</button>`;
  }
  function card(p){
    const l=local(p.id);
    return `<article class="paper-card${hasCode(p)?' has-code':''}">
      <header class="paper-card-top">
        <div class="paper-heading">
          <button class="paper-name" data-paper="${p.id}">${highlight(p.name)}</button>
          ${topicButton(p)}
          ${l.status!=='unread'?`<span class="read-badge">${statusText[l.status]}</span>`:''}
        </div>
        ${saveButton(p)}
      </header>
      <p class="paper-title" lang="en">${highlight(p.title)}</p>
      <div class="paper-meta">
        <span class="venue-label">${esc(p.venue)}</span>
        <time>${esc(p.firstPublished||'首发待核验')}</time>
        <span class="team-short" title="${esc(p.team)}">${highlight(p.team.split('\n')[0])}</span>
      </div>
      <div class="finding-preview"><span class="finding-label">核心结论</span><span class="finding-text">${highlight(p.findings)}</span></div>
      <footer class="paper-card-bottom">
        <div class="paper-attributes">
          ${resourcesHtml(p,true)}
          <div class="paper-tags">${p.tags.slice(0,3).map(tag=>`<button class="tag" data-query="${esc(tag)}">${esc(tag)}</button>`).join('')}</div>
        </div>
        <div class="paper-card-actions">
          <button class="compare-pick" data-compare="${p.id}" aria-label="加入对比 ${esc(p.name)}">＋ 对比</button>
          <button class="follow-pick" data-follow-paper="${p.id}" aria-pressed="false">＋ 关注</button>
          <button class="focus-pick" data-focus="${p.id}">${icon('book')}专注阅读</button>
          <button class="detail-btn" data-paper="${p.id}">阅读笔记 ${icon('arrow')}</button>
        </div>
      </footer>
    </article>`;
  }
  function table(papers){
    return `<div class="table-scroll"><table class="papers-table">
      <thead><tr><th>论文 / 团队</th><th>方向</th><th>首发 / 出处</th><th>核心结论</th><th>收藏</th></tr></thead>
      <tbody>${papers.map(p=>`<tr${hasCode(p)?' class="has-code"':''}>
        <td class="table-name"><button class="paper-name" data-paper="${p.id}">${highlight(p.name)}</button>
          <div class="table-sub">${highlight(p.team.split('\n')[0])}</div>${resourcesHtml(p,true)}</td>
        <td>${topicButton(p)}</td>
        <td class="table-small"><time>${esc(p.firstPublished||'待核验')}</time><div>${esc(p.venue)}</div></td>
        <td class="table-finding">${highlight(p.findings)}</td>
        <td>${saveButton(p)}</td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  function setResultActions(ready){
    $('#export-csv').disabled=!ready;
    $('.section-tools [data-workspace-export]').disabled=!ready;
  }
  async function renderResults(){
    clearTimeout(queryTimer);
    updateSort();
    updateFilterLabel();
    const request=++renderSequence,query=norm(state.q);
    if(query&&query!==searchQuery){
      setResultActions(false);
      $('#result-count').textContent='正在检索…';
      try{const found=await searchClient.query(query);if(request!==renderSequence)return;searchScores=new Map(found);searchQuery=query;}
      catch(error){if(request!==renderSequence)return;$('#result-count').textContent='检索索引暂不可用';$('#results').innerHTML='<p class="research-warning">请重新检索或刷新重试。</p>';return;}
    }
    if(request!==renderSequence)return;
    filtered=getFiltered();
    setResultActions(filtered.length>0);
    const pages=Math.ceil(filtered.length/PAGE_SIZE);state.page=Math.max(1,Math.min(state.page,pages||1));
    $('#result-count').textContent=`${filtered.length} 篇文献`;
    const filters=[['q',state.q&&'检索 · '+state.q],['topic',topicMap[state.topic]?.name],
      ['resource',state.resource&&'开源代码'],['month',state.month&&monthLabel(state.month)],
      ['venue',state.venue],['status',state.status==='saved'?'已收藏':statusText[state.status]]].filter(([,v])=>v);
    $('#active-filters').innerHTML=filters.map(([key,v])=>`<button class="filter-chip" data-clear="${key}" aria-label="移除筛选 ${esc(v)}">${esc(v)}${icon('close')}</button>`).join('')
      +(filters.length>1?'<button class="clear-all" data-reset="true">全部清除</button>':'');
    if(!filtered.length){const isReading=state.view==='reading'&&!Object.keys(reading).some(id=>local(id).saved||local(id).status!=='unread');$('#results').innerHTML=`<div class="empty-state">${icon(isReading?'bookmark':'search')}<h3>${isReading?'从一篇感兴趣的论文开始':'没有找到匹配的文献'}</h3><p>${isReading?'在文献卡片上点击收藏，或在详情中标记阅读状态。清单只保存在当前浏览器。':'试试减少关键词、改用方法名或清除筛选。'}</p><button class="btn" ${isReading?'data-view="papers"':'data-reset="true"'}>${isReading?'去浏览文献':'清除筛选'}</button></div>`;$('#pagination').innerHTML='';return;}
    const page=filtered.slice((state.page-1)*PAGE_SIZE,state.page*PAGE_SIZE);
    $('#results').innerHTML=state.layout==='table'?table(page):`<div class="paper-list">${page.map(card).join('')}</div>`;
    window.RadarExperience?.refreshPicks();
    $('#pagination').innerHTML=pages<=1?`<span>已显示全部 ${filtered.length} 篇</span>`:`<button data-page="${state.page-1}" ${state.page===1?'disabled':''} aria-label="上一页">←</button>${window.RadarResearch.pageWindow(state.page,pages).map(n=>n===null?'<span>…</span>':`<button data-page="${n}" class="${state.page===n?'active':''}" ${state.page===n?'aria-current="page"':''}>${n}</button>`).join('')}<button data-page="${state.page+1}" ${state.page===pages?'disabled':''} aria-label="下一页">→</button><span>每页 ${PAGE_SIZE} 篇 · 共 ${filtered.length} 篇</span>`;
  }
  function setSearch(q){setQuery(q);state.sort='relevance';state.view='papers';state.page=1;syncUrl();showView();$('#search').focus();}
  function clearFilters(){clearTimeout(queryTimer);for(const key of ['q',...facets,'resource'])state[key]='';state.page=1;if(state.sort==='relevance')state.sort='newest';}
  function resetFilters(){clearFilters();syncUrl();updateControls();renderResults();}
  function toggleSave(id){reading[id]={...local(id),saved:!local(id).saved};saveState();renderResults();if($('#paper-dialog').open)renderDetail(id);notify(local(id).saved?'已加入本地阅读清单':'已取消收藏');}
  async function renderDetail(id){
    const brief=data.papers.find(p=>p.id===id);if(!brief)return;const request=++detailSequence;
    // Show the source-backed summary immediately; do not make the full note wait for
    // an unrelated Reproducibility request (which can be slow on some networks).
    $('#paper-detail').innerHTML='<h2 id="dialog-title">'+esc(brief.name)+'</h2><p class="dialog-full-title">'+esc(brief.title)+'</p><p class="detail-prose">'+esc(brief.findings)+'</p><p role="status">正在载入详细笔记…</p>';
    const reproPromise=loadReproducibility(brief);
    let p=brief,detailRecord=null;
    try{
      detailRecord=await window.RadarResearch.detail(brief);
      if(request!==detailSequence)return;
      if(detailRecord)p={...detailRecord.paper,detailUrl:brief.detailUrl,resultUrl:brief.resultUrl,codeStatus:brief.codeStatus,resources:brief.resources||{},relations:brief.relations||{previous:[],followups:[],series:[]},reproducibility:baseReproducibility(brief)};
    }catch(error){
      if(request!==detailSequence)return;
      $('#paper-detail').innerHTML='<h2 id="dialog-title">'+esc(brief.name)+'</h2><p class="research-warning">详细笔记暂不可用，网站可能已更新。请刷新页面后重试。</p>';
      return;
    }
    const l=local(id);
    const edition=(data.closeReadings||[]).find(entry=>entry.paperId===p.id);
    $('#paper-detail').innerHTML=`<div class="dialog-labels"><span class="venue-label">${esc(p.venue)}</span>${p.topics.map(t=>`<button class="tag" data-topic="${esc(t)}">${esc(topicMap[t].name)}</button>`).join('')}</div><h2 id="dialog-title">${esc(p.name)}</h2><p class="dialog-full-title">${esc(p.title)}</p><div class="dialog-team">${esc(p.team)}</div>
      <div class="quick-note-tools">
        ${edition?`<a class="btn primary" href="${esc(edition.href)}">逐段精读 ↗</a>`:''}
        <button class="btn${edition?'':' primary'}" data-focus="${p.id}">专注阅读 ↗</button>
        <button class="btn" data-compare="${p.id}">＋ 加入对比</button>
        ${edition?`<span>${edition.units} 条批注 · ${esc(edition.sourceVersion)}</span>`:''}
      </div>
      <details class="date-grid">
        <summary>首次公开 ${esc(p.firstPublished||p.dateNote)} · 发表与版本信息</summary>
        <div class="wide"><label>日期口径</label><span>${esc(p.dateNote||'按原始来源的首发日记录。')}</span></div>
        <div class="wide"><label>发表状态与阅读版本</label><span>${esc(p.publicationStatus).replaceAll('\n',' · ')}<br>${esc(p.versionNote)}</span></div>
      </details>
      <section class="detail-section"><h3><span class="num">01</span>核心贡献</h3><div class="detail-prose">${math(p.contribution)}</div></section>
      <section class="detail-section results-box"><h3><span class="num">02</span>具体结论与数据 <small>· 作者报告</small></h3><div class="detail-prose">${math(p.findings)}</div></section>
      <section class="detail-section limit-box"><h3>${icon('info')}实验局限</h3><div class="detail-prose">${math(p.limitations)}</div></section>
      <section class="detail-section"><h3><span class="num">03</span>阅读启示</h3><div class="detail-prose">${math(p.insight)}</div></section>
      <section class="detail-section"><h3><span class="num">04</span>重点读什么</h3><div class="detail-prose">${math(p.readingFocus)}</div></section>
      <div class="evidence-status"><strong>${evidenceText[p.evidence]||'待核验'}</strong> · ${esc(p.evidenceNote)}</div>
      ${relationsHtml(p)}
      ${reproducibilityHtml(p)}
      ${resourcesHtml(p)}
      <div class="source-links">${p.sources.map(s=>`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${icon('external')}${esc(s.label)}</a>`).join('')}</div>
      <div class="dialog-actions"><div class="action-group"><a class="btn primary" href="${esc(safeUrl(p.paperUrl))}" target="_blank" rel="noopener noreferrer">阅读原文 ${icon('external')}</a><button class="btn" data-save="${p.id}">${icon('bookmark')}${l.saved?'已收藏':'收藏'}</button><button class="btn" data-bib="${p.id}">BibTeX</button><button class="btn" data-share-paper="${p.id}">${icon('link')}分享</button></div><label class="status-label">本地进度<select class="status-select" id="detail-status" data-id="${p.id}">${Object.entries(statusText).map(([v,t])=>`<option value="${v}" ${l.status===v?'selected':''}>${t}</option>`).join('')}</select></label></div>`;
    const host=$('#paper-detail');
    // Pass the already fetched note to avoid a second detail resolution.
    window.RadarResearch.enhance(p,host,detailRecord);
    // Update only the resource panel when ready; do not rebuild or scroll the note.
    reproPromise.then(view=>{
      if(request!==detailSequence || !host.isConnected)return;
      const panel=host.querySelector('.reproducibility-card');
      if(panel)panel.outerHTML=reproducibilityHtml({...p,reproducibility:view});
    });
  }
  function openPaper(id,update=true){if(!data.papers.some(p=>p.id===id)){notify('文献记录不存在或已移除');return;}lastFocused=document.activeElement;renderDetail(id);const d=$('#paper-dialog');if(!d.open)d.showModal();$('#paper-detail').parentElement.scrollTop=0;if(update){const u=makeUrl(false);u.hash='paper='+encodeURIComponent(id);try{history.pushState({},'',u);}catch{}}document.title=data.papers.find(p=>p.id===id).name+' · VLA Research Radar';}
  function closePaper(){detailSequence++;const d=$('#paper-dialog');if(d.open)d.close();if(location.hash.startsWith('#paper=')){const u=new URL(location.href);u.hash='';try{history.replaceState({},'',u);}catch{}}document.title=`${views[state.view]} · VLA Research Radar`;if(lastFocused?.isConnected)lastFocused.focus();}
  function hashPaper(){const m=location.hash.match(/^#paper=(p\d+)$/);if(m)openPaper(m[1],false);else if($('#paper-dialog').open)$('#paper-dialog').close();}
  async function copy(text,success){try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(text);else{const el=document.createElement('textarea');el.value=text;el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();if(!ok)throw new Error('clipboard unavailable');}notify(success);}catch{notify('浏览器未允许复制，请从地址栏或下载文件中获取。');}}
  function download(name,text,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  async function exportCsv(){
    const snapshot=filtered.slice();let exportRows;
    try{const response=await fetch('data/papers.json',{credentials:'omit',cache:'no-cache'});if(!response.ok)throw new Error();const all=new Map((await response.json()).papers.map(p=>[p.id,p]));exportRows=snapshot.map(p=>all.get(p.id)).filter(Boolean);}
    catch(error){notify('完整导出数据暂不可用，请重试。');return;}
    const cols=[['论文简称','name'],['论文题目','title'],['作者团队','team'],['出处','venue'],['发表状态','publicationStatus'],['首次公开','firstPublished'],['日期口径','dateNote'],['首发月份',p=>monthOf(p)===TIME_UNKNOWN?'':monthOf(p)],['阅读版本','versionNote'],['研究方向',p=>p.topics.map(t=>topicMap[t].name).join(' / ')],['核心贡献','contribution'],['具体结论','findings'],['证据边界','limitations'],['阅读启示','insight'],['重点阅读','readingFocus'],['证据状态',p=>evidenceText[p.evidence]],['原始来源',p=>p.sources.map(s=>s.url).join('\n')]];
    const cell=x=>{let s=String(x??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
    const lines=[cols.map(c=>cell(c[0])).join(',')];for(const p of exportRows)lines.push(cols.map(([,k])=>cell(typeof k==='function'?k(p):p[k])).join(','));
    download('vla-radar-papers.csv','\uFEFF'+lines.join('\r\n'),'text/csv');notify(`已导出 ${exportRows.length} 篇公开记录，不含阅读状态。`);
  }
  function exportReading(){download('vla-radar-reading-backup.json',JSON.stringify({format:'vla-radar-reading',version:1,exportedAt:new Date().toISOString(),papers:reading},null,2));notify('阅读备份已导出；请勿提交到公开仓库。');}
  async function importReading(file){
    if(!file)return;if(file.size>1000000){notify('备份文件过大，未导入。');return;}
    try{const parsed=JSON.parse(await file.text());if(parsed.format!=='vla-radar-reading'||parsed.version!==1||!parsed.papers||typeof parsed.papers!=='object'||Array.isArray(parsed.papers))throw new Error('invalid');
      const recovered=cleanReading(parsed.papers);if(!Object.keys(recovered).length){notify('没有与当前文献库匹配的阅读记录。');return;}
      reading={...reading,...recovered};saveState();renderResults();notify(`已恢复 ${Object.keys(recovered).length} 条本地记录。`);
    }catch{notify('不是有效的 VLA Radar 阅读备份，未修改现有记录。');}finally{$('#reading-file').value='';}
  }
  function bibtex(id){const p=data.papers.find(p=>p.id===id);if(!p)return;const clean=s=>String(s).replace(/[{}\\]/g,'').replaceAll('\n',' ');const year=yearOf(p)||'n.d.';let out=`@misc{${p.id}_${year},\n  title = {${clean(p.title)}},\n  year = {${year}},\n  url = {${safeUrl(p.paperUrl)}}`;
    if(p.arxiv)out+=`,\n  eprint = {${p.arxiv}},\n  archivePrefix = {arXiv}`;if(p.doi)out+=`,\n  doi = {${clean(p.doi)}}`;out+='\n}\n';
    // Affiliation strings are not repurposed as a complete author list.
    download(p.id+'.bib',out,'application/x-bibtex');notify('已导出基础 BibTeX；完整作者与最终出版信息请从原文补齐。');
  }
  function bind(){
    document.addEventListener('click',e=>{
      const el=e.target.closest('button,a');if(!el)return;
      if(el.dataset.focus){e.preventDefault();window.RadarWorkspace.action('focus',el.dataset.focus);}
      else if(el.dataset.compare){e.preventDefault();window.RadarWorkspace.action('compare',el.dataset.compare);}
      else if(el.dataset.workspaceExport){window.RadarWorkspace.action('export');}
      else if(el.dataset.view){e.preventDefault();if($('#paper-dialog').open)closePaper();goView(el.dataset.view);}
      else if(el.hasAttribute('data-query')){setSearch(el.dataset.query);}
      else if(el.dataset.topic){if($('#paper-dialog').open)closePaper();state.topic=el.dataset.topic;state.view='papers';state.page=1;syncUrl(true);showView();closeSidebar();$('#library-section').scrollIntoView({behavior:'smooth',block:'start'});}

      else if(el.dataset.paper)openPaper(el.dataset.paper);
      else if(el.dataset.save)toggleSave(el.dataset.save);
      else if(el.dataset.page){state.page=Number(el.dataset.page);renderResults();$('#library-section').scrollIntoView({behavior:'smooth',block:'start'});}
      else if(el.dataset.clear){state[el.dataset.clear]='';if(el.dataset.clear==='q'&&state.sort==='relevance')state.sort='newest';state.page=1;syncUrl();updateControls();renderResults();}
      else if(el.dataset.reset)resetFilters();
      else if(el.dataset.bib)window.RadarWorkspace.action('cite',el.dataset.bib);
      else if(el.dataset.sharePaper){const u=makeUrl(false,true);u.hash='paper='+el.dataset.sharePaper;copy(u.href,'已复制论文链接，不含本地阅读状态。');}
    });
    // First search pays for the full-text index only after focus or pointer intent.
    $('#search').addEventListener('focus',()=>searchClient?.warmup());
    $('#search').addEventListener('pointerenter',()=>searchClient?.warmup(),{passive:true});
    // Prefetch only the hovered/focused detail or Benchmark index. No startup
    // search, detail, or board data requests are introduced.
    let intentTimer;
    function intentPrefetch(el){
      if(el.dataset.paper){
        const brief=data?.papers.find(p=>p.id===el.dataset.paper);
        if(brief){window.RadarResearch.detail(brief).catch(()=>{});if(brief.reproducibilityUrl)window.RadarRuntime.loadJson(brief.reproducibilityUrl).catch(()=>{});}
      }else if(el.dataset.view==='leaderboards')window.RadarResearch.prefetchBoards().catch(()=>{});
    }
    document.addEventListener('pointerover',e=>{
      const el=e.target.closest?.('[data-paper], [data-view="leaderboards"]');if(!el)return;
      clearTimeout(intentTimer);intentTimer=setTimeout(()=>intentPrefetch(el),100);
    },{passive:true});
    document.addEventListener('focusin',e=>{
      const el=e.target.closest?.('[data-paper], [data-view="leaderboards"]');
      if(el){clearTimeout(intentTimer);intentPrefetch(el);}
    });
    // Keep the typed value immediately, even when another filter changes during debounce.
    const search=$('#search');
    $('#result-count').addEventListener('click',()=>{
      search.focus({preventScroll:true});
      $('.search-panel').scrollIntoView({block:'start'});
    });
    const toolbar=$('.results-toolbar');
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
      toolbar.classList.toggle('pinned',entry.boundingClientRect.bottom<=0);
    }).observe($('.search-panel'));
    search.addEventListener('input',e=>{
      clearTimeout(queryTimer);
      setQuery(search.value);updateFilterLabel();setResultActions(false);
      if(!e.isComposing)queryTimer=setTimeout(()=>{syncUrl();renderResults();},160);
    });
    search.addEventListener('compositionend',()=>{
      setQuery(search.value);syncUrl();renderResults();
    });
    function clearSearch(){
      search.value='';setQuery('');syncUrl();renderResults();search.focus();
    }
    $('#clear-search').addEventListener('click',clearSearch);
    search.addEventListener('keydown',e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'&&search.value){e.preventDefault();clearSearch();}
      if(e.key==='Enter'){e.preventDefault();syncUrl();renderResults();}
    });
    for(const key of facets)$('#filter-'+key).addEventListener('change',e=>{
      state[key]=e.target.value;state.page=1;syncUrl();updateControls();renderResults();
    });

    $('#filter-code').addEventListener('click',()=>{
      state.resource=state.resource==='code'?'':'code';
      state.page=1;
      syncUrl(true);updateControls();renderResults();
    });
    $('#sort').addEventListener('change',e=>{state.sort=e.target.value;state.page=1;syncUrl();renderResults();});
    for(const layout of ['cards','table'])$('#layout-'+layout).addEventListener('click',()=>{state.layout=layout;updateControls();renderResults();});
    $('#more-filters').addEventListener('click',event=>{
      const open=event.currentTarget.getAttribute('aria-expanded')!=='true';
      event.currentTarget.setAttribute('aria-expanded',String(open));
      updateFilterLabel();
    });
    $('#reset-filters').addEventListener('click',resetFilters);$('#export-csv').addEventListener('click',exportCsv);
    $('#share-search').addEventListener('click',()=>copy(makeUrl(false,true).href,'已复制筛选链接。'));
    $('#export-all-json').addEventListener('click',async()=>{try{const r=await fetch('data/papers.json',{credentials:'omit'});if(!r.ok)throw new Error();download('papers.json',await r.text());}catch{notify('公开导出暂不可用，请刷新重试。');}});
    $('#export-reading').addEventListener('click',exportReading);$('#import-reading').addEventListener('click',()=>$('#reading-file').click());$('#reading-file').addEventListener('change',e=>importReading(e.target.files[0]));
    $('#close-dialog').addEventListener('click',closePaper);$('#paper-dialog').addEventListener('cancel',e=>{e.preventDefault();closePaper();});$('#paper-dialog').addEventListener('click',e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePaper();}});
    $('#paper-detail').addEventListener('change',e=>{if(e.target.id==='detail-status'){const id=e.target.dataset.id;reading[id]={...local(id),status:e.target.value};saveState();renderResults();notify('阅读状态已保存在当前浏览器。');}});
    $('#mobile-menu').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#mobile-menu').setAttribute('aria-expanded',String(open));});
    document.addEventListener('click',e=>{if($('#sidebar').classList.contains('open')&&!e.target.closest('#sidebar')&&!e.target.closest('#mobile-menu'))closeSidebar();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSidebar();});
    window.addEventListener('popstate',()=>{parseUrl();showView();hashPaper();});
    window.addEventListener('storage',e=>{if(e.key===STORE){readState();renderResults();const m=location.hash.match(/^#paper=(p\d+)$/);if(m&&$('#paper-dialog').open)renderDetail(m[1]);}});
  }
  async function start(){
    $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
    try{
      if(window.__RADAR_DATA__)data=window.__RADAR_DATA__;
      else{const response=await fetch('data/library.json',{cache:'no-cache',credentials:'omit'});if(!response.ok)throw new Error('HTTP '+response.status);data=await response.json();}

      if(data.schemaVersion!==1||!Array.isArray(data.papers)||!Array.isArray(data.topics))throw new Error('Unsupported data format');
      for(const p of data.papers)if(!p.id||!p.name||!p.title||!Array.isArray(p.topics))throw new Error('Invalid paper record');
      readState();parseUrl();populate();bind();showView();hashPaper();
      window.RadarTest={search:async q=>(await searchClient.query(q)).map(e=>e[0]),count:data.papers.length};
    }catch(error){console.error('VLA Radar could not load:',error);$('#updated-at').textContent='数据暂未载入';$('#result-count').textContent='载入失败';$('#results').innerHTML=`<div class="empty-state">${icon('info')}<h3>暂时无法读取文献数据</h3><p>请刷新页面或稍后重试。</p><a class="btn" href="${REPO}" target="_blank" rel="noopener noreferrer">前往 GitHub 查看数据</a></div>`;}
  }
  start();
})();
