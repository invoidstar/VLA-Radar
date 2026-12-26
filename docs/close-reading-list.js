/* VLA Radar public close-reading list. No full article payload on the landing page. */
'use strict';
(function (g) {
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function show(host,entries,library) {
    const list=Array.isArray(entries)?[...entries].sort((a,b)=>b.curatedAt.localeCompare(a.curatedAt)||b.paperId.localeCompare(a.paperId)):[];
    const byId=new Map((library?.papers||[]).map(x=>[x.id,x]));
    function card(x){
      const p=byId.get(x.paperId)||{};
      const name=p.name||x.title.split(':')[0];
      return '<article class="close-card">'+
        '<div class="close-card-top"><span class="close-tag">'+esc(x.sourceVersion)+'</span><span class="close-verified">'+esc(x.curatedAt)+'</span></div>'+
        '<h2>'+esc(name)+'</h2><p class="close-full-title">'+esc(p.title||x.title)+'</p>'+
        '<p class="close-description">'+esc(x.subtitle||p.findings||'')+'</p>'+
        '<div class="close-stats"><span><strong>'+x.units+'</strong> 条批注</span>'+
        '<span><strong>'+x.sections+'</strong> 章</span></div>'+
        '<a class="close-open" href="'+esc(x.href)+'" aria-label="打开 '+esc(name)+' 论文精读">进入精读 →</a>'+
        '</article>';
    }
    host.innerHTML='<div class="close-head"><h1>论文精读</h1>'+
      '<p>对照原文，逐段阅读方法、图表与实验分析。</p></div>'+
      '<div class="close-controls"><span>'+list.length+' 篇论文　·　'+list.reduce((n,x)=>n+x.units,0)+' 条批注</span>'+
      '<label class="close-search"><input type="search" id="close-filter" placeholder="按论文、作者或关键词搜索" aria-label="筛选论文精读"></label></div>'+
      '<div class="close-list" id="close-list"></div>'+
      '<p class="close-note">浏览器直接读取 arXiv 原文。仅发布 PDF 的报告提供逐页索引。断开原文连接后仍可阅读批注。</p>';
    const output=host.querySelector('#close-list'),input=host.querySelector('#close-filter');
    function render(){
      const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s‐‑–-]+/g,'');
      const text=norm(input.value);
      const subset=list.filter(x=>norm([x.title,x.subtitle,x.sourceVersion,byId.get(x.paperId)?.name,byId.get(x.paperId)?.title,byId.get(x.paperId)?.team,byId.get(x.paperId)?.tags,byId.get(x.paperId)?.findings].join(' ')).includes(text));
      output.innerHTML=subset.length?subset.map(card).join(''):'<p class="close-empty">当前没有匹配的精读内容。可以减少关键词后重试。</p>';
    }
    input.addEventListener('input',render);
    render();
  }
  g.RadarCloseReading={show};
})(window);
