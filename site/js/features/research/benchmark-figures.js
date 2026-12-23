/* Quantitative views of one evaluation setting. Geometry uses raw, finite reports only. */
'use strict';
(function (g) {
  const ink='#183344',muted='#526b79',mint='#04776d',blue='#4266b3',line='#dbe7e8';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const compact=(s,n)=>s.length>n?s.slice(0,Math.max(1,n-1))+'…':s;
  const number=x=>Number(x.toPrecision(10)).toString();
  const axisNumber=x=>Number(x.toPrecision(9)).toString();
  const meta=(s,c)=>({unit:s.columnMeta?.[c]?.unit||s.unit,lower:(s.columnMeta?.[c]?.direction||s.direction)==='lower'});
  const suffix=unit=>unit==='percent'?'%':unit==='seconds'?' s':'';
  const fmt=(x,u)=>Number.isFinite(x)?number(x)+suffix(u):'—';
  const extent=arr=>[Math.min(...arr),Math.max(...arr)];
  const scale=(x,[a,b])=>a===b ? .5 : (x-a)/(b-a);
  const text=(x,y,label,anchor='start',color=ink,size=13,weight=450)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}" font-weight="${weight}">${esc(label)}</text>`;
  const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
  const dot=(x,y,c,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="#fff" stroke-width="1.4" fill="${c}"/>`;
  const svg=(w,h,label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Inter,Segoe UI,Microsoft YaHei,sans-serif" role="group" aria-label="${esc(label)}"><title>${esc(label)}</title>${rect(0,0,w,h,'white')}${body}</svg>`;
  function palette(rate){
    const a=[235,246,243],b=[9,112,102];
    return 'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*rate)).join(',')+')';
  }
  function tickSpan([lo,hi]){
    if(lo===hi){
      const margin=lo===0?1:Math.abs(lo)*.05;
      return [lo-margin,hi+margin];
    }
    const unit=10**Math.floor(Math.log10(hi-lo));
    const step=unit*((hi-lo)/unit<2 ? .25 : (hi-lo)/unit<5 ? .5 : 1);
    return [Math.floor(lo/step)*step,Math.ceil(hi/step)*step];
  }
  function histogram(values){
    const [lo,hi]=extent(values);
    const n=lo===hi?1:Math.min(12,Math.ceil(Math.sqrt(values.length)));
    const bins=Array(n).fill(0);
    for(const v of values)bins[Math.min(n-1,Math.floor(scale(v,[lo,hi])*n))]++;
    return {bins,lo,hi};
  }
  const short=c=>({'Generalization':'Gen.','Long Horizon':'Long','Long-Horizon':'Long','Average no Open':'w/o Open'}[c]||c);
  function overview(w,model){
    const {valid,setting,metric,unit}=model;
    const rows=model.expanded?valid:valid.slice(0,10),small=w<560,step=small?42:41;
    const h=step*rows.length+65;
    const columns=setting.columns.filter(c=>c!=='Average no Open'||metric!=='Average').filter(c=>c!==metric&&rows.some(r=>Number.isFinite(r.values[c])))
      .sort((a,b)=>rows.filter(r=>Number.isFinite(r.values[b])).length-rows.filter(r=>Number.isFinite(r.values[a])).length)
      .slice(0,Math.min(5,Math.max(0,Math.floor((w-491)/74))));
    const cell=Math.min(94,Math.floor(w*.4/Math.max(1,columns.length)));
    const ranges=columns.map(c=>extent(rows.map(r=>r.values[c]).filter(Number.isFinite)));
    const x0=Math.round(Math.min(265,w*(small ? .47 : .29))),x2=w-cell*columns.length;
    const x1=x2-(small?68:96),width=x1-x0;
    const raw=extent(rows.map(r=>r.values[metric])),domain=tickSpan(raw);
    const dx=width>320?4:width>160?2:1;
    let plot=text(4,22,'#','start',muted,12)+text(35,22,'模型','start',muted,12)+text(x2-12,22,small?(unit==='percent'?'SR':'Score'):compact(short(metric),11),'end',mint,12,650);
    for(let i=0;i<=dx;i++){
      if(raw[0]===raw[1]&&i!==0)continue;
      const t=raw[0]===raw[1] ? .5 : i/dx,x=x0+t*width;
      plot+=text(x,22,axisNumber(domain[0]+t*(domain[1]-domain[0])),'middle',muted,11);
      plot+=`<line x1="${x}" x2="${x}" y1="33" y2="${h-27}" stroke="${line}" stroke-dasharray="3 3"/>`;
    }
    columns.forEach((c,i)=>{
      const {lower,unit}=meta(setting,c);
      plot+=`<g><title>${esc(c+suffix(unit))}</title>${text(x2+cell*(i+.5),22,compact(short(c),Math.max(5,Math.floor(cell/7)-1))+(lower?' ↓':' ↑'),'middle',muted,11,600)}</g>`;
    });
    let body='';
    rows.forEach((r,i)=>{
      const y=34+(i+.5)*step,v=r.values[metric],x=x0+scale(v,domain)*width;
      const label=r.method;
      const tip=[r.method,r.paperId||r.entry?.contributor,metric+' '+fmt(v,unit),...columns.map(c=>c+' '+fmt(r.values[c],meta(setting,c).unit))].join(' · ');
      body+=`<g data-report="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title><rect width="${w}" height="${step-1}" y="${y-step/2}" rx="5" class="bf-hit" fill="transparent"/>`;
      body+=text(4,y+4,r.rank??i+1,'start',r.rank<=3?mint:muted,12,600);
      body+=text(35,y+4,compact(label,Math.floor((x0-41)/(small?6.7:7.6))),'start',ink,small?12:14,560);
      body+=rect(x0,y-1,width,2,'#e3eeef',1)+dot(x,y,mint,small?5:6);
      body+=text(x2-12,y+4,fmt(v,unit),'end',mint,small?12:14,700);
      columns.forEach((c,j)=>{
        const m=meta(setting,c),v=r.values[c],filled=Number.isFinite(v);
        const rate=filled?(m.lower?1-scale(v,ranges[j]):scale(v,ranges[j])):0;
        const left=x2+j*cell;
        body+=rect(left+2,y-step/2+2,cell-4,step-4,filled?palette(rate):'#f5f6f7',4);
        body+=text(left+cell/2,y+4,fmt(v,m.unit),'middle',rate>.63?'#fff':ink,11.5,560);
      });
      body+='</g>';
    });
    const legend=columns.length?'分项按列着色，深色表示较高的成功率':'';
    const footer=text(2,h-6,unit==='percent'?'SR · 任务成功率':'Score · 任务得分','start',muted,11)+text(w-4,h-6,legend,'end',muted,11);
    return svg(w,h,setting.name+' · '+metric,plot+body+footer);
  }
  function distribution(w,model){
    const {valid,metric,unit,setting}=model;
    const vs=valid.map(r=>r.values[metric]).sort((a,b)=>a-b);
    const {bins,lo,hi}=histogram(vs);
    const h=266,base=209,x0=28,dx=(w-56)/bins.length,max=Math.max(...bins);
    const n=vs.length,mid=(vs[(n-1)>>1]+vs[n>>1])/2;
    let body=text(0,18,'报告数','start',muted,12)+text(w,18,'中位数  '+fmt(mid,unit),'end',mint,14,650);
    for(let i=0;i<=3;i++)body+=rect(x0,base-i*49,w-56,1,line);
    bins.forEach((count,i)=>{
      const a=lo+(hi-lo)*(i/bins.length),b=lo+(hi-lo)*((i+1)/bins.length);
      const x=x0+dx*i,y=base-count/max*147;
      const label=(i+1===bins.length?'≤ ':'< ')+fmt(b,unit);
      const tip=lo===hi?fmt(lo,unit):fmt(a,unit)+' ≤ x '+label;
      const width=Math.min(86,dx*.84);
      body+=`<g tabindex="0" aria-label="${esc(tip)} · ${count} 条"><title>${esc(tip)} · ${count} 条</title>${rect(x+(dx-width)/2,y,width,base-y,mint,4)}${text(x+dx/2,y-8,count,'middle',ink,12,600)}</g>`;
      if(i===0||w>bins.length*90||i%Math.ceil(bins.length*90/w)===0&&i<bins.length-1)
        body+=text(lo===hi?w/2:x,base+20,Number(a.toPrecision(4)),'middle',muted,11);
    });
    if(hi>lo)body+=text(w-x0,base+20,axisNumber(hi),'middle',muted,11);
    body+=text(w/2,260,metric+' '+suffix(unit),'middle',muted,12);
    return svg(w,h,setting.name+' · 分布',body);
  }

  function pairPlot(w,model,a,b){
    const {setting,metric}=model;
    const cols=[metric,...setting.columns.filter(c=>c!==metric)]
      .filter(c=>[a,b].some(r=>Number.isFinite(r.values[c])));
    const small=w<660,step=small?58:38,h=47+step*cols.length;
    const x0=small?6:Math.min(w*.25,246),x1=small?w-6:w-278,cx=(x0+x1)/2;
    const gaps=cols.map(c=>{
      const {unit,lower}=meta(setting,c);
      const left=a.values[c],right=b.values[c];
      const gap=Number.isFinite(left)&&Number.isFinite(right)?Number((left-right).toPrecision(10)):null;
      return {c,unit,lower,left,right,gap};
    });
    const units=new Set(gaps.map(g=>g.unit));
    const max=Math.max(...gaps.map(x=>Math.abs(x.gap)))||1;
    const ax=small?w-146:w-193,bx=small?w-79:w-106;
    let body=text(1,17,small?'指标':'指标与方向','start',muted,12);
    if(!small&&units.size===1)body+=text(x0,17,'← B 较优','start',blue,11)+text(cx,17,'0','middle',muted,11)+text(x1,17,'A 较优 →','end',mint,11);
    body+=text(ax,17,'A','end',mint,13,700)+text(bx,17,'B','end',blue,13,700)+text(w-3,17,'A − B','end',muted,12);
    gaps.forEach(({c,unit,lower,left,right,gap},i)=>{
      const y=step*i+(small?63:49),ty=y+(small?-17:4);
      const deltaText=gap==null?'—':(gap>0?'+':'')+number(gap)+(unit==='percent'?' pp':suffix(unit));
      const size=small?11:13;
      body+=`<g><title>${esc(c)} · A ${esc(fmt(left,unit))} · B ${esc(fmt(right,unit))}</title>`;
      body+=text(1,ty,compact(c,small?Math.floor((ax-62)/7):Math.floor(x0/8)-2)+(lower?' ↓':' ↑'),'start',ink,size,550);
      // Mixed units require separate scales. Use paired dots within each metric.
      if(units.size>1){
        const domain=extent([left,right,...model.rows.map(r=>r.values[c])].filter(Number.isFinite));
        body+=rect(x0,y-1,x1-x0,2,line);
        if(Number.isFinite(left))body+=dot(x0+scale(left,domain)*(x1-x0),y,mint,7);
        if(Number.isFinite(right))body+=dot(x0+scale(right,domain)*(x1-x0),y,blue,5);
      }else{
        body+=rect(x0,y-5,x1-x0,10,'#eff4f5',4);
        if(gap!==null){
          const length=(gap/max)*(lower?-1:1)*(x1-cx);
          if(length)body+=rect(cx+Math.min(0,length),y-5,Math.abs(length),10,length>0?mint:blue,3);
          else body+=dot(cx,y,muted,4);
        }
        body+=rect(cx-.5,y-10,1,20,'#9bb1bc');
      }
      body+=text(ax,ty,fmt(left,unit),'end',mint,size,650)+text(bx,ty,fmt(right,unit),'end',blue,size,650)+text(w-2,ty,deltaText,'end',ink,size);
      body+='</g>';
    });
    return svg(w,h,setting.name+' · '+a.method+' / '+b.method,body);
  }
  function bind(host,model,ui){
    const {rows,setting,metric,paperName}=model;
    const valid=rows.filter(r=>Number.isFinite(r.values[metric]));
    const {unit}=meta(setting,metric);
    const data={...model,valid,unit};
    const mount=host.querySelector('#bf-plot'),info=host.querySelector('#bf-info');
    const buttons=[...host.querySelectorAll('[data-figure]')];
    const ids=new Map(rows.map(r=>[r.id,r]));
    const label=r=>r.method+' · '+fmt(r.values[metric],unit);
    const more=host.querySelector('#sr-expand');
    const desc=host.querySelector('#bf-desc');
    const pair=host.querySelector('#bf-pair');
    const download=host.querySelector('#bf-save');
    const reports=rows.map(r=>`<option value="${esc(r.id)}">${esc(label(r))}</option>`).join('');
    const choose=(val,except)=>ids.has(val)&&val!==except?val:(valid.find(r=>r.id!==except)||rows.find(r=>r.id!==except))?.id;
    ui.a=choose(ui.a);ui.b=choose(ui.b,ui.a);
    const caption=()=>ui.mode==='pair'?'向左 B 较优，向右 A 较优 · pp 为百分点':ui.mode==='hist'?'每个模型计一次':setting.official?'点选模型查看官方记录':'点选模型查看训练条件与论文';
    function draw(){
      if(!host.isConnected)return;
      const w=Math.max(268,Math.floor(mount.getBoundingClientRect().width));
      if(!valid.length&&ui.mode!=='pair'){
        mount.innerHTML='<p class="bf-empty">没有匹配的模型</p>';download.disabled=true;return;
      }
      download.disabled=false;
      if(ui.mode==='pair')mount.innerHTML=pairPlot(w,data,ids.get(ui.a),ids.get(ui.b));
      else if(ui.mode==='hist')mount.innerHTML=distribution(w,data);
      else mount.innerHTML=overview(w,{...data,expanded:ui.expanded});
    }
    function paint(){
      if(rows.length<2&&ui.mode==='pair')ui.mode='overview';
      for(const b of buttons){
        b.setAttribute('aria-pressed',String(b.dataset.figure===ui.mode));
        if(b.dataset.figure==='pair')b.disabled=!rows.length||model.total<2;
      }
      if(info.open)info.close();
      pair.hidden=ui.mode!=='pair';
      more.hidden=ui.mode!=='overview'||rows.length<=10;
      more.textContent=ui.expanded?'收起排名 ↑':'查看全部 '+rows.length+' 个模型 ↓';
      desc.textContent=valid.length+' 个模型';
      host.querySelector('#bf-caption').textContent=caption();
      if(ui.mode==='pair'){
        pair.innerHTML=['a','b'].map(k=>`<label><b>${k.toUpperCase()}</b><select aria-label="选择报告 ${k.toUpperCase()}" data-side="${k}">${reports}</select></label>`).join('');
        pair.querySelectorAll('select').forEach(s=>{
          const k=s.dataset.side,other=k==='a'?'b':'a';
          s.value=ui[k];
          for(const opt of s.options)opt.disabled=opt.value===ui[other];
          s.onchange=()=>{ui[k]=s.value;paint();pair.querySelector('[data-side="'+k+'"]').focus({preventScroll:true});};
        });
      }
      draw();
    }
    function inspect(el){
      const r=ids.get(el?.dataset.report);if(!r)return;

      const source=/^https?:\/\//i.test(r.source)?r.source:'#';
      const details=setting.columns.filter(c=>Number.isFinite(r.values[c]));
      info.innerHTML=`<button type="button" aria-label="关闭" data-info-close>×</button>
        <h3 id="sr-method">${esc(r.method)}</h3>
        <p>${esc(setting.name)}</p>
        ${r.pairs?'<h4>Score / SR</h4>':''}<div class="sr-numbers">${details.map(c=>`<span>${esc(c)} <b>${esc(r.pairs?fmt(r.pairs[c]?.score,'score')+' / '+fmt(r.pairs[c]?.sr,'percent'):fmt(r.values[c],unit))}</b></span>`).join('')}</div>
        <h4>${setting.official?'提交信息':'训练数据'}</h4><p>${esc(r.trainingData)}</p>
        <h4>评测说明</h4><p>${esc(r.evaluationNotes)}</p>
        ${r.entry?.paperLink?'<p>'+esc(r.entry.paperLink.relation)+'</p>':''}
        <h4>结果出处</h4><p>${esc(r.sourceVersion)} · ${esc(r.locator)}</p>
        <div class="sr-actions">
          ${r.paperId?`<button type="button" data-paper="${esc(r.paperId)}">${esc(paperName(r))} ${setting.official?'相关笔记':'笔记'}</button>`:''}
          <a href="${esc(source)}" target="_blank" rel="noopener noreferrer">${setting.official?'官网':'原文'} ↗</a>
          ${/^https:\/\//.test(r.entry?.resourceLink||r.entry?.report_url||'')?`<a href="${esc(r.entry.resourceLink||r.entry.report_url)}" target="_blank" rel="noopener noreferrer">提交资料 ↗</a>`:''}
          <button type="button" data-pair-start ${model.total<2?"disabled":""}>加入对比</button>
        </div>`;
      info.querySelector('[data-pair-start]').onclick=()=>model.compare(r.id);
      if(r.paperId)info.querySelector('[data-paper]').onclick=()=>info.close();
      info.querySelector('[data-info-close]').onclick=()=>info.close();
      info.showModal();
    }
    more.onclick=()=>{
      ui.expanded=!ui.expanded;paint();
      if(!ui.expanded)host.querySelector('.sr-board').scrollIntoView({block:'start'});
    };
    mount.onclick=e=>inspect(e.target.closest('[data-report]'));
    mount.onkeydown=e=>{if(e.target.dataset.report&&['Enter',' '].includes(e.key)){e.preventDefault();inspect(e.target);}};
    buttons.forEach(b=>b.onclick=()=>{
      if(b.dataset.figure==='pair'&&model.query)return model.compare(ui.a);
      ui.mode=b.dataset.figure;paint();
    });
    download.onclick=()=>{
      const graphic=mount.querySelector('svg')?.cloneNode(true);if(!graphic)return;
      const width=Number(graphic.getAttribute('width')),height=Number(graphic.getAttribute('height'));
      const scope=model.query?'筛选 · '+model.query:'';
      const header=[setting.name,scope,desc.textContent,caption(),ui.mode==='pair'?['A '+label(ids.get(ui.a)),'B '+label(ids.get(ui.b))]:[],host.querySelector('#bf-note').textContent].flat();
      const lines=header.flatMap(s=>s.match(new RegExp('.{1,'+Math.max(18,Math.floor((width-12)/14))+'}','gu'))||[]);
      const offset=lines.length*22+22;
      const content=svg(width+32,height+offset+18,setting.name,
        lines.map((s,i)=>text(16,25+i*22,s,'start',i===0?ink:muted,13,i===0?650:450)).join('')+
        `<g transform="translate(16 ${offset})">${graphic.innerHTML}</g>`);
      const url=URL.createObjectURL(new Blob([content],{type:'image/svg+xml;charset=utf-8'}));
      const a=document.createElement('a');a.download=setting.id+'-'+ui.mode+'.svg';a.href=url;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
    };
    ui.observer?.disconnect();
    let width=mount.clientWidth;
    const observer=new ResizeObserver(()=>{
      if(!mount.isConnected){observer.disconnect();return;}
      if(width!==mount.clientWidth){width=mount.clientWidth;draw();}
    });
    ui.observer=observer;observer.observe(mount);
    paint();
  }
  g.RadarFigures={bind,histogram,meta,overview,distribution,pairPlot,tickSpan};
  if(typeof module!=='undefined')module.exports=g.RadarFigures;
})(typeof window!=='undefined'?window:globalThis);
