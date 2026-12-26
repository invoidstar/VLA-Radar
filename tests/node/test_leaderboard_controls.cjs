'use strict';
const a=require('node:assert/strict'),R=require('../../site/js/features/research/research.js'),C=require('../../site/js/features/experience/experience-core.js');
let count=0;
const ok=(name,f)=>{f();count++;};
const track={id:'t',columns:['Average','Task','Loss'],direction:'higher',unit:'percent',comparisonScope:'protocol',columnDirections:{Loss:'lower'}};
const row=(id,v,task=v)=>({id,method:id,paperId:'p001',trackId:'t',values:{Average:v,Task:task,Loss:v},evidence:'checked',verifiedAt:'2026-09-19',source:'https://example.org/paper',sourceVersion:'v1',locator:'Table 1'});
const rows=[row('high',90,2),row('zero',0,40),row('null',null,null),row('tie',90,20)];
const copy=JSON.stringify(rows);
ok('all columns not just Average',()=>a.deepEqual(R.boardRows(rows,track,'Task').map(r=>r.id),['zero','tie','high','null']));
ok('ascending keeps null last and zero valid',()=>a.deepEqual(R.boardRows(rows,track,'Average','asc').map(r=>r.id),['zero','high','tie','null']));
ok('display direction cannot invert scientific ranks',()=>a.deepEqual(R.boardRows(rows,track,'Average','asc').map(r=>r.rank),[3,1,1,null]));
ok('default lower direction',()=>a.equal(R.boardRows(rows,{...track,direction:'lower'},'Task')[0].id,'high'));
ok('explicit metric direction takes priority',()=>a.equal(R.boardRows(rows,track,'Loss')[0].id,'zero'));
ok('source order restored',()=>a.deepEqual(R.boardRows(rows,track,'Task','source').map(r=>r.id),rows.map(r=>r.id)));
ok('paper-table reorder never gives rank',()=>a(R.boardRows(rows,{...track,comparisonScope:'paper-table'},'Task').every(r=>r.rank===null)));
ok('stable ties by method and ID',()=>a.deepEqual(R.sortRows([row('tie',2),row('high',2)],'Average').map(r=>r.id),['high','tie']));
ok('NaN infinity undefined are missing',()=>a.deepEqual(R.sortRows([row('a',Infinity),row('b',NaN),row('c',undefined),row('z',0)],'Average','asc').map(r=>r.id),['z','a','b','c']));
ok('no mutation',()=>a.equal(JSON.stringify(rows),copy));
ok('sort entire population before pagination',()=>{const x=Array.from({length:60},(_,i)=>row('r'+i,i));a.equal(R.boardRows(x,track,'Average').slice(0,20)[0].values.Average,59);});
const pp=new Map([['p001',{name:'Reporting paper',firstPublished:'2024-06-14'}],['p002',{firstPublished:'2025-01-02'}]]);
ok('exact UTC day',()=>a.equal(C.exactDay('2024-02-29'),Date.UTC(2024,1,29)));
ok('reject partial and impossible dates',()=>{for(const d of [null,'','2024','2024-06','2025-02-29','2024-02-30','2024-13-01','today','2024-01-01T00:00:00Z'])a.equal(C.exactDay(d),null);});
let d=C.scatterData(track,rows,'Average',pp);
ok('missing scores do not become zero',()=>{a.equal(d.missingScore,1);a.equal(d.validCount,3);a(d.groups.some(g=>g.value===0));});
ok('coincident rows retained not averaged',()=>{a.equal(d.groups.length,2);a.equal(d.groups.find(g=>g.value===90).points.length,2);});
ok('source paper date is not inferred method date',()=>{a.equal(d.groups[0].date,'2024-06-14');a.equal(d.oneDate,true);});
ok('single-date extent finite nonzero',()=>{a(d.start<d.end);a(Number.isFinite(d.start));});
ok('verification date separately selectable',()=>a.equal(C.scatterData(track,rows,'Average',pp,'verifiedAt').groups[0].date,'2026-09-19'));
ok('no fallback date if paper unknown',()=>{let z=C.scatterData(track,rows,'Average',{});a.equal(z.validCount,0);a.equal(z.missingDate,3);a(Number.isFinite(z.start));});
ok('no fallback from partial date',()=>a.equal(C.scatterData(track,rows,'Average',{p001:{firstPublished:'2024'}}).validCount,0));
ok('source isolation and candidates excluded',()=>{let z=C.scatterData(track,[...rows,{...row('wrong',100),trackId:'other'},{...row('draft',100),evidence:'candidate'}],'Average',pp);a.equal(z.eligible,4);});
ok('different real dates remain distinct',()=>a.equal(C.scatterData(track,[row('a',2),{...row('b',2),paperId:'p002'}],'Average',pp).groups.length,2));
ok('zero score domain percent',()=>{let z=C.scatterData(track,[row('a',0)],'Average',pp);a.equal(z.min,0);a.equal(z.max,100);});
ok('score unit and negative values not percent-converted',()=>{let z=C.scatterData({...track,unit:'score'},[row('a',-1),row('b',0.3)],'Average',pp);a.equal(z.min,-1);a.equal(z.groups[1].value,0.3);});
ok('metric fallback safe',()=>a.equal(C.scatterData(track,rows,'unknown',pp).metric,'Average'));
const mixed={...track,unit:'score',columnUnits:{Task:'percent',Loss:'seconds'}};
ok('mixed metrics use the same unit and direction in bars and scatter',()=>{
 for(const [metric,unit,direction,max] of [['Task','percent','higher',100],['Average','score','higher',90],['Loss','seconds','lower',90]]){
  const bar=C.chartData(mixed,rows,metric),scatter=C.scatterData(mixed,rows,metric,pp);
  for(const v of [bar,scatter])a.deepEqual([v.unit,v.direction,v.max],[unit,direction,max]);
 }
});
ok('tiny positive seconds retain a meaningful zero baseline and precision',()=>{
 const x=[row('zero',0),row('fast',.003171),row('slow',.006342),row('missing',null)];
 const bar=C.chartData(mixed,x,'Loss'),scatter=C.scatterData(mixed,x,'Loss',pp);
 a.deepEqual(bar.rows.map(r=>r.width),[0,50,100]);a.equal(bar.missing,1);
 a.equal(scatter.min,0);a.equal(scatter.max,.006342);a.equal(scatter.groups[1].value,.003171);
 for(const subset of [[],[row('nil',null)],[row('zero',0)]]){
  const scale=C.chartData(mixed,subset,'Loss');
  a.equal(scale.min,0);a.equal(scale.max,1);a(scale.rows.every(r=>r.width===0));
  a.equal(C.scatterData(mixed,subset,'Loss',pp).max,1);
 }
});
ok('mixed CSV labels each metric, preserves values and keeps date basis at its original index',()=>{
 const x=[row('trial',0,45)];
 const csv=C.csv(mixed,x);
 a(csv.includes('"0","45","0","Average=score | Task=percent | Loss=seconds"'));
 a(csv.includes('"Average=higher | Task=higher | Loss=lower"'));
 const line=C.scatterCSV(mixed,x,'Loss',pp,'verifiedAt').split('\r\n')[1];
 a(line.includes('"Loss","0","seconds","VLA-Radar verification date"'));
 a(line.endsWith('"lower"'));
 a(C.csv(track,x).includes('"percent","t"'));
});
ok('setting column metadata is also respected without a flattened track mapping',()=>{
 const setting={id:'t',columns:['Average','Task'],unit:'score',direction:'higher',columnMeta:{Task:{unit:'percent',direction:'lower'}}};
 const bar=C.chartData(setting,rows,'Task');
 a.equal(bar.unit,'percent');a.equal(bar.direction,'lower');a.equal(bar.max,100);
 a(C.csv(setting,rows).includes('"Average=score | Task=percent"'));
});
ok('empty selection does not manufacture a point',()=>{let z=C.scatterData(track,[],'Average',pp);a.equal(z.groups.length,0);a.equal(z.validCount,0);});
ok('10000 results bounded without silent loss',()=>{let z=C.scatterData(track,Array.from({length:10000},(_,i)=>row('r'+i,i)),'Average',pp);a.equal(z.totalGroups,10000);a.equal(z.groups.length,500);a.equal(z.plottedCount,500);a.equal(z.validCount,10000);});
ok('CSV retains excluded rows with explicit reason',()=>{const csv=C.scatterCSV(track,[...rows,{...row('unknown',1),paperId:'p999'}],'Average',pp);a(csv.includes('missing exact day'));a(csv.includes('missing numeric score'));a(csv.includes('not necessarily method release date'));a.equal(csv.split('\r\n').length,6);});
ok('CSV zero preserved and formula text escaped',()=>{const csv=C.scatterCSV(track,[{...row('z',0),method:'=1+2'}],'Average',pp);a(csv.includes('"0"'));a(csv.includes('"\'=1+2"'));});
ok('URL helper refuses executable sources',()=>a(C.scatterCSV(track,[{...row('bad',1),source:'javascript:alert(1)'}],'Average',pp).includes('"#"')));

