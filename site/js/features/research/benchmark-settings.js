/* Default Benchmark view: Evaluation Setting -> independent result reports. */
'use strict';
(function(g){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=v=>{try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'#';}catch{return '#';}};
  const value=(v,unit)=>v==null?'—':esc(v)+(unit==='percent'?'%':unit==='seconds'?' s':'');
  function direction(setting,order,metric){if(order==='asc'||order==='desc')return order;const dir=setting?.columnMeta?.[metric]?.direction||setting.direction;return dir==='lower'?'asc':'desc';}
  function sortRows(rows,setting,metric,order='auto'){
    if(order==='source')return [...rows];
    const dir=direction(setting,order,metric),sign=dir==='asc'?1:-1;
    return rows.map((r,i)=>({r,i,v:Number.isFinite(r.values?.[metric])?r.values[metric]:null}))
      .sort((a,b)=>{if(a.v===null&&b.v===null)return a.i-b.i;if(a.v===null)return 1;if(b.v===null)return -1;return (a.v-b.v)*sign||a.i-b.i;})
      .map(x=>x.r);
  }
  function searchNorm(value){return String(value||'').normalize('NFKC').toLowerCase().replace(/[·｜|/_,—–-]+/g,' ').replace(/\s+/g,' ').trim();}
  function protocolFacts(setting){
    const scope=String(setting?.evalId||'reported').replace(/^auto:/,'');
    const match=String(setting?.id||'').match(/([a-f0-9]{12})$/i);
    const fingerprint=match?`ep1-${match[1].toLowerCase()}`:String(setting?.id||scope);
    return {
      fingerprint,scope,
      fields:[
        ['Benchmark',setting?.dataset||'—'],
        ['Task scope',scope||'reported'],
        ['Tasks',setting?.tasks||'—'],
        ['Split / conditions',setting?.split||'—'],
        ['Metric',setting?.metric||'—'],
        ['Unit',setting?.unit||'—'],
        ['Direction',setting?.direction||'—'],
        ['Reported columns',(setting?.columns||[]).join(' / ')||'—']
      ]
    };
  }
  function canonicalColumns(track){return (track?.columns||[]).map(x=>searchNorm(x).replace(/\s+/g,''));}
  function knownTaskCount(track){
    const m=String(track?.tasks||track?.name||'').match(/(^|\D)(\d{1,3})\s*(?:tasks?|任务|skills?|skill types?|atomic tasks?)(\D|$)/i);
    if(m)return Number(m[2]);
    const raw=String(track?.tasks||'').trim();return /^\d{1,3}$/.test(raw)?Number(raw):null;
  }
  function compatibilityLevel(primary,track){
    if(!primary||!track)return 'compatible';
    if(primary.dataset!==track.dataset||primary.unit!==track.unit||primary.direction!==track.direction)return 'incompatible';
    const a=canonicalColumns(primary),b=canonicalColumns(track);
    if(a.length!==b.length||a.some((x,i)=>x!==b[i]))return 'partial';
    const ac=knownTaskCount(primary),bc=knownTaskCount(track);
    if(ac!==null&&bc!==null&&ac!==bc)return 'partial';
    if(searchNorm(primary.tasks)===searchNorm(track.tasks)&&searchNorm(primary.split)===searchNorm(track.split))return 'exact';
    return 'compatible';
  }
  function compatibilitySummary(setting,tracks){
    const primary=(tracks||[]).find(t=>t.id===setting?.primaryTrackId)||(tracks||[])[0];
    const counts={exact:0,compatible:0,partial:0,incompatible:0};
    for(const track of tracks||[])counts[compatibilityLevel(primary,track)]++;
    return counts;
  }
  function searchSettings(settings,query){
    const tokens=searchNorm(query).split(' ').filter(Boolean);
    if(!tokens.length)return [...settings];
    return settings.filter(s=>{
      const hay=searchNorm([s.dataset,s.name,s.tasks,s.split,s.metric,s.evalId,...(s.columns||[]),...(s.methodNames||[])].join(' '));
      return tokens.every(token=>hay.includes(token));
    });
  }
  function filterSettingsByTaxonomy(settings,taxonomy,focus='all',environment='all',tags=[]){
    const benchmarks=taxonomy?.benchmarks||{};
    return settings.filter(s=>{
      const meta=benchmarks[s.dataset];
      if(!meta)return false;
      if(focus!=='all'&&meta.focus!==focus)return false;
      if(environment!=='all'&&meta.environment!==environment)return false;
      return tags.every(tag=>meta.tags.includes(tag));
    });
  }

  function searchBarHtml(term){
    return `<form id="benchmark-search-form" role="search">
      <input id="benchmark-search-input" aria-label="搜索基准、模型或任务" type="search" value="${esc(term)}" placeholder="搜索基准、模型或任务" maxlength="120">
      <button type="submit">搜索</button>${term?'<button id="benchmark-search-clear" type="button">清除</button>':''}</form>`;
  }
  function taxonomyBarHtml(taxonomy,focus,environment,tags,datasetCount,settingCount){
    if(!taxonomy?.benchmarks)return '';
    const active=focus!=='all'||environment!=='all'||tags.length>0;
    function chips(list,field,current){
      return [{id:'all',label:'全部'},...list].map(x=>`<button type="button" title="${esc(x.description)}" data-tax-${field}="${esc(x.id)}" aria-pressed="${x.id===current}">${esc(x.label)}</button>`).join('');
    }
    return `<details class="benchmark-taxonomy" ${active?'open':''}><summary>分类筛选 ${active?'· 已选':''}</summary>
      <div class="tax-panel">
        <div class="taxonomy-chips">${chips(taxonomy.focuses,'focus',focus)}</div>
        <div class="taxonomy-chips">${chips(taxonomy.environments,'env',environment)}</div>
        <details class="taxonomy-tags" ${tags.length?'open':''}><summary>更多标签</summary><div class="taxonomy-tag-grid">
        ${taxonomy.tags.map(x=>`<label><input type="checkbox" data-tax-tag="${esc(x.id)}" ${tags.includes(x.id)?'checked':''}>${esc(x.label)}</label>`).join('')}</div></details>
        <div class="tax-end">${datasetCount} 个基准 · ${settingCount} 组评测条件 ${active?'<button id="taxonomy-clear">清除筛选</button>':''}</div>
      </div></details>`;
  }
  function modeBarHtml(data,mode){
    const entries=data.benchmarkRegistry?.benchmarks;
    const datasets=new Set(data.settings.map(s=>s.dataset));
    const cases=[...datasets].filter(x=>entries?.[x]?.kind==='case-study').length;
    return `<nav class="benchmark-mode-switch" aria-label="对比范围">
      <button data-board-kind="benchmark" aria-pressed="${mode==='benchmark'}">公开基准 <b>${datasets.size-cases}</b></button>
      <button data-board-kind="case-study" aria-pressed="${mode==='case-study'}">论文案例 <b>${cases}</b></button></nav>`;
  }
  function defaultMetric(setting,rows){
    const counts=setting.columns.map(c=>[c,rows.filter(r=>Number.isFinite(r.values[c])).length]);
    const average=counts.find(([c])=>c==='Average');
    const most=counts.sort((a,b)=>b[1]-a[1])[0];
    // Preserve reported averages with broad coverage. Never calculate a missing average.
    if(average?.[1]>0&&average[1]>=most[1]*.6)return 'Average';
    return most[0];
  }
  function figurePanel(){
    return `<figure id="bf-figure">
      <div class="bf-header">
        <div class="bf-switch" role="group" aria-label="选择图表">
          <button data-figure="overview">成绩对照</button><button data-figure="hist">分布</button>
          <button data-figure="pair">两两比较</button>
        </div>
        <div id="bf-desc"></div>
        <button id="bf-save" type="button" title="下载矢量图" aria-label="下载 SVG 矢量图">↓ SVG</button>
      </div>
      <div id="bf-pair" hidden></div>
      <div id="bf-plot"></div>
      <div id="bf-info" hidden></div>
      <figcaption><span id="bf-note">训练与评测细节可能不同，按报告值展示。</span><span id="bf-caption"></span></figcaption>
    </figure>`;
  }
  function officialValue(row,dimension,measure){
    const value=row?.values?.[dimension];
    if(typeof value==='number')return measure==='score'?value:null;
    return typeof value?.[measure]==='number'?value[measure]:null;
  }
  function officialSorted(rows,dimension='Average',measure='score'){
    return [...rows].sort((a,b)=>{
      const x=officialValue(a,dimension,measure),y=officialValue(b,dimension,measure);
      if(x==null||y==null)return x===y?a.rank-b.rank:x==null?1:-1;
      return y-x||a.rank-b.rank;
    });
  }
  function officialPanelHtml(meta){
    if(!meta)return '';
    const live=meta.liveInfo;
    const lagNotice=live&&live.status==='live-unpinned'&&live.count>meta.entryCount
      ?'<p class="official-live-notice" role="note">当前显示的是有 Git SHA 固定的 '+esc(meta.entryCount)+' 条正式快照（'+esc(meta.sourceUpdatedAt)+'）。官网 '+esc(live.updatedAt)+' 的在线页面已有 '+esc(live.count)+' 条模型，但完整新源文件尚未固定，不会拼造 Score / SR 或混排 Agent 成绩。<a href="'+esc(safe(live.url))+'" target="_blank" rel="noopener noreferrer">查看官网当前榜单 ↗</a></p>':'';
    return '<details class="benchmark-official" data-official-board="'+esc(meta.id)+'">'+
      '<summary><span class="official-head"><strong>官方榜单快照</strong><small>'+
      esc(meta.entryCount)+' 个模型 · 官方源更新 '+esc(meta.sourceUpdatedAt)+'</small></span>'+
      '<span class="official-expand">官方提交与论文报告分开展示</span></summary>'+
      '<p class="official-description">以下名次仅适用于当前官方协议。</p>'+
      lagNotice+
      '<div class="official-content" aria-label="官方榜单排名"><p class="research-loading">展开后载入精确来源的榜单数据。</p></div></details>';
  }
  function officialTableHtml(board,dimension='Average',measure='score',showAll=false,group='open'){
    const grouped=board.id==='robodojo-sim' && board.columns.includes('Open');
    if(grouped){
      const subset=board.entries.filter(r=>('Open' in r.values)===(group==='open'));
      board={...board,entries:subset,columns:board.columns.filter(c=>subset.some(r=>c in r.values))};
    }
    const cols=board.columns||[],twin=board.metricSchema==='clean-random';
    const key=cols.includes(dimension)?dimension:'Average',metric=twin?'score':measure==='sr'?'sr':'score';
    const sorted=officialSorted(board.entries,key,metric),current=showAll?sorted:sorted.slice(0,10);
    const maxima=sorted.map(r=>officialValue(r,key,metric)).filter(Number.isFinite);
    const ceiling=twin||metric==='sr'?100:Math.max(...maxima,0)||1;
    const siteRank=key==='Average'&&metric==='score';
    const fmt=n=>n==null?'—':Number(n).toFixed(2)+(twin||metric==='sr'?'%':'');
    const rows=current.map((r,i)=>{
      const val=officialValue(r,key,metric);
      const relation=r.paperLink?esc(r.paperLink.paperId)+' · '+esc(r.paperLink.relation):'官方提交 · 论文关系未核验';
      const modelStatus=r.resourceKind?'<small class="official-model-status" title="'+esc(r.resourceNote||'')+'">'+esc(r.resourceKind)+'</small>':'';
      const modelLink=r.resourceLink?'<a class="official-model-resource" href="'+esc(safe(r.resourceLink))+'" target="_blank" rel="noopener noreferrer" title="'+esc(r.resourceNote||'')+'">核验来源 / 评测实现 ↗</a>':'';
      return '<tr data-official-model="'+esc(r.model)+'"><td class="numeric">'+(grouped?(siteRank?(r.sourceRank??'—'):'—'):siteRank?r.rank:i+1)+'</td>'+
       '<td class="official-method"><strong>'+esc(r.model)+'</strong><small class="official-paper-id">'+relation+'</small>'+modelStatus+modelLink+'</td>'+
       '<td class="numeric official-score">'+(Number.isFinite(val)?'<span class="bf-mini" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,100*val/ceiling))+'%"></i></span>':'')+fmt(val)+'</td>'+
       (twin?'<td>'+esc(r.track==='cotrain'?'Co-train':'Single-task SFT')+'</td>':'')+
       '<td class="official-contributor">'+esc(r.contributor)+(twin&&r.listedAt?'<small>Listed '+esc(r.listedAt)+'</small>':'')+'</td></tr>';
    }).join('');
    const groups=grouped?'<label>提交组<select data-official-group><option value="open">含 Open</option><option value="base" '+(group==='base'?'selected':'')+'>未报告 Open</option></select></label>':'';
    const selectors='<div class="official-controls">'+groups+'<label>评测维度<select data-official-dimension>'+
      cols.map(c=>'<option value="'+esc(c)+'" '+(c===key?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>'+
      (twin?'':'<label>成绩类型<select data-official-measure><option value="score" '+(metric==='score'?'selected':'')+'>Score（过程得分）</option><option value="sr" '+(metric==='sr'?'selected':'')+'>SR（完整成功率）</option></select></label>')+
      (board.entries.length>10?'<button class="btn" type="button" data-official-all>'+(showAll?'只看 Top 10':'展开全部 '+board.entries.length+' 条')+'</button>':'')+'</div>';
    const source='<p class="official-source-links"><a href="'+esc(safe(board.boardUrl))+'" target="_blank" rel="noopener noreferrer">官方主页 ↗</a>'+
     '<a href="'+esc(safe(board.sourceRepoUrl))+'" target="_blank" rel="noopener noreferrer">精确源文件 ↗</a>'+
     '<span>来源更新 '+esc(board.officialUpdatedAt)+' · 本站核验 '+esc(board.capturedAt)+'</span></p>';
    return selectors+
      '<p class="official-sort-explain">'+(grouped?'组内按当前指标排序，仅总分列显示官方提供的组内名次，缺省留空':siteRank?'官网 Average Score 名次':'按当前指标重新排序，左侧为当前次序，非官网原始 Average 排名')+' · 无数据不当作0</p>'+
      '<div class="board-table-scroll official-table-scroll" role="region" tabindex="0"><table class="board-table official-table"><caption>'+
      esc(board.benchmark)+' · 官方 '+esc(board.officialUpdatedAt)+' · '+esc(key)+' · '+(twin?'Success Rate (%)':metric==='sr'?'SR (%)':'Score')+
      '</caption><thead><tr><th scope="col">'+(grouped?'组内名次':siteRank?'官网名次':'当前次序')+'</th><th scope="col">Method / 公开身份</th>'+
      '<th scope="col">'+esc(key)+' '+(twin?'Success Rate (%)':metric==='sr'?'SR (%)':'Score')+'</th>'+
      (twin?'<th scope="col">Training Mode</th>':'')+'<th scope="col">Contributor</th></tr></thead><tbody>'+
      rows+'</tbody></table></div>'+source;
  }
  function bindOfficialPanel(host,meta){
    if(!meta)return;
    const details=host.querySelector('[data-official-board="'+meta.id+'"]');
    if(!details)return;
    let pending=null,board=null,dimension='Average',measure='score',expanded=false,group='open';
    const mount=details.querySelector('.official-content');
    function paint(){
      if(!board||!host.contains(details))return;
      mount.innerHTML=officialTableHtml(board,dimension,measure,expanded,group);
      mount.querySelector('[data-official-group]')?.addEventListener('change',e=>{group=e.target.value;dimension='Average';expanded=false;paint();});
      mount.querySelector('[data-official-dimension]').onchange=e=>{dimension=e.target.value;paint();};
      mount.querySelector('[data-official-measure]')?.addEventListener('change',e=>{measure=e.target.value;paint();});
      mount.querySelector('[data-official-all]')?.addEventListener('click',()=>{expanded=!expanded;paint();});
    }
    details.addEventListener('toggle',()=>{
      if(!details.open||!host.contains(details))return;
      if(board){paint();return;}
      if(pending)return;
      mount.innerHTML='<p class="research-loading">正在加载源版本已核验的官方成绩…</p>';
      pending=g.RadarRuntime.loadJson(meta.resultUrl).then(data=>{
        if(data.id!==meta.id||!Array.isArray(data.entries)||data.entries.length!==meta.entryCount)throw Error('Official board shard mismatch');
        if(host.contains(details)){board=data;paint();}
      }).catch(()=>{
        pending=null;
        if(host.contains(details))mount.innerHTML='<p class="research-warning">暂未载入官方快照。折叠后重新展开可以重试，或使用官方源链接。</p>';
      });
    });
  }

  function paperMap(papers){return new Map((papers||[]).map(p=>[p.id,p.name||p.title||p.id]));}
  function setDataset(dataset,host){
    const u=new URL(location.href);u.searchParams.set('view','leaderboards');u.searchParams.set('dataset',dataset);
    for(const k of ['setting','track','lbMetric','lbOrder','lbBrowse','lbChart','lbTime','lbTrain','lbMethod','lbSource'])u.searchParams.delete(k);
    history.replaceState({},'',u);g.RadarResearch.renderBoards(host);
  }
  function options(values,current,label){
    return '<option value="all">'+esc(label)+'</option>'+values.map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('');
  }
  async function render(host,ctx){
    const {data,query,isCurrent,papers,loadSetting}=ctx,pnames=paperMap(papers);
    const datasets=[...new Set(data.tracks.map(t=>t.dataset))],searchTerm=(query.get('lbSearch')||'').slice(0,120),taxonomy=data.taxonomy||null;
    const registry=data.benchmarkRegistry||{},kind=query.get('lbType')==='cases'?'case-study':'benchmark',modeHtml=modeBarHtml(data,kind);
    let rowMode=query.get('lbRows')==='all'||kind==='case-study'?'all':'main',columnMode=query.get('lbCols')==='all'?'all':'focus';
    const focusIds=new Set((taxonomy?.focuses||[]).map(x=>x.id)),envIds=new Set((taxonomy?.environments||[]).map(x=>x.id)),tagIds=new Set((taxonomy?.tags||[]).map(x=>x.id));
    const focusFilter=focusIds.has(query.get('lbFocus'))?query.get('lbFocus'):'all',environmentFilter=envIds.has(query.get('lbEnv'))?query.get('lbEnv'):'all';
    const tagFilters=[...new Set((query.get('lbTags')||'').split(',').filter(x=>tagIds.has(x)))];
    const scopeSettings=data.settings.filter(s=>(registry.benchmarks?.[s.dataset]?.kind||'benchmark')===kind);
    const taxonomySettings=taxonomy?filterSettingsByTaxonomy(scopeSettings,taxonomy,focusFilter,environmentFilter,tagFilters):scopeSettings;
    const officialTerms=searchNorm(searchTerm).split(' ').filter(Boolean);
    const officialMatches=new Set(Object.entries(data.officialBoards||{}).filter(([name,meta])=>
      officialTerms.length&&officialTerms.every(term=>searchNorm([name,...(meta.modelNames||[])].join(' ')).includes(term))
    ).map(([name])=>name));
    const discoveredSettings=taxonomySettings.filter(s=>searchSettings([s],searchTerm).length||officialMatches.has(s.dataset));
    const matchedSettings=kind==='benchmark'&&rowMode==='main'?discoveredSettings.filter(s=>(s.primaryResultCount??s.resultCount)>0||s.id===query.get('setting')):discoveredSettings;
    const visibleDatasets=[...new Set(matchedSettings.map(s=>s.dataset))];
    let dataset=datasets.includes(query.get('dataset'))?query.get('dataset'):(datasets.includes('LIBERO')?'LIBERO':datasets[0]);
    if(visibleDatasets.length&&!visibleDatasets.includes(dataset))dataset=visibleDatasets[0];
    let settings=matchedSettings.filter(s=>s.dataset===dataset);
    settings.sort((a,b)=>(b.primaryPaperCount||0)-(a.primaryPaperCount||0)||(b.primaryResultCount||0)-(a.primaryResultCount||0)||a.name.localeCompare(b.name));
    const settingLabel=s=>s.name+(settings.filter(x=>x.name===s.name).length>1?' · '+s.evalId.replace(/^auto:/,''):'');
    const ui={mode:'overview'};
    const explore='<div class="bf-top">'+modeHtml+searchBarHtml(searchTerm)+taxonomyBarHtml(taxonomy,focusFilter,environmentFilter,tagFilters,visibleDatasets.length,matchedSettings.length)+'</div>';
    if(!settings.length){
      host.innerHTML=explore+'<div class="research-empty benchmark-search-empty"><h2>没有匹配的 Benchmark / Setting</h2><p>可以清除部分分类条件，或尝试更短的关键词，例如 “RoboTwin”、“18 tasks”、“success rate” 或 “long”。</p></div>';
      bindExploreControls();
      return;
    }
    const requestedSetting=query.get('setting'),legacyTrack=registry.legacySettingTracks?.[requestedSetting];
    let settingId=settings.find(s=>s.id===requestedSetting||(legacyTrack&&s.trackIds.includes(legacyTrack)))?.id||settings.find(s=>(s.primaryResultCount||0)>0)?.id||settings[0].id;
    let metric=(query.get('lbMetric')||'').slice(0,160),order=['auto','asc','desc','source'].includes(query.get('lbOrder'))?query.get('lbOrder'):'auto';
    let trainFilter=(query.get('lbTrain')||'all').slice(0,180),methodFilter=(query.get('lbMethod')||'all').slice(0,180),sourceFilter=(query.get('lbSource')||'all').slice(0,180);
    let page=1,drawVersion=0,renderedSettingId=null;
    function navigate(mutator){
      const u=new URL(location.href);mutator(u.searchParams);
      for(const k of ['setting','track','lbTrain','lbMethod','lbSource','lbMetric','lbOrder'])u.searchParams.delete(k);
      history.replaceState({},'',u);g.RadarResearch.renderBoards(host);
    }
    function bindExploreControls(){
      host.querySelectorAll('[data-board-kind]').forEach(b=>b.onclick=()=>navigate(p=>{const v=b.dataset.boardKind;v==='benchmark'?p.delete('lbType'):p.set('lbType','cases');p.delete('dataset');p.delete('lbRows');p.delete('lbCols');}));
      const form=host.querySelector('#benchmark-search-form'),input=host.querySelector('#benchmark-search-input');
      if(form)form.onsubmit=e=>{e.preventDefault();navigate(p=>{const q=input.value.trim().slice(0,120);q?p.set('lbSearch',q):p.delete('lbSearch');});};
      host.querySelector('#benchmark-search-clear')?.addEventListener('click',()=>navigate(p=>p.delete('lbSearch')));
      host.querySelectorAll('[data-tax-focus]').forEach(b=>b.onclick=()=>navigate(p=>{const v=b.dataset.taxFocus;v==='all'?p.delete('lbFocus'):p.set('lbFocus',v);}));
      host.querySelectorAll('[data-tax-env]').forEach(b=>b.onclick=()=>navigate(p=>{const v=b.dataset.taxEnv;v==='all'?p.delete('lbEnv'):p.set('lbEnv',v);}));
      host.querySelectorAll('[data-tax-tag]').forEach(box=>box.onchange=()=>navigate(p=>{const selected=[...host.querySelectorAll('[data-tax-tag]:checked')].map(x=>x.dataset.taxTag);selected.length?p.set('lbTags',selected.join(',')):p.delete('lbTags');}));
      host.querySelector('#taxonomy-clear')?.addEventListener('click',()=>navigate(p=>{p.delete('lbFocus');p.delete('lbEnv');p.delete('lbTags');}));
    }
    function updateUrl(){
      const u=new URL(location.href);u.searchParams.set('view','leaderboards');u.searchParams.set('dataset',dataset);u.searchParams.set('setting',settingId);
      u.searchParams.set('lbMetric',metric);u.searchParams.set('lbOrder',order);
      for(const [k,v] of [['lbTrain',trainFilter],['lbMethod',methodFilter],['lbSource',sourceFilter]])v==='all'?u.searchParams.delete(k):u.searchParams.set(k,v);
      searchTerm?u.searchParams.set('lbSearch',searchTerm):u.searchParams.delete('lbSearch');
      kind==='case-study'?u.searchParams.set('lbType','cases'):u.searchParams.delete('lbType');
      rowMode==='all'?u.searchParams.set('lbRows','all'):u.searchParams.delete('lbRows');
      columnMode==='all'?u.searchParams.set('lbCols','all'):u.searchParams.delete('lbCols');
      for(const k of ['track','lbBrowse','lbChart','lbTime'])u.searchParams.delete(k);history.replaceState({},'',u);
    }
    async function draw(focus){
      const drawId=++drawVersion,setting=settings.find(s=>s.id===settingId)||settings[0];settingId=setting.id;

      let loaded;
      if(!g.RadarFigures){
        try{await import(new URL('benchmark-figures.js',document.baseURI).href);}catch{/* Keep tabular access on a failed optional asset. */}
      }
      try{loaded=await loadSetting(setting,data);}catch{
        if(drawId!==drawVersion||!isCurrent())return;
        host.innerHTML='<p class="research-warning">当前 Setting 暂未载入；未载入不等于零分。</p><button class="btn" id="retry-setting">重试</button>';
        host.querySelector('#retry-setting').onclick=()=>draw();return;
      }
      if(drawId!==drawVersion||!isCurrent())return;
      const fullSetting=loaded.setting||setting,trackmap=new Map(loaded.tracks.map(t=>[t.id,t]));
      const protocolView=protocolFacts(fullSetting),compatibility=compatibilitySummary(fullSetting,loaded.tracks);
      const allChecked=loaded.results.filter(r=>r.evidence==='checked');
      const selectedRows=rowMode==='all'?allChecked:allChecked.filter(r=>(r.displayTier||'primary')==='primary');
      const accepted=selectedRows.length?selectedRows:allChecked;
      if(!selectedRows.length&&allChecked.length)rowMode='all';
      const trainMap=fullSetting.trainingByResult||{},trainMeta=new Map((fullSetting.trainingOptions||setting.trainingOptions||[]).map(x=>[x.id,x]));
      const trainLabel=r=>trainMeta.get(trainMap[r.id])?.label||'训练数据未完整披露';
      const methods=[...new Set(accepted.map(r=>r.method))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true,sensitivity:'base'}));
      if(!renderedSettingId&&methodFilter==='all'&&searchTerm){const same=methods.find(m=>searchNorm(m)===searchNorm(searchTerm));if(same)methodFilter=same;}
      const sources=[...new Set(accepted.map(r=>r.paperId))].map(id=>[id,pnames.get(id)||id]).sort((a,b)=>a[1].localeCompare(b[1],'en',{numeric:true,sensitivity:'base'}));
      const trains=[...new Set(accepted.map(r=>trainMap[r.id]).filter(Boolean))].map(id=>[id,trainMeta.get(id)?.label||id]);
      if(trainFilter!=='all'&&!trains.some(x=>x[0]===trainFilter))trainFilter='all';
      if(methodFilter!=='all'&&!methods.includes(methodFilter))methodFilter='all';
      if(sourceFilter!=='all'&&!sources.some(x=>x[0]===sourceFilter))sourceFilter='all';
      const filtered=accepted.filter(r=>(trainFilter==='all'||trainMap[r.id]===trainFilter)&&(methodFilter==='all'||r.method===methodFilter)&&(sourceFilter==='all'||r.paperId===sourceFilter));
      if(!setting.columns.includes(metric))metric=defaultMetric(setting,filtered.length?filtered:accepted);
      const rows=sortRows(filtered,setting,metric,order),size=20,pages=Math.max(1,Math.ceil(rows.length/size));page=Math.max(1,Math.min(page,pages));const dir=direction(setting,order,metric);const displayColumns=columnMode==='all'||setting.columns.length<=7?setting.columns:[...new Set([metric,...(setting.columns.includes('Average')&&metric!=='Average'?['Average']:[])])];
      const header=c=>`<th scope="col" ${c===metric&&order!=='source'?`aria-sort="${dir==='asc'?'ascending':'descending'}"`:''}><button class="board-sort-button" data-setting-sort="${esc(c)}">${esc(c)} <span aria-hidden="true">${c===metric&&order!=='source'?(dir==='asc'?'▲':'▼'):'↕'}</span></button></th>`;

      const labels=new Map([['author-reported','作者报告'],['reported-baseline','引用基线'],['independent-reproduction','独立复现']]);
      const unit=c=>setting.columnMeta?.[c]?.unit||setting.unit;
      const paperName=r=>pnames.get(r.paperId)||r.paperId;
      const current=rows.slice((page-1)*size,page*size);
      const tableRows=current.map(r=>{
        const t=trackmap.get(r.trackId);
        const type=r.sourceClass==='official-snapshot'?'官方快照':labels.get(r.attribution)||'其他报告';
        return `<tr data-result-id="${esc(r.id)}"><td class="setting-method"><strong>${esc(r.method)}</strong><small>${esc(type)}${r.displayTier==='reference'?' · 重复引用':r.displayTier==='sweep'?' · 预算实验':r.displayTier==='paper'?' · 专项实验':''}</small></td>
        ${displayColumns.map(c=>`<td class="numeric ${c===metric?'selected-metric':''}">${value(r.values[c],unit(c))}</td>`).join('')}
        <td class="setting-training-cell">${esc(trainLabel(r))}</td>
        <td class="setting-source"><button class="board-paper-link" data-paper="${esc(r.paperId)}">${esc(paperName(r))}</button></td>
        <td class="setting-recipe"><details><summary>证据</summary><div class="recipe-evidence-grid">
          <span>实验配置 <b>${esc(t?.recipeName||t?.name||r.trackId)}</b></span>
          <span>训练数据 <b>${esc(r.trainingData)}</b></span><span>Training recipe <b>${esc(t?.trainingRegime||'未单独记录')}</b></span>
          <span>评测说明 <b>${esc(r.evaluationNotes)}</b></span>
          <span>原表位置 <b>${esc(r.sourceVersion)} · ${esc(r.locator)}</b></span><span>核对日期 <b>${esc(r.verifiedAt)}</b></span>
          </div><div class="recipe-evidence-actions"><a href="${esc(safe(r.source))}" target="_blank" rel="noopener noreferrer">原始证据 ↗</a>
          <a href="?view=leaderboards&amp;dataset=${encodeURIComponent(dataset)}&amp;track=${encodeURIComponent(r.trackId)}">原始赛道 ↗</a></div>
        </details></td></tr>`;
      }).join('');
      const registryEntry=registry.benchmarks?.[dataset]||{};
      const rawLink='?view=leaderboards&dataset='+encodeURIComponent(dataset)+'&track='+encodeURIComponent(setting.primaryTrackId);
      const root=sel=>host.querySelector(sel);
      if(renderedSettingId!==setting.id||!root('.setting-table')){
        const tabs=visibleDatasets.map(d=>`<button data-setting-dataset="${esc(d)}" aria-pressed="${d===dataset}">${esc(d)}</button>`).join('');
        const list=visibleDatasets.map(d=>`<option ${d===dataset?'selected':''}>${esc(d)}</option>`).join('');
        const picker=settings.map(s=>`<option value="${esc(s.id)}" ${s.id===settingId?'selected':''}>${esc(settingLabel(s))}</option>`).join('');
        const kindName=kind==='case-study'?'论文专项实验':'公开基准';
        host.innerHTML=explore+`<div class="bf-tabs">
            <div class="bf-tab-scroll" role="group" aria-label="常用数据集">${tabs}</div>
            <label class="bf-all">全部 ${visibleDatasets.length} ▾<select aria-label="所有数据集" id="bf-datasets">${list}</select></label>
          </div>
          <section class="setting-summary" data-setting-id="${esc(setting.id)}">
            <div class="bf-setting-line">
              <select id="setting-select" aria-label="评测条件">${picker}</select>
              <span class="benchmark-dataset-context">${registryEntry.officialUrl?`<a target="_blank" rel="noopener noreferrer" href="${esc(safe(registryEntry.officialUrl))}">官网 ↗</a>`:''}</span>
              <a class="setting-advanced-link" href="${esc(rawLink)}">原始赛道 ↗</a>
            </div>
            <details class="setting-protocol"><summary>评测协议</summary>
            <div class="bf-protocol"><b>${kindName} · ${esc(setting.name)}</b>
            ${registryEntry.auditSummary?`<p class="benchmark-audit-note">${esc(registryEntry.auditSummary)}</p>`:''}
            <div class="recipe-evidence-grid">${protocolView.fields.map(([k,v])=>`<span>${esc(k)} <b>${esc(v)}</b></span>`).join('')}</div>
            <p>${esc(setting.protocol)}</p>
            <small>${esc(protocolView.fingerprint)} · 一致 ${compatibility.exact} / 兼容 ${compatibility.compatible} / 部分匹配 ${compatibility.partial} · 最近核对 ${esc(setting.latestReportVerifiedAt||'未知')}</small></div></details>
          </section>
          ${officialPanelHtml(data.officialBoards?.[dataset])}
          <section class="bf-results">
            <div class="bf-filters">
              <div class="setting-row-modes" role="group" aria-label="结果范围">
                ${kind==='benchmark'?`<button data-rows-mode="main" aria-pressed="${rowMode==='main'}">主比较 ${setting.primaryResultCount??setting.resultCount}</button>`:''}
                <button data-rows-mode="all" aria-pressed="${rowMode==='all'}">全部报告 ${setting.resultCount}</button>
              </div>
              <select aria-label="训练数据" id="setting-train">${options(trains,trainFilter,'全部训练数据')}</select>
              <select aria-label="方法" id="setting-method">${options(methods.map(x=>[x,x]),methodFilter,'全部方法')}</select>
              <select aria-label="来源论文" id="setting-source">${options(sources,sourceFilter,'全部来源')}</select>
              <button id="bf-clear" hidden>重置</button>
            </div>
            <div class="bf-chart-controls">
              <label>指标<select id="setting-metric">${setting.columns.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>
              <select id="setting-order" aria-label="排列方式"><option value="auto">优先较优值</option><option value="desc">降序</option><option value="asc">升序</option><option value="source">原记录顺序</option></select>
              <a href="#bf-table" id="bf-jump">数据表 ↓</a>
            </div>
            ${g.RadarFigures?figurePanel():'<p class="research-warning">图表组件未能载入，仍可查看下方数据表。</p>'}
          </section>
          <div class="bf-table-title" id="bf-table">
            <h2>数据明细</h2><span class="board-sort-status" role="status"></span>
            <button id="setting-columns-toggle"></button>
            <button id="export-setting-csv">↓ CSV</button>
          </div>
          <div class="board-table-scroll" role="region" aria-label="报告结果，点击列名排序" tabindex="0">
            <table class="board-table setting-table"><caption></caption><thead></thead><tbody></tbody></table>
            <p class="research-empty" hidden>当前筛选条件没有结果。</p>
          </div>
          <div class="pagination bf-pages"></div>`;
        renderedSettingId=setting.id;
        bindExploreControls();
        bindOfficialPanel(host,data.officialBoards?.[dataset]);
        const activeTab=root('[data-setting-dataset][aria-pressed="true"]');
        const scroller=root('.bf-tab-scroll');
        if(activeTab.offsetLeft+activeTab.offsetWidth>scroller.clientWidth)scroller.scrollLeft=activeTab.offsetLeft-16;
        root('#bf-datasets').onchange=e=>setDataset(e.target.value,host);
        host.querySelectorAll('[data-setting-dataset]').forEach(b=>b.onclick=()=>setDataset(b.dataset.settingDataset,host));
        host.querySelectorAll('[data-rows-mode]').forEach(b=>b.onclick=()=>{
          const next=b.dataset.rowsMode;
          if(next===rowMode||kind==='case-study')return;
          const u=new URL(location.href);
          next==='all'?u.searchParams.set('lbRows','all'):u.searchParams.delete('lbRows');
          if(next==='main'&&!setting.primaryResultCount)u.searchParams.delete('setting');
          history.replaceState({},'',u);g.RadarResearch.renderBoards(host);
        });
        root('#setting-select').onchange=e=>{settingId=e.target.value;metric='';order='auto';trainFilter=methodFilter=sourceFilter='all';page=1;draw('#setting-select');};
        root('#setting-train').onchange=e=>{trainFilter=e.target.value;page=1;draw('#setting-train');};
        root('#setting-method').onchange=e=>{methodFilter=e.target.value;page=1;draw('#setting-method');};
        root('#setting-source').onchange=e=>{sourceFilter=e.target.value;page=1;draw('#setting-source');};
        root('#setting-metric').onchange=e=>{metric=e.target.value;if(order==='source')order='auto';page=1;draw('#setting-metric');};
        root('#setting-order').onchange=e=>{order=e.target.value;page=1;draw('#setting-order');};
        root('#bf-clear').onclick=()=>{trainFilter=methodFilter=sourceFilter='all';page=1;draw('#setting-train');};
        root('#setting-columns-toggle').onclick=()=>{columnMode=columnMode==='all'?'focus':'all';draw();};
        root('#bf-jump').onclick=e=>{e.preventDefault();root('#bf-table').scrollIntoView({block:'start'});};
      }
      for(const [id,val] of [['metric',metric],['order',order],['train',trainFilter],['method',methodFilter],['source',sourceFilter]])root('#setting-'+id).value=val;
      root('#bf-clear').hidden=trainFilter==='all'&&methodFilter==='all'&&sourceFilter==='all';
      root('#setting-columns-toggle').hidden=setting.columns.length<=7;
      root('#setting-columns-toggle').textContent=columnMode==='all'?'主要指标':'全部 '+setting.columns.length+' 列';
      root('.setting-table tbody').innerHTML=tableRows;
      root('.setting-table caption').textContent=setting.name+' · '+rows.length+' 条结果';
      root('.setting-table thead').innerHTML=`<tr><th scope="col">方法</th>${displayColumns.map(header).join('')}<th scope="col">训练数据</th><th scope="col">来源论文</th><th scope="col">原表</th></tr>`;
      root('.board-sort-status').textContent=rows.length+' 条 · '+(order==='source'?'原记录顺序':metric+(dir==='asc'?' ↑ 升序':' ↓ 降序'));
      root('.board-table-scroll > .research-empty').hidden=!!rows.length;
      host.querySelectorAll('[data-setting-sort]').forEach(b=>b.onclick=()=>{
        const c=b.dataset.settingSort;
        order=c===metric&&order!=='source'?(dir==='asc'?'desc':'asc'):'auto';metric=c;page=1;draw({column:c});
      });
      const pager=root('.bf-pages');
      pager.innerHTML=Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-page)<=2).map(n=>`<button data-setting-page="${n}" class="${n===page?'active':''}" ${n===page?'aria-current="page"':''}>${n}</button>`).join('');
      pager.hidden=pages<=1;
      pager.querySelectorAll('button').forEach(b=>b.onclick=()=>{page=Number(b.dataset.settingPage);draw().then(()=>root('#bf-table')?.scrollIntoView({block:'start'}));});
      root('#export-setting-csv').onclick=()=>g.RadarWorkspace.action('csv',{track:{
        id:setting.id,columns:setting.columns,unit:setting.unit,direction:setting.direction,protocol:setting.id,
        columnUnits:Object.fromEntries(setting.columns.map(c=>[c,unit(c)])),
        columnDirections:Object.fromEntries(setting.columns.map(c=>[c,setting.columnMeta?.[c]?.direction||setting.direction]))
      },rows});
      updateUrl();
      if(g.RadarFigures)g.RadarFigures.bind(host,{rows,setting,metric,trainLabel,paperName},ui);
      const target=typeof focus==='string'?root(focus):focus?.column?[...host.querySelectorAll('[data-setting-sort]')].find(b=>b.dataset.settingSort===focus.column):null;
      target?.focus({preventScroll:true});
    }
    await draw();
  }
  g.RadarBenchmarkSettings={render,defaultMetric,sortRows,direction,searchNorm,searchSettings,filterSettingsByTaxonomy,protocolFacts,compatibilityLevel,compatibilitySummary,officialValue,officialSorted,officialPanelHtml,officialTableHtml};
  if(typeof module!=='undefined')module.exports=g.RadarBenchmarkSettings;
})(typeof window!=='undefined'?window:globalThis);
