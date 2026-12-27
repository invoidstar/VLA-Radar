'use strict';
const a=require('node:assert/strict'),S=require('../../site/js/features/research/benchmark-settings.js');
let count=0;const ok=(name,f)=>{f();count++;};
const setting={direction:'higher',columns:['Average']};
const row=(id,method,v)=>({id,method,values:{Average:v}});
const rows=[row('a','Same',80),row('b','Same',90),row('c','Other',null),row('d','Zero',0)];
const index=require('../../'+require('../../data/library.json').boardIndexUrl);
const choose=q=>S.selectBoard(index.settings,new URLSearchParams(q)).dataset;
ok('one tab per SR scope including retired URLs',()=>{
 a.equal(choose(''),'LIBERO');
 a.equal(choose('dataset=RoboTwin&lbRows=all&lbMetric=Time'),'RoboTwin');
 a.equal(choose('track=leanwam-robotwin10'),'RoboTwin');
 a.equal(choose('track=leanwam-libero-plus'),'LIBERO-Plus');
 a.equal(choose('dataset=RoboDojo+real'),'LIBERO');
 a.equal(new Set(index.settings.map(s=>s.dataset)).size,index.settings.length);
 a(index.settings.length<=10);
});
ok('search normalizes punctuation and case without duplicates',()=>{
 const all=[{method:'Fast-VLA'},{method:'TurboVLA'}];
 a.deepEqual(S.filterRows(all,'fast vla'),[all[0]]);
 a.equal(S.filterRows(all,'missing').length,0);
});
ok('stable display for tied scores and genuine zero',()=>{
 const all=[{method:'D',values:{SR:0}},{method:'B',values:{SR:92}},{method:'A',values:{SR:92}}];
 a.deepEqual(S.sorted(all).map(r=>r.method),['A','B','D']);
 a.equal(all[0].values.SR,0);
});
const F=require('../../site/js/features/research/benchmark-figures.js');
const mixed={name:'A & B',columns:['Average','Time'],unit:'percent',direction:'higher',
 columnMeta:{Time:{direction:'lower',unit:'seconds'}}};
const raw=[0,.015,.013].map((t,i)=>({...row(String(i),'<example>',i?null:91),paperId:'p1',values:{Time:t,Average:i?null:91}}));
for(const s of index.settings){
 const {results}=require('../../'+s.resultUrl);
 const model={valid:results,rows:results,setting:s,metric:'SR',unit:'percent'};
 ok(s.dataset+' desktop and mobile charts have finite coordinates and one point per model',()=>{
   for(const w of [268,960]){
     const chart=F.overview(w,model),full=F.overview(w,{...model,expanded:true});
     a.equal(chart.match(/data-report=/g).length,Math.min(10,results.length));
     a.equal(full.match(/data-report=/g).length,results.length);
     for(const svg of [chart,full,F.scatter(w,model),F.pairPlot(w,model,...results.slice(0,2))]){
       a(!/NaN|undefined|Infinity|width="-/.test(svg));
     }
   }
 });
}
ok('scatter retains ties without moving scores or hiding a point',()=>{
 const pts=F.pack(Array.from({length:16},(_,i)=>({x:120+i%3,y:90,r:10+i%4})),[0,0,280,230]);
 pts.forEach((p,i)=>{
   a.equal(p.x,120+i%3);a.equal(p.y,90);
   for(const q of pts.slice(0,i))a(Math.hypot(p.cx-q.cx,p.cy-q.cy)>p.r+q.r);
 });
 const valid=raw.map((r,i)=>({...r,date:'2026-01-0'+(i+1),paramsB:[null,1,7][i],type:'VLA'}));
 const chart=F.scatter(500,{valid,metric:'Time',unit:'seconds',setting:mixed});
 a.equal(chart.match(/data-report=/g).length,3);
 a(chart.includes('stroke-dasharray="3 2"'));
 a(!chart.includes('<example>'));
});
ok('parameter labels stay short without changing source counts or the estimate flag',()=>{
 const valid=raw.map((r,i)=>({...r,date:'2026-01-0'+(i+1),paramsB:[3.353433872,.32049,null][i],paramsEstimated:i===1}));
 const chart=F.scatter(500,{valid,metric:'Time',unit:'seconds',setting:mixed});
 a(chart.includes('3.35B')&&!chart.includes('3.353433872B'));
 a(chart.includes('≈320.5M')&&chart.includes('stroke-dasharray="3 2"'));
 a.equal(valid[0].paramsB,3.353433872);
});
ok('model attribution and reviewed scope survive the build',()=>{
 const {models,aliases,icons}=require('../../'+index.modelIndexUrl);
 for(const r of Object.values(models).flatMap(group=>Object.values(group))){
   if(r.teamNote)a(icons[aliases[r.team]]&&r.iconSource.startsWith('https://'));
   if(r.paramsScope)a(r.note&&r.paramsReferences.length);
   if(r.paramsEstimated)a(r.paramsB>0&&r.paramsSource);
 }
 const nj=models.paper['r-simvla-2-libero-7'];
 a(nj.team.includes('南京大学')&&nj.team.includes('Frontier Robotics'));
 a.notEqual(aliases[nj.team],aliases['Frontier Robotics']);
 a.notEqual(models.robotwin2['CloudRobo-WM-Preview'].paramsB,models.robotwin2['CloudRobo-WM'].paramsB);
});
ok('time zoom is reversible and includes both endpoints',()=>{
 const start=Date.parse('2022-01-01'),end=Date.parse('2026-11-30');
 for(const linear of [false,true]){
   const axis=F.timeAxis(start,end,linear);
   a.equal(axis.position(start),0);a.equal(axis.position(end),1);
   for(const u of [0,.15,.5,.9,1])a(Math.abs(axis.position(axis.date(u))-u)<1e-9);
   a.equal(F.timeAxis(end,end,linear).position(end),.5);
   a.equal(F.timeAxis(end,end,linear).date(.4),end);
   if(!linear)a(axis.position((end+start)/2)<.5);
 }
 const box={start,end,y:[55,80]};
 for(const [date,score,inside] of [['2022-01-01',55,true],['2026-11-30',80,true],['2026-11-30',81,false],['2026-12-01',65,false]]){
   a.equal(F.within({date,values:{SR:score}},'SR',box),inside);
 }
});
ok('figures keep units, escape source text and omit missing deltas',()=>{
 const model={rows:raw,valid:raw,metric:'Time',setting:mixed,unit:'seconds'};
 for(const w of [308,960]){
   const plot=F.overview(w,model),pair=F.pairPlot(w,model,raw[0],raw[1]);
   a(plot.includes('0.015 s')&&plot.includes('&lt;example&gt;'));
   a(pair.includes('-0.015 s')&&pair.includes('—'));
   for(const svg of [plot,pair,F.scatter(w,model)])a(!/NaN|undefined|Infinity|<example>/.test(svg));
 }
});
ok('small deltas compare percentage points without rounding to a tie',()=>{
 const one=row('a','One',99.55),two=row('b','Two',99.3);
 const plot=F.pairPlot(800,{setting:{...setting,name:'A',unit:'percent'},metric:'Average'},one,two);
 a(plot.includes('+0.25 pp'));
});

console.log(`PASS: ${count} SR selection / search / chart assertions.`);
