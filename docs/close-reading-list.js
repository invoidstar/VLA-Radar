/* Render only the lightweight catalogue. Full notes load on the paper route. */
'use strict';
(function (g) {
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/π/g,'pi').replace(/[\s‐‑–—_*∗-]+/g,'');
  function show(host,entries,library){
    const byId=new Map((library?.papers||[]).map(p=>[p.id,p]));
    const list=(Array.isArray(entries)?entries:[]).map(x=>{
      const p=byId.get(x.paperId)||{},name=p.name||x.title.split(':')[0];
      return {x,p,name,index:norm([name,x.title,x.subtitle,x.sourceVersion,p.title,p.team,p.tags,p.findings,p.firstPublished].join(' '))};
    });
    const count=list.reduce((n,r)=>n+r.x.units,0);
    const orders={
      curated:(a,b)=>b.x.curatedAt.localeCompare(a.x.curatedAt)||b.x.paperId.localeCompare(a.x.paperId),
      latest:(a,b)=>(b.p.firstPublished||'').localeCompare(a.p.firstPublished||''),
      earliest:(a,b)=>(a.p.firstPublished||'9999').localeCompare(b.p.firstPublished||'9999')
    };
    function card({x,p,name}){
      return `<article class="close-card">
        <div class="close-card-top"><h2>${esc(name)}</h2>${p.firstPublished?`<time datetime="${esc(p.firstPublished)}" title="首次公开日期">${esc(p.firstPublished)}</time>`:''}</div>
        <p class="close-full-title">${esc(p.title||x.title)}</p>
        <p class="close-description">${esc(x.subtitle||p.findings||'')}</p>
        <div class="close-card-foot">
          <span class="close-stats" title="${esc(x.sourceVersion)} · 精读更新 ${esc(x.curatedAt)}">${x.sections} 章 <i>·</i> ${x.units} 条批注</span>
          <a class="close-open" href="${esc(x.href)}" aria-label="打开 ${esc(name)} 论文精读">进入精读 <span aria-hidden="true">→</span></a>
        </div>
      </article>`;
    }
    host.innerHTML=`<header class="atlas-hero atlas-reading"><div><h1>论文精读</h1>
      <p>${list.length} 篇论文 · ${count.toLocaleString('zh-CN')} 条批注 · 逐段对照原文</p></div></header>
      <div class="close-controls">
        <label class="atlas-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6" stroke-linecap="round"/></svg>
          <input type="search" id="close-filter" placeholder="搜索论文、作者或关键词" aria-label="筛选论文精读" autocomplete="off" aria-controls="close-list">
        </label>
        <span id="close-matches" role="status"></span>
        <select id="close-sort" aria-label="精读排序"><option value="curated">最近更新</option><option value="latest">最新首发</option><option value="earliest">最早首发</option></select>
        <div class="close-views" role="group" aria-label="精读视图">
          <button type="button" data-close-view="cards" title="卡片视图" aria-label="卡片视图"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/><rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></svg></button>
          <button type="button" data-close-view="list" title="紧凑列表" aria-label="紧凑列表"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h11"/></svg></button>
        </div>
      </div><div class="close-list" id="close-list"></div>`;
    const el=s=>host.querySelector(s),out=el('#close-list'),input=el('#close-filter'),sort=el('#close-sort');
    const views=[...host.querySelectorAll('[data-close-view]')];
    function changeView(key){
      out.dataset.view=key;
      for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.closeView===key));
    }
    function render(){
      const q=norm(input.value);
      const filtered=list.filter(item=>item.index.includes(q)).sort(orders[sort.value]);
      el('#close-matches').textContent=q?`${filtered.length} / ${list.length} 篇`:'';
      out.innerHTML=filtered.length?filtered.map(card).join(''):'<div class="close-empty"><h2>未找到匹配的精读论文</h2><button class="btn" type="button">清空搜索</button></div>';
      if(!filtered.length)out.querySelector('button').onclick=reset;
    }
    function reset(){input.value='';render();input.focus();}
    input.oninput=render;
    input.onkeydown=e=>{if(e.key==='Escape'&&input.value&&!e.isComposing){e.preventDefault();reset();}};
    sort.onchange=render;
    views.forEach(b=>b.onclick=()=>changeView(b.dataset.closeView));
    changeView('cards');render();
  }
  g.RadarCloseReading={show};
})(window);
