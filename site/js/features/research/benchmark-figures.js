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
    const a=[245,248,249],b=[153,220,205];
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
  const colors={VLA:['#4266b3','#eaf0fc'],WAM:['#077c70','#e1f4ef'],VA:['#586d84','#e8f0f5'],
    '扩散策略':['#aa551c','#fff0df'],'模仿学习':['#706128','#f6f2de'],'智能体':['#875597','#f5eafa'],
    '多模态模型':['#5555a0','#eeeffc'],'大语言模型':['#835061','#fdeef3'],'':['#526b79','#edf2f3']};
  const family=r=>Object.hasOwn(colors,r.type)?r.type:'';
  // Round labels only. Scatter radii and exports keep the source precision.
  function sizeLabel(n){
    if(!Number.isFinite(n))return '—';
    const millions=Number((1000*n).toPrecision(4));
    return millions<1000?millions+'M':Number(n.toFixed(2))+'B';
  }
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
  const parameters=r=>r.paramsB?(r.paramsEstimated?'≈':'')+sizeLabel(r.paramsB):r.paramsScope||'—';
  const dateLabel=r=>r.date?(r.dateKind==='listed'?'上榜 ':'首发 ')+r.date:'';
  const modalities=r=>(r.inputs||[]).join(' / ');
  function reportLabel(r,metric,unit){
    return [r.method,teamName(r),r.type,dateLabel(r),r.paramsB?[r.paramsScope,parameters(r)].filter(Boolean).join(' '):r.paramsDetail||r.paramsScope,modalities(r),
      metric+' '+fmt(r.values[metric],unit)].filter(Boolean).join(' · ');
  }
  function overview(w,model){
    const {valid,setting,metric,unit}=model;
    const rows=model.expanded?valid:valid.slice(0,10),small=w<610,step=small?78:62;
    const h=step*rows.length+45;
    const columns=setting.columns.filter(c=>c!==metric&&(c!=='Average no Open'||metric!=='Average')&&rows.some(r=>Number.isFinite(r.values[c])))
      .sort((a,b)=>rows.filter(r=>Number.isFinite(r.values[b])).length-rows.filter(r=>Number.isFinite(r.values[a])).length)
      .slice(0,Math.min(5,Math.max(0,Math.floor((w-636)/70))));
    const cell=Math.min(90,Math.floor(w*.36/Math.max(1,columns.length)));
    const ranges=columns.map(c=>extent(rows.map(r=>r.values[c]).filter(Number.isFinite)));
    const x2=w-cell*columns.length, x1=x2-93;
    const xType=small?w-100:Math.min(345,Math.floor(w*.345)), xSize=xType+82;
    const x0=xSize+53, width=x1-x0;
    const scores=extent(valid.map(r=>r.values[metric])), domain=tickSpan(scores);
    const labelX=small?51:74;
    let body=rect(0,1,w,36,'#f4f8f9',8)+text(7,23,'#','start',muted,12)+text(small?29:38,23,'模型 / 团队','start',muted,12)+
      text(x2-6,23,fitLabel(short(metric)+' ↓',small?Math.min(w*.48,136):92,12,700),'end',mint,12,700);
    if(!small){
      body+=text(xType,23,'类型','middle',muted,12)+text(xSize,23,'参数量','middle',muted,12);
      if(width>95)body+=text(x0+width/2,23,unit==='percent'?'成功率':'得分','middle',muted,12);
    }
    columns.forEach((c,i)=>{
      body+=`<g data-sort="${esc(c)}" role="button" tabindex="0" aria-label="按 ${esc(c)} 降序"><title>按 ${esc(c)} 降序</title>`;
      body+=rect(x2+cell*i,2,cell,34,'transparent')+text(x2+cell*(i+.5),23,fitLabel(short(c),cell,12,550),'middle',muted,12,550)+'</g>';
    });
    rows.forEach((r,i)=>{
      const y=38+(i+.5)*step,v=r.values[metric],type=family(r),[fg,bg]=colors[type];
      const tip=reportLabel(r,metric,unit);
      const detail=[teamName(r).replace('Open-HumanWAM Team (DAGroup, PKU)','PKU DAGroup'),small&&(r.paramsB||r.paramsScope)?parameters(r):'',modalities(r)].filter(Boolean);
      const capacity=small?w-labelX-70:xType-labelX-36;
      const suffix=detail.slice(1).join(' · ');
      const infoSize=12;
      const team=fitLabel(detail[0]||'',capacity-(suffix?6+suffix.length*infoSize:0),infoSize,450);
      body+=`<g data-report="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title>${rect(0,y-step/2,w,1,'#edf2f3')}<rect width="${w}" height="${step-1}" y="${y-step/2}" rx="6" class="bf-hit" fill="transparent"/>`;
      const rank=r.rank??i+1;
      if(rank<=3)body+=rect(2,y-11,22,22,rank===1?mint:'#e2f3ef',11);
      body+=text(13,y+4,rank,'middle',rank===1?'white':rank<=3?mint:muted,12,650);
      body+=logo(r,small?36:51,y,small?21:27,fg,bg);
      if(small){
        body+=text(labelX,y-14,fitLabel(r.method,capacity,13.5,680),'start',ink,13.5,680);
        body+=text(w-4,y-14,fmt(v,unit),'end',mint,13,720);
        body+=text(labelX,y+5,fitLabel(detail[0]||'',w-labelX-6,12,450),'start',muted,12);
        body+=text(labelX,y+24,fitLabel([type,suffix].filter(Boolean).join(' · '),w-labelX-6,11.5,550),'start',fg,11.5,550)+'</g>';
        return;
      }
      body+=text(labelX,y-3,fitLabel(r.method,capacity,14,650),'start',ink,14,650);
      body+=text(labelX,y+15,fitLabel([team,suffix].filter(Boolean).join(' · '),capacity,infoSize,450),'start',muted,infoSize);
      body+=rect(xType-31,y-10,62,21,bg,6)+text(xType,y+4,type,'middle',fg,11,680);
      body+=text(xSize,y+4,fitLabel(parameters(r),86,12.5,550),'middle',muted,12.5,550);
      if(width>32){
        const x=x0+scale(v,domain)*width;
        body+=rect(x0,y-1,width,3,'#e7eff0',2)+rect(x0,y-1,x-x0,3,'#93cfc4',2)+dot(x,y,mint,5);
      }
      body+=text(x2-6,y+4,fmt(v,unit),'end',mint,small?12:14,700);
      columns.forEach((c,j)=>{
        const m=meta(setting,c),v=r.values[c],filled=Number.isFinite(v);
        const rate=filled?(m.lower?1-scale(v,ranges[j]):scale(v,ranges[j])):0;
        body+=rect(x2+cell*j+4,y-16,cell-8,32,filled?palette(rate*.9):'transparent',7);
        body+=text(x2+cell*(j+.5),y+4,fmt(v,m.unit),'middle',filled?ink:'#81939e',12,550);
      });
      body+='</g>';
    });
    return svg(w,h,setting.name+' · '+metric,body);
  }

  // Every displaced badge has a leader ending at its exact date and success rate.
  function pack(points,bounds){
    const placed=[];
    const [left,top,right,bottom]=bounds;
    for(const p of [...points].sort((a,b)=>b.r-a.r)){
      let best=Infinity;
      for(let d=0;d<=Math.hypot(right-left,bottom-top);d+=3){
        const steps=Math.max(1,Math.ceil(2*Math.PI*d/5));
        for(let k=0;k<steps;k++){
          const theta=2*Math.PI*k/steps;
          const x=p.x+d*Math.cos(theta),y=p.y+d*Math.sin(theta);
          if(x-p.r<left||x+p.r>right||y-p.r<top||y+p.r>bottom)continue;
          const cost=d+Math.abs(y-p.y)*.45;
          if(cost>=best||placed.some(q=>Math.hypot(q.cx-x,q.cy-y)<p.r+q.r+2))continue;
          best=cost;p.cx=x;p.cy=y;
        }
        if(d>=best)break;
      }
      p.cx??=p.x;p.cy??=p.y;
      placed.push(p);
    }
    return points;
  }
  const stamp=r=>Date.parse(r.date+'T00:00:00Z');
  const day=86400000;
  const asDate=time=>new Date(time).toISOString().slice(0,10);
  // Equal steps on log(1 + age / 30 days) devote more room to recent results.
  function timeAxis(start,end,linear=false){
    const span=end-start,window=30*day,denom=Math.log1p(span/window);
    return {
      position:t=>!span ? .5:linear?(t-start)/span:1-Math.log1p((end-t)/window)/denom,
      date:f=>linear?start+f*span:end-window*Math.expm1((1-f)*denom)
    };
  }
  function within(r,metric,box){
    const t=stamp(r),v=r.values[metric];
    return Number.isFinite(t)&&(!box||t>=box.start&&t<=box.end&&(!box.y||v>=box.y[0]&&v<=box.y[1]));
  }
  function scatter(w,model){
    const {valid,setting,metric,unit}=model;
    const small=w<550,left=small?49:67,right=w-(small?18:35),top=43;
    const bottom=top+Math.max(small?339:352,Math.ceil(valid.length*6.5));
    const dated=valid.filter(r=>within(r,metric,model.box));
    if(!dated.length)return svg(w,120,setting.name,text(14,56,'暂无已核实日期', 'start',muted));
    const [start,end]=model.box?[model.box.start,model.box.end]:extent(dated.map(stamp));
    const axis=timeAxis(start,end,model.linear);
    const [lo,hi]=tickSpan(extent(dated.map(r=>r.values[metric])));
    const domain=model.box?.y||(unit==='percent'?[Math.max(0,lo),Math.min(100,hi)]:[lo,hi]);
    const maxSize=Math.max(0,...valid.map(r=>r.paramsB||0));
    const maxR=model.spread?(small?15:24):(small?10:16),baseR=small?6:8;
    // A bounded floor keeps small policies and team badges selectable.
    const radius=n=>!n?baseR:Math.sqrt(baseR**2+(maxR**2-baseR**2)*n/maxSize);
    const pts=dated.map(row=>({row,r:radius(row.paramsB),
      x:left+axis.position(stamp(row))*(right-left),
      y:bottom-scale(row.values[metric],domain)*(bottom-top)
    }));
    if(model.spread)pack(pts,[left-8,top-12,w-3,bottom+13]);
    else for(const p of pts){p.cx=p.x;p.cy=p.y;}
    model.geometry?.({left,right,top,bottom,axis,domain,pts});
    const listed=dated.filter(r=>r.dateKind==='listed').length;
    const label=listed===dated.length?'上榜日期':listed?'上榜 / 首发日期':'论文首发日期';
    let body=text(5,16,(unit==='percent'?'成功率 (%)':'得分')+' · '+short(metric),'start',mint,12,680)
      +text(w-4,16,label+' →','end',muted,11,550);
    const rule=(x,y,x2,y2,dash='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${line}" stroke-dasharray="${dash||'none'}"/>`;
    for(let i=0;i<=5;i++){
      const v=domain[0]+(domain[1]-domain[0])*i/5;
      const y=bottom-(bottom-top)*i/5;
      body+=rule(left,y,right,y)+text(left-12,y+4,axisNumber(Number(v.toFixed(2))),'end',muted,11);
    }
    const ticks=Math.min(Math.ceil((end-start)/86400000),Math.max(1,Math.floor((right-left)/(small?120:112))));
    for(let i=0;i<=ticks;i++){
      const fraction=ticks?i/ticks:.5,x=left+fraction*(right-left);
      const date=asDate(Math.round(axis.date(fraction)/day)*day);
      body+=rule(x,top,x,bottom,'3 5')+text(x,bottom+32,date,i===ticks&&ticks?'end':'middle',muted,11);
    }
    for(const {cx,cy,x,y,row} of pts){
      if(cx===x&&cy===y)continue;
      body+=`<line x1="${cx}" x2="${x}" y1="${cy}" y2="${y}" stroke="#88a2af" stroke-width="1"/>`+dot(x,y,colors[family(row)][0],3);
    }
    for(const {row,cx:x,cy:y,r} of [...pts].sort((a,b)=>b.r-a.r)){
      const [fg,bg]=colors[family(row)],tip=reportLabel(row,metric,unit);
      body+=`<g data-report="${esc(row.id)}" role="button" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title>
        <circle cx="${x}" cy="${y}" r="${r}" fill="${row.paramsB?bg:'#fff'}" stroke="${fg}" stroke-width="1.6" ${row.paramsB?'':'stroke-dasharray="3 2"'} />
        ${logo(row,x,y,r*1.33,fg,row.paramsB?bg:'#fff')}</g>`;
    }
    const y=bottom+73;
    if(maxSize){
      let x=3;
      for(const value of [maxSize/10,maxSize]){
        const r=radius(value);
        body+=`<circle cx="${x+r}" cy="${y}" r="${r}" stroke="${mint}" fill="#edf7f5"/>`;
        body+=text(x+2*r+5,y+4,sizeLabel(Number(value.toPrecision(2))),'start',muted,11);
        x+=2*r+(small?52:66);
      }
    }
    if(dated.some(r=>!r.paramsB))body+=text(w-4,y+4,small?'虚线 · 未知':'虚线圈 · 总量未确定','end',muted,11);
    return svg(w,y+29,setting.name+' · '+metric+' · '+label,body);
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
    const spread=host.querySelector('#bf-spread');
    spread.querySelector('input').onchange=e=>{ui.spread=e.target.checked;paint();};
    const desc=host.querySelector('#bf-desc');
    const pair=host.querySelector('#bf-pair');
    const download=host.querySelector('#bf-save');
    const pick=id=>host.querySelector('#bf-'+id);
    const controls=pick('range'),from=pick('from'),to=pick('to'),reset=pick('reset'),undo=pick('back');
    const brush=pick('brush'),msg=pick('message'),scaleChoice=pick('scale'),csv=host.querySelector('#export-setting-csv');
    // Keep a user's zoom through searches. Discard it when the metric or scope changes.
    const dates=(model.all||valid).map(stamp).filter(Number.isFinite);
    const rangeKey=JSON.stringify([setting.name,metric,dates.length,Math.min(...dates),Math.max(...dates)]);
    if(ui.range?.key!==rangeKey){
      const full={start:Math.min(...dates),end:Math.max(...dates)};
      ui.range={key:rangeKey,full,box:full,history:[]};
    }
    const {full,history}=ui.range;
    let box=ui.range.box,geo,drag,swallow=false;
    const rowsInView=()=>ui.mode==='scatter'?valid.filter(r=>within(r,metric,box)):valid;
    function setBrush(active){
      brush.setAttribute('aria-pressed',String(active));
      mount.classList.toggle('brushing',active);
    }
    function changeRange(next,remember=true){
      if(remember)history.push(box);
      box=ui.range.box=next;msg.textContent='';paint();
    }
    function setDates(){
      reset.disabled=false;
      if(!from.value||!to.value){msg.textContent='请选择完整日期';return;}
      const start=from.valueAsNumber,end=to.valueAsNumber;
      if(start>end||!from.validity.valid||!to.validity.valid){
        msg.textContent='请选择有效的起止日期';return;
      }
      if(start!==box.start||end!==box.end||box.y)changeRange({start,end});
      else {msg.textContent='';updateRange();}
    }
    from.onchange=to.onchange=setDates;
    reset.onclick=()=>{history.length=0;changeRange(full,false);};
    undo.onclick=()=>{if(history.length)changeRange(history.pop(),false);};
    scaleChoice.value=ui.linear?'linear':'recent';
    scaleChoice.onchange=()=>{ui.linear=scaleChoice.value==='linear';draw();};
    brush.onclick=()=>setBrush(!mount.classList.contains('brushing'));
    function updateRange(){
      const enabled=ui.mode==='scatter'&&dates.length>0;
      controls.hidden=!enabled;
      if(!enabled)setBrush(false);
      if(enabled){
        from.value=asDate(box.start);to.value=asDate(box.end);
        from.min=to.min=asDate(full.start);from.max=to.max=asDate(full.end);
        undo.disabled=!history.length;reset.disabled=box===full;
        if(!box.y)msg.textContent='';
        if(box.y)msg.textContent=box.y.map(v=>Number(v.toFixed(2))+suffix(unit)).join(' – ');
      }
      const shown=ui.mode==='scatter'?rowsInView():rows;
      desc.textContent=(ui.mode!=='scatter'||shown.length===valid.length?shown.length:shown.length+' / '+valid.length)+' 个模型';
      csv.disabled=!shown.length;
      csv.onclick=()=>g.RadarWorkspace.action('csv',{track:setting,rows:shown});
    }
    function pointer(e){
      const svg=mount.querySelector('svg'),p=svg.createSVGPoint();
      p.x=e.clientX;p.y=e.clientY;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }
    function cancel(){
      if(!drag)return;
      const old=drag;drag=null;
      old.overlay.remove();
      if(mount.hasPointerCapture(old.id))mount.releasePointerCapture(old.id);
    }
    function begin(e){
      swallow=false;
      if(ui.mode!=='scatter'||!geo||drag||e.button!==0||!e.isPrimary)return;
      if(e.pointerType==='touch'&&!mount.classList.contains('brushing'))return;
      const svg=mount.querySelector('svg');if(!svg)return;
      const {x,y}=pointer(e);
      if(x<geo.left-27||x>geo.right+27||y<geo.top-23||y>geo.bottom+23)return;
      const overlay=document.createElementNS('http://www.w3.org/2000/svg','rect');
      overlay.setAttribute('class','bf-selection');svg.append(overlay);
      drag={x,y,id:e.pointerId,overlay};
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id||!geo)return;
      const p=pointer(e);
      if(!drag.active&&Math.hypot(p.x-drag.x,p.y-drag.y)<5)return;
      if(!drag.active){mount.setPointerCapture(drag.id);drag.active=true;}
      const x=Math.max(geo.left,Math.min(geo.right,p.x)),y=Math.max(geo.top,Math.min(geo.bottom,p.y));
      const w=Math.abs(x-drag.x),h=Math.abs(y-drag.y);
      const rect={x:Math.min(x,drag.x),y:Math.min(y,drag.y),width:w,height:h};
      for(const [key,v] of Object.entries(rect))drag.overlay.setAttribute(key,v);
      drag.rect=rect;tip.hidden=true;
    }
    function finish(e){
      if(!drag||drag.id!==e.pointerId)return;
      const rect=drag.rect;cancel();
      if(!rect)return;
      swallow=true;
      if(rect.width<5||rect.height<5)return;
      const {x,y,width,height}=rect;
      const picked=geo.pts.filter(p=>p.cx>=x&&p.cx<=x+width&&p.cy>=y&&p.cy<=y+height);
      if(!picked.length){msg.textContent='未选中模型，请重新框选';return;}
      const {left,right,top,bottom,axis,domain}=geo;
      const time=x=>axis.date(Math.max(0,Math.min(1,(x-left)/(right-left))));
      const score=y=>domain[1]-(y-top)/(bottom-top)*(domain[1]-domain[0]);
      const stamps=picked.map(p=>stamp(p.row)),values=picked.map(p=>p.row.values[metric]);
      const start=Math.max(box.start,Math.min(...stamps,Math.ceil(time(x)/day-1e-7)*day));
      const end=Math.min(box.end,Math.max(...stamps,Math.floor(time(x+width)/day+1e-7)*day));
      const low=Math.max(domain[0],Math.min(...values,score(y+height)));
      const high=Math.min(domain[1],Math.max(...values,score(y)));
      changeRange({start,end,y:high>low?[low,high]:undefined});
    }
    mount.onpointerdown=begin;mount.onpointermove=move;mount.onpointerup=finish;
    mount.onpointercancel=e=>{if(e.pointerId===drag?.id)cancel();};
    // Touch initially captures the SVG child. Its lost capture bubbles when the plot takes over.
    mount.onlostpointercapture=e=>{if(e.target===mount&&e.pointerId===drag?.id)cancel();};
    const reports=rows.map(r=>`<option value="${esc(r.id)}">${esc(label(r))}</option>`).join('');
    const choose=(val,except)=>ids.has(val)&&val!==except?val:(valid.find(r=>r.id!==except)||rows.find(r=>r.id!==except))?.id;
    ui.a=choose(ui.a);ui.b=choose(ui.b,ui.a);
    const caption=()=>ui.mode==='pair'?'向左 B 较优，向右 A 较优 · pp 为百分点':ui.mode==='scatter'?'拖动框选放大 · 圆越大，参数越多'+(ui.spread?' · 引线指向实际坐标':''):'点模型查看详情 · 各列底色按当前显示数值深浅排列';
    function draw(){
      if(!host.isConnected)return;
      cancel();geo=null;
      const w=Math.max(240,Math.floor(mount.getBoundingClientRect().width));
      mount.dataset.figureMode=ui.mode;
      host.querySelector('#bf-hover').hidden=true;
      if(!valid.length&&ui.mode!=='pair'){
        mount.innerHTML='<p class="bf-empty">没有匹配的模型</p>';download.disabled=true;return;
      }
      if(ui.mode==='scatter'&&!rowsInView().length){
        mount.innerHTML='<p class="bf-empty">当前范围没有匹配的模型</p>';download.disabled=true;return;
      }
      download.disabled=false;
      if(ui.mode==='pair')mount.innerHTML=pairPlot(w,data,ids.get(ui.a),ids.get(ui.b));
      else if(ui.mode==='scatter')mount.innerHTML=scatter(w,{...data,spread:ui.spread,box,linear:ui.linear,geometry:value=>{geo=value;}});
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
      spread.hidden=ui.mode!=='scatter';
      pair.hidden=ui.mode!=='pair';
      more.hidden=ui.mode!=='overview'||rows.length<=10;
      more.textContent=ui.expanded?'收起排名 ↑':'查看全部 '+rows.length+' 个模型 ↓';
      updateRange();
      host.querySelector('#bf-caption').textContent=caption();
      if(ui.mode==='pair'){
        pair.innerHTML=['a','b'].map(k=>`<label><b>${k.toUpperCase()}</b><select aria-label="选择报告 ${k.toUpperCase()}" data-side="${k}">${reports}</select></label>`).join('');
        const swap=document.createElement('button');
        swap.type='button';swap.id='bf-swap';swap.title='互换 A 和 B';swap.setAttribute('aria-label',swap.title);
        swap.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 6h15l-4-4m5 12H3l4 4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        swap.onclick=()=>{[ui.a,ui.b]=[ui.b,ui.a];paint();pick('swap').focus({preventScroll:true});};
        pair.firstElementChild.after(swap);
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
      const refs=(r.paramsReferences||[]).filter(s=>/^https:\/\//.test(s));
      const details=setting.columns.filter(c=>Number.isFinite(r.values[c]));
      info.innerHTML=`<button type="button" aria-label="关闭" data-info-close>×</button>
        <h3 id="sr-method">${esc(r.method)}</h3>
        <p>${esc(setting.name)}</p>
        <div class="bf-profile">${r.icon?`<img src="${esc(r.icon)}" alt="" width="24" height="24">`:''}
          <strong>${esc(teamName(r))}</strong><span>${esc(r.type)}</span>
          ${r.paramsB?`<span>${esc(parameters(r))} 参数</span>`:''}
          ${r.training?`<span>训练 · ${esc(r.training)}</span>`:''}
          ${modalities(r)?`<span>+ ${esc(modalities(r))}</span>`:''}
          ${r.date?`<span>${esc(dateLabel(r))}</span>`:''}
        </div>
        ${r.pairs?'<h4>Score / SR</h4>':''}<div class="sr-numbers">${details.map(c=>`<span>${esc(c)} <b>${esc(r.pairs?fmt(r.pairs[c]?.score,'score')+' / '+fmt(r.pairs[c]?.sr,'percent'):fmt(r.values[c],unit))}</b></span>`).join('')}</div>
        <div class="sr-actions">
          ${r.paperId?`<button type="button" data-paper="${esc(r.paperId)}">${esc(paperName(r))} ${setting.official?'相关笔记':'笔记'}</button>`:''}
          <a href="${esc(source)}" target="_blank" rel="noopener noreferrer">${setting.official?'官网':'原文'} ↗</a>
          ${/^https:\/\//.test(r.entry?.resourceLink||r.entry?.report_url||'')?`<a href="${esc(r.entry.resourceLink||r.entry.report_url)}" target="_blank" rel="noopener noreferrer">提交资料 ↗</a>`:''}
          <button type="button" data-pair-start ${model.total<2?"disabled":""}>加入对比</button>
        </div>
        <details class="bf-evidence">
          <summary>训练与评测说明</summary>
        <h4>${setting.official?'提交信息':'训练数据'}</h4><p>${esc(r.trainingData)}</p>
        <h4>评测说明</h4><p>${esc(r.evaluationNotes)}</p>

        <h4>结果出处</h4><p>${esc(r.sourceVersion)} · ${esc(r.locator)}</p>
        </details>
        <details class="bf-evidence">
          <summary>参数量与团队来源</summary>
        ${r.teamNote?`<p>${esc(r.teamNote)}${/^https:\/\//.test(r.iconSource||'')?` <a href="${esc(r.iconSource)}" target="_blank" rel="noopener noreferrer">标识来源 ↗</a>`:''}</p>`:''}
        ${refs.length?`<h4>${!r.paramsB?'总参数量待核':r.paramsEstimated?'参数量估算':'参数统计范围'}${r.paramsScope?' · '+esc(r.paramsScope):''}</h4>`:''}
        ${r.paramsDetail?`<p class="bf-component">${esc(r.paramsDetail)}</p>`:''}
        ${r.profileNote?`<p>${esc(r.profileNote)}</p>`:''}
        ${refs.length?`<div class="bf-references">${refs.map((s,i)=>{
          const name=s.split('/')[2].replace(/^www\./,'');
          return `<a href="${esc(s)}" title="${esc(s)}" target="_blank" rel="noopener noreferrer">${i+1} · ${esc(name)} ↗</a>`;
        }).join('')}</div>`:''}
          <div class="sr-actions">
          ${r.dateSource&&r.dateSource!==r.source?`<a href="${esc(r.dateSource)}" target="_blank" rel="noopener noreferrer">日期来源 ↗</a>`:''}
          ${r.inputSource&&r.inputSource!==r.source?`<a href="${esc(r.inputSource)}" target="_blank" rel="noopener noreferrer">输入来源 ↗</a>`:''}
          ${r.teamSource&&r.teamSource!==r.source&&(!r.paramsB||r.teamSource!==r.profileSource)?`<a href="${esc(r.teamSource)}" target="_blank" rel="noopener noreferrer">团队来源 ↗</a>`:''}
          ${r.profileSource&&r.profileSource!==r.source&&!refs.includes(r.profileSource)&&r.paramsB?`<a href="${esc(r.profileSource)}" target="_blank" rel="noopener noreferrer">参数来源 ↗</a>`:''}
          </div>
        </details>`;
      info.querySelector('[data-pair-start]').onclick=()=>model.compare(r.id);
      if(r.paperId)info.querySelector('[data-paper]').onclick=()=>info.close();
      info.querySelector('[data-info-close]').onclick=()=>info.close();
      tip.hidden=true;info.showModal();info.scrollTop=0;
    }
    more.onclick=()=>{
      ui.expanded=!ui.expanded;paint();
      if(!ui.expanded)host.querySelector('.sr-board').scrollIntoView({block:'start'});
    };
    const tip=host.querySelector('#bf-hover');
    function hint(e){
      if(drag?.active)return;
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
    mount.onpointerleave=()=>{hideHint();if(!drag?.active)cancel();};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();setBrush(false);}},events);
    mount.onscroll=hideHint;
    mount.onclick=e=>{
      if(swallow&&e.type==='click'){swallow=false;return;}
      const col=e.target.closest('[data-sort]');
      if(col)return model.onMetric(col.dataset.sort);
      inspect(e.target.closest('[data-report]'));
    };
    mount.onkeydown=e=>{
      if(e.target.matches('[data-sort],[data-report]')&&['Enter',' '].includes(e.key)){
        e.preventDefault();mount.onclick(e);
      }
    };
    buttons.forEach(b=>b.onclick=()=>{
      if(b.dataset.figure==='pair'&&model.query)return model.compare(ui.a);
      if(b.dataset.figure==='scatter'&&model.switchToSR())return;
      ui.mode=b.dataset.figure;paint();
    });
    download.onclick=()=>{
      const graphic=mount.querySelector('svg')?.cloneNode(true);if(!graphic)return;
      const width=Number(graphic.getAttribute('width')),height=Number(graphic.getAttribute('height'));
      const scope=model.query?'筛选 · '+model.query:'';
      const range=ui.mode==='scatter'?[asDate(box.start)+' – '+asDate(box.end),scaleChoice.selectedOptions[0].textContent]:[];
      const header=[setting.name,scope,range,desc.textContent,caption(),ui.mode==='pair'?['A '+label(ids.get(ui.a)),'B '+label(ids.get(ui.b))]:[],host.querySelector('#bf-note').textContent].flat();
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
  g.RadarFigures={bind,meta,overview,scatter,pack,pairPlot,tickSpan,timeAxis,within};
  if(typeof module!=='undefined')module.exports=g.RadarFigures;
})(typeof window!=='undefined'?window:globalThis);