ok('arXiv variants share navigation key only',()=>a.equal(R.sourceKey('https://arxiv.org/pdf/2406.09246v3.pdf#page=2'),R.sourceKey('https://ar5iv.labs.arxiv.org/html/2406.09246')));
ok('distinct papers stay distinct',()=>a.notEqual(R.sourceKey('https://arxiv.org/abs/2608.08023'),R.sourceKey('https://arxiv.org/abs/2607.05468')));
ok('publisher HTML and PDF alias',()=>a.equal(R.sourceKey('https://proceedings.mlr.press/v164/shridhar22a.html'),R.sourceKey('https://proceedings.mlr.press/v164/shridhar22a/shridhar22a.pdf')));
ok('official version query never dropped',()=>a.notEqual(R.sourceKey('https://example.org/board?v=1'),R.sourceKey('https://example.org/board?v=2')));
ok('partial sizes stay out of the numeric parameter field',()=>{
 const [head,line]=C.csv(track,[{...rows[0],team:'Example',type:'WAM',paramsScope:'已知组件',paramsDetail:'执行器 3B',paramsReferences:['https://example.org/weights']}]).split('\r\n');
 const fields=head.split(','), cells=line.split(',');
 a.equal(fields.length,cells.length);
 a.equal(cells[fields.indexOf('"Params (B)"')],'""');
 a.equal(cells[fields.indexOf('"Components or variants"')],'"执行器 3B"');
 a.equal(cells[fields.indexOf('"Parameter references"')],'"https://example.org/weights"');
});
ok('unsafe or invalid source absent',()=>{for(const u of ['',null,'javascript:alert(1)','https://user:pass@example.org'])a.equal(R.sourceKey(u),'');});
const nav=[{id:'a',dataset:'RoboCasa',source:'https://arxiv.org/html/2406.02523v1',name:'Original · 1',comparisonScope:'paper-table',columns:['S']},{id:'b',dataset:'RoboCasa',source:'https://arxiv.org/html/2406.02523v2',name:'Original · 2',comparisonScope:'protocol',columns:['L']},{id:'c',dataset:'RoboCasa365',source:'https://arxiv.org/html/2406.02523v1',name:'Other',comparisonScope:'protocol'}, {id:'x',dataset:'RoboCasa',source:'',name:'Missing'}, {id:'y',dataset:'RoboCasa',source:'',name:'Missing'}];
const navCopy=JSON.stringify(nav);
ok('same-source multiple settings navigable as one group',()=>a.equal(R.boardGroups(nav).length,4));
ok('RoboCasa365 cannot join RoboCasa source group',()=>a.deepEqual(R.boardGroups(nav)[1].tracks.map(t=>t.id),['c']));
ok('unknown sources stay independent',()=>a.equal(R.boardGroups(nav).filter(g=>g.tracks[0].source==='').length,2));
ok('group label can use verified public catalog identity',()=>a.equal(R.boardGroups(nav,[{id:'p',name:'RoboCasa',arxiv:'2406.02523'}])[0].label,'RoboCasa'));
ok('group is not a common protocol',()=>{const g=R.boardGroups(nav)[0];a.equal(g.kind,'多类证据');a.deepEqual(g.tracks.map(t=>t.columns),[['S'],['L']]);});
ok('navigation never mutates source tracks',()=>a.equal(JSON.stringify(nav),navCopy));
const fs=require('fs');const actual=JSON.parse(fs.readFileSync('catalog/benchmarks.json','utf8')).tracks;
ok('all real tracks appear exactly once',()=>a.deepEqual(R.boardGroups(actual).flatMap(g=>g.tracks.map(t=>t.id)).sort(),actual.map(t=>t.id).sort()));
ok('grouping reduces real entry count',()=>a(R.boardGroups(actual).length<actual.length));
ok('RoboCasa365 budget versions one source, separate settings',()=>{const g=R.boardGroups(actual.filter(t=>t.dataset==='RoboCasa365'));a(g.some(g=>g.tracks.some(t=>t.id==='robocasa365-paper-v1-target-50')&&g.tracks.some(t=>t.id==='robocasa365-paper-v1-target-500')));});
ok('grouping 10000 tracks keeps every record',()=>{const x=Array.from({length:10000},(_,i)=>({...nav[0],id:'x'+i}));const g=R.boardGroups(x);a.equal(g.length,1);a.equal(g[0].tracks.length,10000);});
ok('RoboTwin core six protocol families persist and source-specific new tracks stay accessible',()=>{const rt=actual.filter(t=>t.dataset==='RoboTwin'),g=R.protocolGroups(rt);a(rt.length>=20);a.equal(g.filter(x=>x.explicit).length,6);a(g.length>=6);a.equal(g.flatMap(x=>x.tracks).length,rt.length);a.equal(new Set(g.flatMap(x=>x.tracks.map(t=>t.id))).size,rt.length);});
ok('RoboTwin subset studies are a non-aggregating series',()=>{const g=R.protocolGroups(actual.filter(t=>t.dataset==='RoboTwin')).find(x=>x.id==='robotwin2-partial-subset-studies');a.equal(g.mode,'series');a.equal(g.tracks.length,4);});
ok('method aliases group recipes without score selection',()=>{const g={primaryTrackId:'a',tracks:[{id:'a'},{id:'b'}]},loaded=[{track:{id:'a'},data:{results:[{id:'x',trackId:'a',method:'pi0.5',evidence:'checked',supersedes:''}]}},{track:{id:'b'},data:{results:[{id:'y',trackId:'b',method:'π0.5',evidence:'checked',supersedes:''}]}}];const m=R.methodGroups(g,loaded);a.equal(m.length,1);a.equal(m[0].variants.length,2);a.equal(m[0].primary.row.id,'x');});
console.log(`PASS: ${count} leaderboard sorting / scatter / source-date / scale / CSV assertions.`);
