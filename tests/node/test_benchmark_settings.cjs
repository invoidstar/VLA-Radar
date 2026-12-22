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
     for(const svg of [chart,full,F.distribution(w,model),F.pairPlot(w,model,...results.slice(0,2))]){
       a(!/NaN|undefined|Infinity|width="-/.test(svg));
     }
   }
 });
}
ok('histogram retains both endpoints, ties and zero',()=>{
 a.deepEqual(F.histogram([0,0,0]).bins,[3]);
 a.deepEqual(F.histogram([0,1,2,2]).bins,[1,3]);
});
ok('figures keep units, escape source text and omit missing deltas',()=>{
 const model={rows:raw,valid:raw,metric:'Time',setting:mixed,unit:'seconds'};
 for(const w of [308,960]){
   const plot=F.overview(w,model),pair=F.pairPlot(w,model,raw[0],raw[1]);
   a(plot.includes('0.015 s')&&plot.includes('&lt;example&gt;'));
   a(pair.includes('-0.015 s')&&pair.includes('—'));
   for(const svg of [plot,pair,F.distribution(w,model)])a(!/NaN|undefined|Infinity|<example>/.test(svg));
 }
});
ok('small deltas compare percentage points without rounding to a tie',()=>{
 const one=row('a','One',99.55),two=row('b','Two',99.3);
 const plot=F.pairPlot(800,{setting:{...setting,name:'A',unit:'percent'},metric:'Average'},one,two);
 a(plot.includes('+0.25 pp'));
});

console.log(`PASS: ${count} SR selection / search / chart assertions.`);
