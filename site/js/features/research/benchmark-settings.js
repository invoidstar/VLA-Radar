/* One reviewed, paper-reported success-rate chart for each selected dataset. */
'use strict';
(function(g){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_\-·]+/g,'');
  const filterRows=(rows,query)=>rows.filter(r=>norm(r.method).includes(norm(query)));
  const sorted=rows=>[...rows].sort((a,b)=>b.values.SR-a.values.SR||a.method.localeCompare(b.method,'en'));

  function selectBoard(settings,query){
    const track=query.get('track');
    const exact=settings.find(s=>s.trackIds.includes(track));
    if(exact)return exact;
    const requested=settings.find(s=>s.dataset===query.get('dataset')||s.id===query.get('setting'));
    if(requested)return requested;
    // Retired links can select a dataset, never change its population or scoring.
    const alias=(track||query.get('setting')||'').toLowerCase();
    return [...settings].sort((a,b)=>b.dataset.length-a.dataset.length)
      .find(s=>alias.includes(s.dataset.toLowerCase()))||settings[0];
  }
  const chart=`<figure id="bf-figure">
    <div class="bf-header">
      <div class="bf-switch" role="group" aria-label="图表">
        <button data-figure="overview">排名</button><button data-figure="hist">分布</button>
        <button data-figure="pair">两两比较</button>
      </div>
      <span id="bf-desc"></span>
      <button id="bf-save" title="保存当前图表" aria-label="下载 SVG 矢量图">↓ SVG</button>
      <button id="export-setting-csv" title="导出筛选结果" aria-label="下载 CSV 数据">↓ CSV</button>
    </div>
    <div id="bf-pair" hidden></div>
    <div id="bf-plot"></div>
    <button id="sr-expand" hidden></button>
    <figcaption><span id="bf-caption"></span><span id="bf-note">论文报告值，训练条件可能不同。</span></figcaption>
    <dialog id="bf-info" aria-labelledby="sr-method"></dialog>
  </figure>`;
  async function render(host,{data,query,papers,loadSetting,isCurrent}){
    const settings=data.settings,setting=selectBoard(settings,query);
    const {dataset}=setting;
    const retired=(query.has('track')&&!setting.trackIds.includes(query.get('track')))
      ||(query.has('dataset')&&query.get('dataset')!==dataset);
    const ui={mode:'overview',expanded:false};
    const names=new Map(papers.map(p=>[p.id,p.name]));
    const figures=g.RadarFigures?Promise.resolve():import(new URL('benchmark-figures.js',document.baseURI).href).catch(()=>null);
    const [shard]=await Promise.all([loadSetting(setting,data),figures]);
    if(!isCurrent())return;
    const all=sorted(shard.results);
    const params=new URLSearchParams({view:'leaderboards',dataset});
    history.replaceState({},'','?'+params);
    host.innerHTML=`<nav class="sr-tabs" aria-label="数据集">${settings.map(s=>`<button data-setting-dataset="${esc(s.dataset)}" aria-pressed="${s===setting}">${esc(s.dataset)}</button>`).join('')}</nav>
      ${retired?'<p class="sr-retired" role="status">原链接的独立榜单已下线，当前展示 '+esc(dataset)+' 成功率主榜。</p>':''}
      <section class="sr-board" data-dataset="${esc(dataset)}">
        <header><div><h2>${esc(dataset)}</h2><span>${esc(setting.scope)}</span></div>
          <input id="sr-search" type="search" placeholder="查找模型" aria-label="在当前榜单查找模型" autocomplete="off">
        </header>
        ${chart}
      </section>`;
    const el=sel=>host.querySelector(sel);
    const active=el('[data-setting-dataset][aria-pressed=true]');
    if(active.offsetLeft+active.offsetWidth>active.parentElement.clientWidth)active.parentElement.scrollLeft=active.offsetLeft-12;
    host.querySelectorAll('[data-setting-dataset]').forEach(btn=>btn.onclick=()=>{
      if(btn===active)return;
      ui.observer?.disconnect();
      params.set('dataset',btn.dataset.settingDataset);
      history.replaceState({},'','?'+params);
      g.RadarResearch.renderBoards(host);
    });
    const search=el('#sr-search');
    const compare=id=>{
      search.value='';ui.mode='pair';ui.a=id;draw();
      el('#bf-pair').scrollIntoView({block:'nearest'});
      el('#bf-pair select').focus({preventScroll:true});
    };
    const draw=()=>{
      const rows=filterRows(all,search.value);
      el('#export-setting-csv').disabled=!rows.length;
      el('#export-setting-csv').onclick=()=>g.RadarWorkspace.action('csv',{track:setting,rows});
      if(g.RadarFigures){
        g.RadarFigures.bind(host,{setting,rows,metric:'SR',compare,paperName:r=>names.get(r.paperId)||r.paperId,query:search.value},ui);
      }else{
        el('.bf-switch').hidden=true;el('#bf-save').hidden=true;
        el('#bf-plot').innerHTML=rows.map(r=>`<p>${r.rank}. <button data-paper="${esc(r.paperId)}">${esc(r.method)}</button> <b>${esc(r.values.SR)}%</b></p>`).join('')||'<p>没有匹配的模型</p>';
      }
    };
    search.oninput=()=>{ui.expanded=false;ui.mode='overview';draw();};
    draw();
  }
  g.RadarBenchmarkSettings={render,selectBoard,filterRows,sorted};
  if(typeof module!=='undefined')module.exports=g.RadarBenchmarkSettings;
})(typeof window!=='undefined'?window:globalThis);
