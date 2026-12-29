/* Independent paper and official views. Never infer scores from missing cells. */
'use strict';
(function(g){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/π/g,'pi').replace(/[\s_\-·]+/g,'');
  const filterRows=(rows,query)=>rows.filter(r=>norm(r.method).includes(norm(query))||!!r.team&&norm(r.team).includes(norm(query)));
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
        <button data-figure="overview">排名</button><button data-figure="scatter">散点图</button>
        <button data-figure="pair">两两比较</button>
      </div>
      <span id="bf-desc" role="status"></span><label id="bf-spread" hidden><input type="checkbox"> 分开重叠点</label>
      <div class="bf-downloads"><button id="bf-save" title="保存当前图表" aria-label="下载 SVG 矢量图">↓ SVG</button>
      <button id="export-setting-csv" title="导出筛选结果" aria-label="下载 CSV 数据">↓ CSV</button></div>
    </div>
    <div id="bf-pair" hidden></div>
    <div id="bf-range" hidden>
      <div class="bf-dates">
        <input id="bf-from" aria-label="起始日期" type="date"><span>至</span><input id="bf-to" aria-label="结束日期" type="date">
      </div>
      <select id="bf-scale" aria-label="时间刻度"><option value="recent">近期放大</option><option value="linear">等距时间</option></select>
      <button id="bf-brush" type="button" aria-pressed="false" title="拖出矩形放大局部，按 Esc 取消">框选放大</button>
      <button id="bf-back" type="button" aria-label="撤销上次缩放">撤销</button><button id="bf-reset" type="button">重置</button>
      <span id="bf-message" role="status"></span>
    </div>
    <div id="bf-plot"></div><div id="bf-hover" hidden></div>
    <button id="sr-expand" hidden></button>
    <figcaption><span id="bf-caption"></span><span id="bf-note"></span></figcaption>
    <dialog id="bf-info" aria-labelledby="sr-method"></dialog>
  </figure>`;
  const modes={
    RoboTwin:{twin:'官网 · 2.0',paper:'论文 SR'},
    RoboDojo:{sim:'仿真',real:'真机',agent:'Agent',gen:'泛化',task:'逐任务',paper:'论文 SR'}
  };
  function select(key,label,choices,query){
    const html=Object.entries(choices).map(([v,name])=>`<option value="${esc(v)}" ${query.get(key)===v?'selected':''}>${esc(name)}</option>`).join('');
    return `<select data-filter="${key}" aria-label="${label}">${html}</select>`;
  }
  function filters(mode,board,setting,query){
    const choose=(key,title,items)=>select(key,title,items,query);
    const choices=cols=>Object.fromEntries(cols.map(c=>[c,c==='Average no Open'?'Avg. w/o Open':c]));
    const tasks=Object.fromEntries((board?.tasks||[]).map(t=>[t,t.replaceAll('_',' ')]));
    const train=setting.dataset==='RoboTwin'?choose('lbData','训练数据',
      {...(mode==='paper'?{all:'全部示范'}:{}),C:'C · Clean','C+R':'C+R · 混合'}):'';
    if(mode==='paper')return train+choose('lbDim','论文指标',{'SR':'总体 SR',...choices(setting.columns.slice(1))});
    if(mode==='twin')return [train,
      choose('lbDim','评测环境',choices(board.columns)),
      choose('lbTask','任务',{'':'全部 50 项',...tasks}),
      `<label><input type="checkbox" data-filter="lbHide" ${query.has('lbHide')?'checked':''}>隐藏标注项 *</label>`
    ].join('');
    if(mode==='task')return choose('lbTask','仿真任务',tasks)+'<span>Score</span>';
    const dims=mode==='gen'?['Gen-Std','Gen-Rand']:mode==='agent'?['Average','Generalization','Precision','Long Horizon','Memory']:board.columns;
    return choose('lbDim','排名维度',choices(dims))+choose('lbMetric','排名指标',{score:'Score',sr:'SR (%)'});
  }
  const rankRows=(reports,metric)=>{
    const rows=reports.filter(r=>Number.isFinite(r.values[metric])).sort((a,b)=>b.values[metric]-a.values[metric]);
    rows.forEach((r,i)=>{r.rank=i&&r.values[metric]===rows[i-1].values[metric]?rows[i-1].rank:i+1;});
    return rows;
  };
  function officialView(mode,board,opts,settings){
    const twin=mode==='twin',agent=mode==='agent',perTask=mode==='task';
    const task=board.tasks?.indexOf(opts.lbTask)??-1;
    const isSR=twin||opts.lbMetric==='sr',unit=isSR?'percent':'score';
    const metric=perTask?'Score':opts.lbDim;
    const type=modes[settings.dataset][mode];
    const cols=twin&&task>=0?['Clean','Random']:mode==='gen'?['Gen-Std','Gen-Rand']:
      agent?['Average','Generalization','Precision','Long Horizon','Memory']:perTask?['Score']:board.columns;
    const columns=cols;
    const title=[type,opts.lbTask,isSR?'SR (%)':'Score',opts.lbDim,opts.lbHide&&'隐藏标注项'].filter(Boolean).join(' · ');
    const setting={id:board.id+'-'+mode,unit,direction:'higher',metric,columns,official:true,name:settings.dataset+' · '+title};
    const toRow=(e,i)=>{
      const pairs=mode==='gen'?e.splits:e.values;
      const values=perTask?{Score:e.taskScores[task]}:Object.fromEntries(columns.map(c=>
        [c,twin?(task<0?pairs[c]:e.taskScores[c][task]):pairs[c]?.[opts.lbMetric]??null]));
      const marked=Boolean(e.annotation||e.model.includes('*'));
      const method=(e.displayName||e.model)+(twin&&marked&&!e.model.includes('*')?' *':'');
      const trainingData=twin?['Clean 示范',e.training_note].filter(Boolean).join(' · '):[e.type,e.agent].filter(Boolean).join(' · ');
      const evaluationNotes=twin?['提交团队 · '+e.contributor,e.listedAt,e.result_status,e.annotation||e.evaluation_note].filter(Boolean).join(' · '):
        ['提交团队 · '+e.contributor,agent?'四类任务，不含 Open':type,perTask?opts.lbTask:'',e.star?'规则不同，不参与排名':''].filter(Boolean).join(' · ');
      return {id:board.id+'-'+i,method,values,trainingData,evaluationNotes,marked,entry:e,paperId:e.paperLink?.paperId,
        source:board.boardUrl,sourceVersion:board.officialUpdatedAt,locator:title+' · '+method,
        pairs:twin||perTask?null:pairs};
    };
    const rows=board.entries.filter(e=>{
      if(twin)return true;
      return mode==='real'||(agent===!('Open' in e.values));
    }).map(toRow).filter(r=>!(opts.lbHide&&r.marked));
    const refs=mode==='sim'?board.references.map(toRow):agent?rows.filter(r=>r.entry.star):[];
    const eligible=rows.filter(r=>!r.entry.star);
    const missing=eligible.filter(r=>!Number.isFinite(r.values[metric]));
    return {setting,metric,all:rankRows(eligible,metric),refs,missing};
  }

  function disclosures(view,query){
    const {refs=[],missing=[],metric,setting}=view;
    const group=(title,items)=>{
      const visible=filterRows(items,query);
      if(!visible.length)return '';
      return `<details class="sr-refs" ${query?'open':''}><summary>${title} · ${visible.length}</summary>${visible.map(r=>
        `<div>${r.icon?`<img src="${esc(r.icon)}" width="22" height="22" alt="" title="${esc(r.teamNote||r.team)}">`:''}
          <strong>${esc(r.method)}</strong><span>${esc([r.team||r.entry?.contributor,r.entry?.agent].filter(Boolean).join(' · '))}</span><b>${Number.isFinite(r.values[metric])?esc(r.values[metric])+(setting.unit==='percent'?'%':''):'—'}</b></div>`).join('')}</details>`;
    };
    return group('官网参考提交 · 不参与排名',refs)+group('未报告此项',missing);
  }
  async function render(host,{data,restore,query,papers,loadSetting,loadJson,isCurrent}){
    const settings=data.settings,setting=selectBoard(settings,query);
    const {dataset}=setting;
    const retired=(query.has('track')&&!setting.trackIds.includes(query.get('track')))
      ||(query.has('dataset')&&query.get('dataset')!==dataset);
    const sources=modes[dataset];
    const requested=dataset==='RoboTwin'&&query.get('lbData')==='C+R'?'paper':query.get('lbSource');
    const mode=!sources||query.has('track')||query.has('lbRows')?'paper':
      Object.hasOwn(sources,requested)?requested:Object.keys(sources)[0];
    const official=mode!=='paper';
    const spec=official&&data.officialBoards[mode==='real'?'RoboDojo real':dataset];
    const ui={mode:mode!=='task'&&query.get('lbChart')==='scatter'?'scatter':'overview',expanded:false};
    const names=new Map(papers.map(p=>[p.id,p.name]));
    const figures=g.RadarFigures?Promise.resolve():import(new URL('benchmark-figures.js?v=cce552ba4aea',document.baseURI).href).catch(()=>null);
    const [shard,profiles]=await Promise.all([official?loadJson(spec.resultUrl):loadSetting(setting,data),
      loadJson(data.modelIndexUrl),figures]);
    if(!isCurrent())return;
    const board=official?shard:null;
    const params=new URLSearchParams({view:'leaderboards',dataset});
    const group=official?profiles.models[board.id]:profiles.models.paper;
    const used=new Set((official?board.entries:[...shard.results,...(shard.components||[])]).map(e=>group[e.model||e.id]?.type));
    const families=Object.fromEntries(['VLA','WAM','VA','扩散策略','模仿学习','智能体','多模态模型','大语言模型'].filter(k=>used.has(k)).map(k=>[k,k]));
    const controls=sources?`<div class="sr-scopes"><div role="group" aria-label="榜单来源与分组">${Object.entries(sources).map(([key,title])=>
      `<button data-scope="${key}" aria-pressed="${key===mode}">${title}</button>`).join('')}</div>
      </div>`:'';
    const ranking=filters(mode,board,setting,query);
    const sourceText=official?`<a href="${esc(board.boardUrl)}" target="_blank" rel="noopener noreferrer">官网 ↗</a> · ${esc(board.officialUpdatedAt)}`:esc(setting.scope);
    host.innerHTML=`<nav class="sr-tabs" aria-label="数据集">${settings.map(s=>`<button data-setting-dataset="${esc(s.dataset)}" aria-pressed="${s===setting}">${esc(s.dataset)}</button>`).join('')}</nav>
      ${retired?'<p class="sr-retired" role="status">原链接的独立榜单已下线，当前展示 '+esc(dataset)+' 成功率主榜。</p>':''}
      <section class="sr-board" data-dataset="${esc(dataset)}" data-source="${mode}">
        <header>
          <div class="sr-title">
            <h2>${esc(dataset)}</h2>
            <select id="sr-dataset" aria-label="选择数据集">${settings.map(s=>`<option ${s===setting?'selected':''}>${esc(s.dataset)}</option>`).join('')}</select>
            <span>${sourceText}</span>
          </div>
          ${controls}
        </header>
        <div class="sr-filters">
          <label class="atlas-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6" stroke-linecap="round"/></svg>
            <input id="sr-search" type="search" placeholder="搜索模型或团队" aria-label="查找模型或团队" autocomplete="off" aria-controls="bf-plot">
          </label>
          <button id="sr-toggle" aria-expanded="${!!restore?.expanded}" aria-controls="sr-options" type="button">筛选与排序</button>
          <div id="sr-options">
          ${select('lbType','方法类型',{all:'全部类型',...families},query)}
          ${ranking}
          <button id="sr-reset" type="button" title="还原当前分组的筛选和排序">重置</button>
          </div>
          <span id="sr-current"></span>
        </div>
        ${chart}<div id="sr-extra"></div>
      </section>`;
    const el=sel=>host.querySelector(sel);
    const active=el('[data-setting-dataset][aria-pressed=true]');
    const search=el('#sr-search'),reset=el('#sr-reset'),picker=el('#sr-dataset');
    if(restore?.search)search.value=restore.search;
    const toggle=el('#sr-toggle');
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
    function navigate(nextDataset,lbSource,extra={},focus='dataset'){
      const url=new URLSearchParams({view:'leaderboards',dataset:nextDataset});
      if(nextDataset===dataset&&el('[data-filter=lbType]').value!=='all')url.set('lbType',el('[data-filter=lbType]').value);
      if(lbSource)url.set('lbSource',lbSource);
      if(ui.mode==='scatter')url.set('lbChart','scatter');
      for(const [key,value] of Object.entries(extra))if(value)url.set(key,value);
      history.replaceState({},'','?'+url);
      g.RadarResearch.renderBoards(host,{search:nextDataset===dataset?search.value:'',focus,expanded:nextDataset===dataset&&toggle.getAttribute('aria-expanded')==='true'});
    }
    picker.onchange=()=>navigate(picker.value);
    host.querySelectorAll('[data-setting-dataset]').forEach(btn=>btn.onclick=()=>{
      if(btn!==active)navigate(btn.dataset.settingDataset);
    });
    host.querySelectorAll('[data-scope]').forEach(btn=>btn.onclick=()=>{
      if(btn.dataset.scope!==mode)navigate(dataset,btn.dataset.scope,{},'scope');
    });
    const dim=el('[data-filter=lbDim]');
    if(dim){
      dim.setAttribute('aria-label','降序排列');
      dim.title='选择指标，按数值从高到低排列';
      for(const opt of dim.options)opt.textContent+=' ↓';
    }
    const score=el('[data-filter=lbMetric]');
    const graph=el('[data-figure=scatter]');
    if(mode==='task'){graph.disabled=true;graph.title='官网逐任务只提供 Score';}
    if(ui.mode==='scatter'&&score)score.value='sr';
    const compare=id=>{
      search.value='';ui.mode='pair';ui.a=id;draw();
      el('#bf-pair').scrollIntoView({block:'nearest'});
      el('#bf-pair select')?.focus({preventScroll:true});
    };
    const inputs=[...host.querySelectorAll('[data-filter]')];
    const defaults=inputs.map(input=>input.type==='checkbox'?false:input.options[0]?.value);
    function resetFilters(){
      search.value='';
      inputs.forEach((input,i)=>{
        if(input.type==='checkbox')input.checked=false;
        else input.value=defaults[i];
      });
      ui.expanded=false;ui.range=null;
      if(ui.mode==='pair')ui.mode='overview';
      if(ui.mode==='scatter'&&score)score.value='sr';
      draw();search.focus({preventScroll:true});
    }
    reset.onclick=resetFilters;
    const onMode=next=>{
      if(next==='scatter')params.set('lbChart',next);else params.delete('lbChart');
      history.replaceState({},'','?'+params);
    };
    function enrich(r){
      const p=(official?profiles.models[board.id][r.entry.model]:profiles.models.paper[r.id])||{};
      const team=p.team||r.entry?.contributor||'';
      const type=p.type;
      const inputs=[...(p.inputs||[])];
      if(r.entry?.depth&&!inputs.includes('深度')&&!inputs.includes('点云'))inputs.push('深度');
      return {...r,team,type,paramsB:p.paramsB,training:p.training,profileNote:p.note,paramsReferences:p.paramsReferences,
        paramsScope:p.paramsScope,paramsDetail:p.paramsDetail,teamNote:p.teamNote,iconSource:p.iconSource,
        teamSource:p.teamSource||p.source,profileSource:p.paramsSource||p.source,inputs,inputSource:p.inputSource,
        paramsEstimated:p.paramsEstimated,date:p.date,dateSource:p.dateSource,dateKind:p.dateKind,
        icon:profiles.icons[profiles.aliases[team]]};
    }
    const onMetric=value=>{
      if(dim&&[...dim.options].some(o=>o.value===value&&!o.disabled)){
        dim.value=value;dim.onchange();dim.focus({preventScroll:true});
      }
    };
    const switchToSR=()=>{
      if(!score||score.value==='sr')return false;
      score.value='sr';ui.mode='scatter';draw();return true;
    };
    const draw=()=>{
      if(score&&score.value!=='sr'&&ui.mode==='scatter')ui.mode='overview';
      const opts={};
      if(sources)params.set('lbSource',mode);
      if(mode==='twin'){
        const oneTask=Boolean(el('[data-filter=lbTask]').value);
        const dim=el('[data-filter=lbDim]');
        dim.options[0].disabled=oneTask;
        if(oneTask&&dim.selectedIndex===0)dim.selectedIndex=1;
      }
      for(const input of inputs){
        const k=input.dataset.filter;
        opts[k]=input.type==='checkbox'?(input.checked?'1':''):input.value;
        if(opts[k]&&input.selectedIndex!==0)params.set(k,opts[k]);else params.delete(k);
      }
      history.replaceState({},'','?'+params);
      const selected=opts.lbDim||'SR';
      const view=official?officialView(mode,board,opts,setting):{
        setting:selected==='SR'?setting:{...setting,name:setting.name+' · '+selected},
        metric:selected,all:rankRows(selected==='SR'?shard.results:[...shard.results,...(shard.components||[])],selected)
      };
      const metric=view.metric;
      const matches=r=>(opts.lbType==='all'||r.type===opts.lbType)&&
        (!opts.lbData||opts.lbData==='all'||opts.lbData===r.training);
      const all=rankRows(view.all.map(enrich).filter(matches),metric);
      for(const key of ['refs','missing'])if(view[key])view[key]=view[key].map(enrich).filter(matches);
      if(opts.lbData&&opts.lbData!=='all')view.setting={...view.setting,name:view.setting.name+' · '+opts.lbData};
      if(opts.lbType!=='all')view.setting={...view.setting,name:view.setting.name+' · '+opts.lbType};
      const rows=filterRows(all,search.value);
      const activeFilters=inputs.filter((input,i)=>input.type==='checkbox'?input.checked:input.value!==defaults[i]&&!(input===score&&ui.mode==='scatter'));
      reset.disabled=!search.value&&!activeFilters.length;
      const summary=inputs.filter(input=>activeFilters.includes(input)||input===score||input.dataset.filter==='lbData')
        .map(input=>input.type==='checkbox'?'隐藏标注项':input.selectedOptions[0]?.textContent);
      el('#sr-current').textContent=summary.filter(Boolean).join(' · ');
      el('#sr-extra').innerHTML=disclosures(view,search.value);
      el('#bf-note').textContent=official?(mode==='twin'?'C · 仅用 Clean 示范':
        (view.setting.unit==='percent'?'SR 成功率':'Score 任务得分')+' · '+(mode==='task'?opts.lbTask:metric)):
        (opts.lbData==='C+R'?'C+R · Clean 与 Random 示范':opts.lbData==='C'?'C · 仅用 Clean 示范':'');
      el('#export-setting-csv').disabled=!rows.length;
      el('#export-setting-csv').onclick=()=>g.RadarWorkspace.action('csv',{track:view.setting,rows});
      if(g.RadarFigures){
        g.RadarFigures.bind(host,{setting:view.setting,rows,all,metric,compare,onMode,onMetric,switchToSR,total:all.length,paperName:r=>names.get(r.paperId)||r.paperId,query:search.value},ui);
      }else{
        el('.bf-switch').hidden=true;el('#bf-save').hidden=true;
        el('#bf-plot').innerHTML=rows.map(r=>`<p>${r.rank}. <a href="${esc(r.source)}">${esc(r.method)}</a> <b>${esc(r.values[metric])}${view.setting.unit==='percent'?'%':''}</b></p>`).join('')||'<p>没有匹配的模型</p>';
      }
    };
    inputs.forEach(input=>input.onchange=()=>{
      if(mode==='twin'&&input.dataset.filter==='lbData'&&input.value==='C+R'){
        const dim=el('[data-filter=lbDim]').value;
        return navigate(dataset,'paper',{lbData:'C+R',lbDim:dim==='Average'?'SR':dim,lbType:el('[data-filter=lbType]').value},'train');
      }
      ui.expanded=false;if(ui.mode==='pair')ui.mode='overview';draw();
    });
    search.oninput=()=>{ui.expanded=false;if(ui.mode==='pair')ui.mode='overview';draw();};
    draw();
    if(restore){
      const focus=restore.focus==='scope'?el('[data-scope][aria-pressed=true]'):restore.focus==='train'?el('[data-filter=lbData]'):picker.offsetWidth?picker:active;
      focus?.focus({preventScroll:true});
    }
    return ()=>{ui.observer?.disconnect();ui.tipEvents?.abort();};
  }
  g.RadarBenchmarkSettings={render,selectBoard,filterRows,sorted};
  if(typeof module!=='undefined')module.exports=g.RadarBenchmarkSettings;
})(typeof window!=='undefined'?window:globalThis);
