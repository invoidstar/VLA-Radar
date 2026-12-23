/* Independent paper and official views. Never infer scores from missing cells. */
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
    if(mode==='paper')return choose('lbDim','论文指标',{'SR':'总体 SR',...choices(setting.columns.slice(1))});
    if(mode==='twin')return [
      choose('lbDim','评测环境',choices(board.columns)),
      choose('lbTrain','训练方式',{all:'全部训练方式',cotrain:'Co-train',sft:'Single SFT'}),
      choose('lbDepth','深度输入',{all:'全部输入',yes:'有深度',no:'无深度'}),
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
    const title=[type,opts.lbTask,isSR?'SR (%)':'Score',opts.lbDim,opts.lbTrain!=='all'&&opts.lbTrain,
      opts.lbDepth==='yes'?'有深度':opts.lbDepth==='no'?'无深度':'',opts.lbHide&&'隐藏标注项'].filter(Boolean).join(' · ');
    const setting={id:board.id+'-'+mode,unit,direction:'higher',metric,columns,official:true,name:settings.dataset+' · '+title};
    const toRow=(e,i)=>{
      const pairs=mode==='gen'?e.splits:e.values;
      const values=perTask?{Score:e.taskScores[task]}:Object.fromEntries(columns.map(c=>
        [c,twin?(task<0?pairs[c]:e.taskScores[c][task]):pairs[c]?.[opts.lbMetric]??null]));
      const marked=Boolean(e.annotation||e.model.includes('*'));
      const method=(e.displayName||e.model)+(twin&&marked&&!e.model.includes('*')?' *':'');
      const trainingData=twin?[e.track==='sft'?'Single SFT':'Co-train',e.depth?'有深度':'无深度',e.training_note].filter(Boolean).join(' · '):[e.type,e.agent].filter(Boolean).join(' · ');
      const evaluationNotes=twin?[e.contributor,e.listedAt,e.result_status,e.annotation||e.evaluation_note].filter(Boolean).join(' · '):
        [e.contributor,agent?'四类任务，不含 Open':type,perTask?opts.lbTask:'',e.star?'规则不同，不参与排名':''].filter(Boolean).join(' · ');
      return {id:board.id+'-'+i,method,values,trainingData,evaluationNotes,marked,entry:e,paperId:e.paperLink?.paperId,
        source:board.boardUrl,sourceVersion:board.officialUpdatedAt,locator:title+' · '+method,
        pairs:twin||perTask?null:pairs};
    };
    const rows=board.entries.filter(e=>{
      if(twin)return (opts.lbTrain==='all'||opts.lbTrain===e.track)&&(opts.lbDepth==='all'||(opts.lbDepth==='yes')===e.depth);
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
        `<div><strong>${esc(r.method)}</strong><span>${esc(r.entry?.agent||r.entry?.contributor)}</span><b>${Number.isFinite(r.values[metric])?esc(r.values[metric])+(setting.unit==='percent'?'%':''):'—'}</b></div>`).join('')}</details>`;
    };
    return group('官网参考提交 · 不参与排名',refs)+group('未报告此项',missing);
  }
  async function render(host,{data,query,papers,loadSetting,loadJson,isCurrent}){
    const settings=data.settings,setting=selectBoard(settings,query);
    const {dataset}=setting;
    const retired=(query.has('track')&&!setting.trackIds.includes(query.get('track')))
      ||(query.has('dataset')&&query.get('dataset')!==dataset);
    const sources=modes[dataset];
    const requested=query.get('lbSource');
    const mode=!sources||query.has('track')||query.has('lbRows')?'paper':
      Object.hasOwn(sources,requested)?requested:Object.keys(sources)[0];
    const official=mode!=='paper';
    const spec=official&&data.officialBoards[mode==='real'?'RoboDojo real':dataset];
    const ui={mode:'overview',expanded:false};
    const names=new Map(papers.map(p=>[p.id,p.name]));
    const figures=g.RadarFigures?Promise.resolve():import(new URL('benchmark-figures.js',document.baseURI).href).catch(()=>null);
    const [shard]=await Promise.all([official?loadJson(spec.resultUrl):loadSetting(setting,data),figures]);
    if(!isCurrent())return;
    const board=official?shard:null;
    const params=new URLSearchParams({view:'leaderboards',dataset});
    const controls=sources?`<div class="sr-scopes"><div role="group" aria-label="榜单来源与分组">${Object.entries(sources).map(([key,title])=>
      `<button data-scope="${key}" aria-pressed="${key===mode}">${title}</button>`).join('')}</div>
      <div class="sr-filters">${filters(mode,board,setting,query)}</div></div>`:'';
    const sourceText=official?`<a href="${esc(board.boardUrl)}" target="_blank" rel="noopener noreferrer">官网 ↗</a> · ${esc(board.officialUpdatedAt)}`:esc(setting.scope);
    host.innerHTML=`<nav class="sr-tabs" aria-label="数据集">${settings.map(s=>`<button data-setting-dataset="${esc(s.dataset)}" aria-pressed="${s===setting}">${esc(s.dataset)}</button>`).join('')}</nav>
      ${retired?'<p class="sr-retired" role="status">原链接的独立榜单已下线，当前展示 '+esc(dataset)+' 成功率主榜。</p>':''}
      <section class="sr-board" data-dataset="${esc(dataset)}" data-source="${mode}">
        <header><div><h2>${esc(dataset)}</h2><span>${sourceText}</span></div>
          <input id="sr-search" type="search" placeholder="查找模型" aria-label="在当前榜单查找模型" autocomplete="off">
        </header>
        ${controls}${chart}<div id="sr-extra"></div>
      </section>`;
    const el=sel=>host.querySelector(sel);
    const active=el('[data-setting-dataset][aria-pressed=true]');
    if(active.offsetLeft+active.offsetWidth>active.parentElement.clientWidth)active.parentElement.scrollLeft=active.offsetLeft-12;
    function navigate(dataset,lbSource){
      ui.observer?.disconnect();
      const url=new URLSearchParams({view:'leaderboards',dataset});
      if(lbSource)url.set('lbSource',lbSource);
      history.replaceState({},'','?'+url);
      g.RadarResearch.renderBoards(host);
    }
    host.querySelectorAll('[data-setting-dataset]').forEach(btn=>btn.onclick=()=>{
      if(btn!==active)navigate(btn.dataset.settingDataset);
    });
    host.querySelectorAll('[data-scope]').forEach(btn=>btn.onclick=()=>{
      if(btn.dataset.scope!==mode)navigate(dataset,btn.dataset.scope);
    });
    const search=el('#sr-search');
    const compare=id=>{
      search.value='';ui.mode='pair';ui.a=id;draw();
      el('#bf-pair').scrollIntoView({block:'nearest'});
      el('#bf-pair select')?.focus({preventScroll:true});
    };
    const inputs=[...host.querySelectorAll('[data-filter]')];
    const draw=()=>{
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
      const {all,metric}=view;
      const rows=filterRows(all,search.value);
      el('#sr-extra').innerHTML=disclosures(view,search.value);
      el('#bf-note').textContent=official?(mode==='twin'?'* 官网标注项 · 点选查看说明':
        (view.setting.unit==='percent'?'SR 成功率':'Score 任务得分')+' · '+(mode==='task'?opts.lbTask:metric)):
        '论文报告值，训练条件可能不同。';
      el('#export-setting-csv').disabled=!rows.length;
      el('#export-setting-csv').onclick=()=>g.RadarWorkspace.action('csv',{track:view.setting,rows});
      if(g.RadarFigures){
        g.RadarFigures.bind(host,{setting:view.setting,rows,metric,compare,total:all.length,paperName:r=>names.get(r.paperId)||r.paperId,query:search.value},ui);
      }else{
        el('.bf-switch').hidden=true;el('#bf-save').hidden=true;
        el('#bf-plot').innerHTML=rows.map(r=>`<p>${r.rank}. <a href="${esc(r.source)}">${esc(r.method)}</a> <b>${esc(r.values[metric])}${view.setting.unit==='percent'?'%':''}</b></p>`).join('')||'<p>没有匹配的模型</p>';
      }
    };
    inputs.forEach(input=>input.onchange=()=>{ui.expanded=false;ui.mode='overview';draw();});
    search.oninput=()=>{ui.expanded=false;ui.mode='overview';draw();};
    draw();
  }
  g.RadarBenchmarkSettings={render,selectBoard,filterRows,sorted};
  if(typeof module!=='undefined')module.exports=g.RadarBenchmarkSettings;
})(typeof window!=='undefined'?window:globalThis);
