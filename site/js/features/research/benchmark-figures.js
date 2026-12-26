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
  // Names may mix Han, Latin and symbol glyphs. Measure the actual display width.
  let ruler;
  function fitLabel(value,available,size,weight){
    if(typeof document==='undefined')return compact(value,Math.max(4,Math.floor(available/size*1.7)));
    ruler??=document.createElement('canvas').getContext('2d');
    ruler.font=weight+' '+size+'px Inter,Segoe UI,Microsoft YaHei,sans-serif';
    if(ruler.measureText(value).width<=available-4)return value;
    const chars=Array.from(value);
    while(chars.length>1&&ruler.measureText(chars.join('')+'…').width>available-5)chars.pop();
    return chars.join('')+'…';
  }
  const short=c=>({'Generalization':'Gen.','Long Horizon':'Long','Long-Horizon':'Long','Average no Open':'w/o Open'}[c]||c);
  const colors={VLA:['#4266b3','#eaf0fc'],WAM:['#077c70','#e1f4ef'],'其他':['#875597','#f5eafa']};
  const family=r=>Object.hasOwn(colors,r.type)?r.type:'其他';
  const sizeLabel=n=>!Number.isFinite(n)?'—':n<1?number(1000*n)+'M':number(n)+'B';
  const teamName=r=>r.team||r.entry?.contributor||'';
  function initials(r){
    const s=teamName(r)||r.method;
    const words=s.match(/[a-z0-9]+/gi)||[];
    return (words.length>1?words[0][0]+words[1][0]:s.slice(0,2)).toUpperCase();
  }
  function logo(r,x,y,d,fg,bg){
    return r.icon?`<image x="${x-d/2}" y="${y-d/2}" width="${d}" height="${d}" preserveAspectRatio="xMidYMid meet" href="${esc(r.icon)}"/>`:
      rect(x-d/2,y-d/2,d,d,bg,d/3)+text(x,y+d*.16,initials(r),'middle',fg,Math.min(12,d*.44),720);
  }
  function reportLabel(r,metric,unit){
    return [r.method,teamName(r),r.type,r.paramsB?sizeLabel(r.paramsB):'',r.depth===true?'有深度':r.depth===false?'无深度':'',
      metric+' '+fmt(r.values[metric],unit)].filter(Boolean).join(' · ');
  }
  function overview(w,model){
    const {valid,setting,metric,unit}=model;
    const rows=model.expanded?valid:valid.slice(0,10),small=w<610,step=small?61:57;
    const h=step*rows.length+45;
    const columns=setting.columns.filter(c=>c!==metric&&(c!=='Average no Open'||metric!=='Average')&&rows.some(r=>Number.isFinite(r.values[c])))
      .sort((a,b)=>rows.filter(r=>Number.isFinite(r.values[b])).length-rows.filter(r=>Number.isFinite(r.values[a])).length)
      .slice(0,Math.min(5,Math.max(0,Math.floor((w-636)/70))));
    const cell=Math.min(90,Math.floor(w*.36/Math.max(1,columns.length)));
    const ranges=columns.map(c=>extent(rows.map(r=>r.values[c]).filter(Number.isFinite)));
    const x2=w-cell*columns.length, x1=x2-93;
    const xType=small?w-96:Math.min(345,Math.floor(w*.345)), xSize=xType+82;
    const x0=xSize+53, width=x1-x0;
    const scores=extent(valid.map(r=>r.values[metric])), domain=tickSpan(scores);
    const labelX=small?51:74;
    let body=text(4,23,'#','start',muted,12)+text(small?25:38,23,'模型 / 团队','start',muted,12)+
      text(xType,23,'类型','middle',muted,12)+text(x2-6,23,small?(unit==='percent'?'SR':'Score'):short(metric),'end',mint,12,700);
    if(!small){
      body+=text(xSize,23,'参数量','middle',muted,12);
      if(width>95)body+=text(x0+width/2,23,unit==='percent'?'成功率':'得分','middle',muted,12);
    }
    columns.forEach((c,i)=>{body+=text(x2+cell*(i+.5),23,compact(short(c),11),'middle',muted,11,600);});
    rows.forEach((r,i)=>{
      const y=38+(i+.5)*step,v=r.values[metric],type=family(r),[fg,bg]=colors[type];
      const tip=reportLabel(r,metric,unit);
      const detail=[teamName(r).replace('Open-HumanWAM Team (DAGroup, PKU)','PKU DAGroup'),small&&r.paramsB?sizeLabel(r.paramsB):'',r.depth===true?'有深度':r.depth===false?'无深度':''].filter(Boolean);
      const capacity=xType-labelX-30;
      const suffix=detail.slice(1).join(' · ');
      const infoSize=small?10:11.5;
      const team=fitLabel(detail[0]||'',capacity-(suffix?6+suffix.length*infoSize:0),infoSize,450);
      body+=`<g data-report="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title>${rect(0,y-step/2,w,1,'#edf2f3')}<rect width="${w}" height="${step-1}" y="${y-step/2}" rx="6" class="bf-hit" fill="transparent"/>`;
      body+=text(4,y+4,r.rank??i+1,'start',r.rank<=3?mint:muted,12,650);
      body+=logo(r,small?34:51,y,small?20:27,fg,bg);
      body+=text(labelX,y-3,fitLabel(r.method,capacity,small?12:14,650),'start',ink,small?12:14,650);
      body+=text(labelX,y+15,fitLabel([team,suffix].filter(Boolean).join(' · '),capacity,infoSize,450),'start',muted,infoSize);
      body+=rect(xType-22,y-10,44,21,bg,6)+text(xType,y+4,type,'middle',fg,11,680);
      if(!small){
        body+=text(xSize,y+4,sizeLabel(r.paramsB),'middle',muted,12.5,550);
        if(width>32){
          const x=x0+scale(v,domain)*width;
          body+=rect(x0,y-1,width,3,'#e7eff0',2)+rect(x0,y-1,x-x0,3,'#93cfc4',2)+dot(x,y,mint,5);
        }
      }
      body+=text(x2-6,y+4,fmt(v,unit),'end',mint,small?12:14,700);
      columns.forEach((c,j)=>{
        const m=meta(setting,c),v=r.values[c],filled=Number.isFinite(v);
        const rate=filled?(m.lower?1-scale(v,ranges[j]):scale(v,ranges[j])):0;
        body+=rect(x2+cell*j+4,y-16,cell-8,32,filled?palette(rate*.86):'#f6f8f8',5);
        body+=text(x2+cell*(j+.5),y+4,fmt(v,m.unit),'middle',rate>.71?'#fff':ink,11.5,550);
      });
      body+='</g>';
    });
    return svg(w,h,setting.name+' · '+metric,body);
  }

  // Offset dots vertically to clear their neighbours. The horizontal score never moves.
  function pack(points){
    const placed=[];
    for(const p of [...points].sort((a,b)=>b.r-a.r)){
      const near=placed.filter(q=>Math.abs(q.x-p.x)<p.r+q.r+3);
      const offsets=[0];
      for(const q of near){
        const delta=Math.sqrt((p.r+q.r+3)**2-(p.x-q.x)**2);
        offsets.push(q.y+delta,q.y-delta);
      }
      p.y=offsets.sort((a,b)=>Math.abs(a)-Math.abs(b)).find(y=>
        near.every(q=>Math.hypot(q.x-p.x,q.y-y)>=p.r+q.r+2.999));
      placed.push(p);
    }
    return points;
  }
  function scatter(w,model){
    const {valid,setting,metric,unit}=model;
    const small=w<550, left=small?23:86, right=w-32;
    const scores=extent(valid.map(r=>r.values[metric]));
    const domain=tickSpan(scores);
    // Expand the high-success region when most observations approach the ceiling.
    const magnified=unit==='percent'&&domain[1]===100&&domain[0]<95&&
      valid.filter(r=>r.values[metric]>=95).length>valid.length*.65;
    const position=v=>magnified?1-Math.sqrt((100-v)/(100-domain[0])):scale(v,domain);
    const maxSize=Math.max(0,...valid.map(r=>r.paramsB||0));
    const maxR=small?18:25, baseR=small?9:11;
    const radius=n=>!n?baseR:Math.sqrt(baseR**2+(maxR**2-baseR**2)*n/maxSize);
    let body='', top=50, lanes=[];
    for(const type of Object.keys(colors)){
      const pts=pack(valid.filter(r=>family(r)===type).map(row=>({
        row,r:radius(row.paramsB),x:left+position(row.values[metric])*(right-left)
      })));
      if(!pts.length)continue;
      const low=Math.min(-31,...pts.map(p=>p.y-p.r)),high=Math.max(31,...pts.map(p=>p.y+p.r));
      const mid=top-low+15+(small?22:0),end=mid+high+15;
      body+=rect(0,top,w,end-top,lanes.length%2?'#f9fbfc':'#f4f8f9',8);
      lanes.push({pts,type,top,mid});top=end+4;
    }
    const ticks=small?3:6, h=top+56;
    for(let i=0;i<=ticks;i++){
      const x=left+(right-left)*i/ticks;
      const val=magnified?100-(100-domain[0])*(1-i/ticks)**2:domain[0]+(domain[1]-domain[0])*i/ticks;
      body+=text(x,34,Number(val.toFixed(2)),'middle',muted,11);
      body+=`<line x1="${x}" x2="${x}" y1="45" y2="${top-4}" stroke="#d9e4e6" stroke-dasharray="3 4"/>`;
    }
    body+=text(left,13,metric+(unit==='percent'?' (%)':' · Score')+' →','start',mint,12,650);
    if(magnified)body+=text(right,13,'高分段放大 · 平方根刻度','end',muted,11);
    for(const {pts,type,mid,top} of lanes){
      const [fg,bg]=colors[type];
      body+=text(10,small?top+19:mid+3,type+' · '+pts.length,'start',fg,small?11:12,650);
      for(const {row,x,y:dy,r} of pts){
        const y=mid+dy,tip=reportLabel(row,metric,unit);
        body+=`<g data-report="${esc(row.id)}" role="button" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title>
          <circle cx="${x}" cy="${y}" r="${r}" fill="${row.paramsB?bg:'#fff'}" stroke="${fg}" stroke-width="1.6" ${row.paramsB?'':'stroke-dasharray="3 2"'} />
          ${logo(row,x,y,r*1.32,fg,row.paramsB?bg:'#fff')}</g>`;
      }
    }
    const y=top+27;
    if(maxSize){
      body+=text(3,y+4,'参数量','start',muted,11);
      let x=52;
      for(const value of [maxSize/10,maxSize]){
        const r=radius(value);
        body+=`<circle cx="${x+r}" cy="${y}" r="${r}" stroke="${mint}" fill="#edf7f5"/>`;
        body+=text(x+2*r+5,y+4,sizeLabel(Number(value.toPrecision(2))),'start',muted,11);
        x+=2*r+(small?40:58);
      }
    }
    if(valid.some(r=>!r.paramsB))body+=text(w-4,y+4,small?'虚线 · 未知':'虚线圈 · 参数量未知','end',muted,11);
    return svg(w,h,setting.name+' · '+metric+' · 散点图',body);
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
    const caption=()=>ui.mode==='pair'?'向左 B 较优，向右 A 较优 · pp 为百分点':ui.mode==='scatter'?'圆越大，参数越多 · 点选查看详情':'点选模型查看详情';
    function draw(){
      if(!host.isConnected)return;
      const w=Math.max(268,Math.floor(mount.getBoundingClientRect().width));
      mount.dataset.figureMode=ui.mode;
      host.querySelector('#bf-hover').hidden=true;
      if(!valid.length&&ui.mode!=='pair'){
        mount.innerHTML='<p class="bf-empty">没有匹配的模型</p>';download.disabled=true;return;
      }
      download.disabled=false;
      if(ui.mode==='pair')mount.innerHTML=pairPlot(w,data,ids.get(ui.a),ids.get(ui.b));
      else if(ui.mode==='scatter')mount.innerHTML=scatter(w,data);
      else mount.innerHTML=overview(w,{...data,expanded:ui.expanded});
    }
    function paint(){
      if(rows.length<2&&ui.mode==='pair')ui.mode='overview';
      for(const b of buttons){
        b.setAttribute('aria-pressed',String(b.dataset.figure===ui.mode));
        if(b.dataset.figure==='pair')b.disabled=!rows.length||model.total<2;
      }
      model.onMode?.(ui.mode);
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
        <div class="bf-profile">${r.icon?`<img src="${esc(r.icon)}" alt="" width="24" height="24">`:''}
          <strong>${esc(teamName(r))}</strong><span>${esc(r.type)}</span>
          ${r.paramsB?`<span>${esc(sizeLabel(r.paramsB))} 参数</span>`:''}
          ${r.training?`<span>训练 · ${esc(r.training)}</span>`:''}
          ${typeof r.depth==='boolean'?`<span>${r.depth?'有':'无'}深度</span>`:''}
        </div>
        ${r.profileNote?`<p>${esc(r.profileNote)}</p>`:''}
        ${r.pairs?'<h4>Score / SR</h4>':''}<div class="sr-numbers">${details.map(c=>`<span>${esc(c)} <b>${esc(r.pairs?fmt(r.pairs[c]?.score,'score')+' / '+fmt(r.pairs[c]?.sr,'percent'):fmt(r.values[c],unit))}</b></span>`).join('')}</div>
        <h4>${setting.official?'提交信息':'训练数据'}</h4><p>${esc(r.trainingData)}</p>
        <h4>评测说明</h4><p>${esc(r.evaluationNotes)}</p>

        <h4>结果出处</h4><p>${esc(r.sourceVersion)} · ${esc(r.locator)}</p>
        <div class="sr-actions">
          ${r.paperId?`<button type="button" data-paper="${esc(r.paperId)}">${esc(paperName(r))} ${setting.official?'相关笔记':'笔记'}</button>`:''}
          <a href="${esc(source)}" target="_blank" rel="noopener noreferrer">${setting.official?'官网':'原文'} ↗</a>
          ${/^https:\/\//.test(r.entry?.resourceLink||r.entry?.report_url||'')?`<a href="${esc(r.entry.resourceLink||r.entry.report_url)}" target="_blank" rel="noopener noreferrer">提交资料 ↗</a>`:''}
          ${r.teamSource&&r.teamSource!==r.source&&r.teamSource!==r.profileSource?`<a href="${esc(r.teamSource)}" target="_blank" rel="noopener noreferrer">团队来源 ↗</a>`:''}
          ${r.profileSource&&r.profileSource!==r.source&&r.paramsB?`<a href="${esc(r.profileSource)}" target="_blank" rel="noopener noreferrer">参数来源 ↗</a>`:''}
          <button type="button" data-pair-start ${model.total<2?"disabled":""}>加入对比</button>
        </div>`;
      info.querySelector('[data-pair-start]').onclick=()=>model.compare(r.id);
      if(r.paperId)info.querySelector('[data-paper]').onclick=()=>info.close();
      info.querySelector('[data-info-close]').onclick=()=>info.close();
      tip.hidden=true;info.showModal();
    }
    more.onclick=()=>{
      ui.expanded=!ui.expanded;paint();
      if(!ui.expanded)host.querySelector('.sr-board').scrollIntoView({block:'start'});
    };
    const tip=host.querySelector('#bf-hover');
    function hint(e){
      const point=e.target.closest('[data-report]'),r=ids.get(point?.dataset.report);
      tip.hidden=!r||ui.mode!=='scatter';
      if(tip.hidden)return;
      tip.textContent=reportLabel(r,metric,unit);
      const box=point.getBoundingClientRect(),base=tip.offsetParent.getBoundingClientRect();
      tip.style.left=Math.max(0,Math.min(base.width-tip.offsetWidth,box.left-base.left+box.width/2-tip.offsetWidth/2))+'px';
      tip.style.top=(box.top>tip.offsetHeight+14?box.top-tip.offsetHeight-8-base.top:box.bottom+8-base.top)+'px';
    }
    const hideHint=()=>{tip.hidden=true;};
    ui.tipEvents?.abort();
    ui.tipEvents=new AbortController();
    const events={signal:ui.tipEvents.signal};
    mount.addEventListener('focusin',hint,events);
    mount.addEventListener('focusout',hideHint,events);
    mount.onpointerover=hint;
    mount.onpointerleave=hideHint;
    mount.onscroll=hideHint;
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
  g.RadarFigures={bind,meta,overview,scatter,pack,pairPlot,tickSpan};
  if(typeof module!=='undefined')module.exports=g.RadarFigures;
})(typeof window!=='undefined'?window:globalThis);
