/* VLA Radar public close-reading list. No full article payload on the landing page. */
'use strict';
(function (g) {
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function show(host,entries,library) {
    const list=Array.isArray(entries)?entries:[];
    const byId=new Map((library?.papers||[]).map(x=>[x.id,x]));
    function card(x){
      const p=byId.get(x.paperId)||{};
      const name=p.name||x.title.split(':')[0];
      return '<article class="close-card">'+
        '<div class="close-card-top"><span class="close-tag">arXiv · HTML</span><span class="close-verified">已核验来源 · '+esc(x.curatedAt)+'</span></div>'+
        '<h2>'+esc(name)+'</h2><p class="close-full-title">'+esc(p.title||x.title)+'</p>'+
        '<p class="close-description">'+esc(p.findings||'')+'</p>'+
        '<div class="close-stats"><span><strong>'+x.units+'</strong> 个论证单元</span>'+
        '<span><strong>'+x.sections+'</strong> 个研究章节</span><span>'+esc(x.sourceVersion)+'</span></div>'+
        '<a class="close-open" href="'+esc(x.href)+'" aria-label="打开 '+esc(name)+' 论文精读">开始精读 ↗</a>'+
        '</article>';
    }
    host.innerHTML='<div class="close-head"><span class="eyebrow">PAPER DEEP READING</span><h1>论文精读</h1>'+
      '<p>对照 arXiv 原文和中文批注，逐段核查方法、图表和实验结论。</p></div>'+
      '<div class="close-board"><div class="close-stat"><strong>'+list.length+'</strong><span>精选论文</span></div>'+
      '<div class="close-stat"><strong>'+list.reduce((n,x)=>n+x.units,0)+'</strong><span>批注单元</span></div>'+
      '<p>打开论文后，浏览器从 arXiv 加载指定版本的正文。访问受限时仍可阅读本站批注。</p></div>'+
      '<label class="close-search">⌕ <input id="close-filter" type="search" placeholder="检索论文名称、作者和关键研究方向…" aria-label="筛选论文精读"></label>'+
      '<div class="close-list" id="close-list"></div>'+
      '<p class="close-note">文献库现有 '+(library?.papers?.length||0)+' 篇论文的深度笔记与这里的逐段论证精读相互补充；原文按选定版本加载，支持检索和图表定位。</p>';
    const output=host.querySelector('#close-list'),input=host.querySelector('#close-filter');
    function render(){
      const text=input.value.trim().normalize('NFKC').toLowerCase();
      const subset=list.filter(x=>[x.title,x.sourceVersion,byId.get(x.paperId)?.name,byId.get(x.paperId)?.title,byId.get(x.paperId)?.team,byId.get(x.paperId)?.tags,byId.get(x.paperId)?.findings].join(' ').normalize('NFKC').toLowerCase().includes(text));
      output.innerHTML=subset.length?subset.map(card).join(''):'<p class="close-empty">当前没有匹配的精读内容。可以减少关键词后重试。</p>';
    }
    input.addEventListener('input',render);
    render();
  }
  g.RadarCloseReading={show};
})(window);
