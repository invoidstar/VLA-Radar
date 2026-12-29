'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../../site/js/features/library/app.js'),'utf8');
const a=source.indexOf('  function parseUrl()'), b=source.indexOf('  function syncUrl(',a);
assert(a>=0&&b>a,'URL function extraction must match app.js');
function fixture(url){
 const u=new URL(url), state={};
 const c={URL,URLSearchParams,Dates:require('../../site/js/core/dates.js'),TIME_UNKNOWN:'undated',views:{papers:'Papers',reading:'Reading',coverage:'Map',about:'About',leaderboards:'Leaderboards'},state,location:{href:u.href,search:u.search,hash:u.hash}};
 vm.createContext(c);vm.runInContext(source.slice(a,b),c);c.parseUrl();return c;
}
let c=fixture('https://example.test/VLA-Radar/?view=topics');
assert.equal(c.state.view,'coverage');assert.equal(c.makeUrl().searchParams.get('view'),'coverage');
c=fixture('https://example.test/VLA-Radar/?resource=code');
assert.equal(c.state.resource,'code');assert.equal(c.makeUrl().searchParams.get('resource'),'code');
c=fixture('https://example.test/VLA-Radar/?view=reading&q=openvla&resource=code&topic=vla');
assert.equal(c.makeUrl(false,true).search,'?q=openvla&topic=vla&resource=code');
c=fixture('https://example.test/VLA-Radar/?resource=project');
assert.equal(c.state.resource,'');assert(!c.makeUrl().searchParams.has('resource'));
for(const legacy of ['year=2025&week=2026-W35&priority=deep','year=2026&week=undated&priority=overview','year=%3Cscript%3E&week=bad']){
 c=fixture('https://example.test/VLA-Radar/?month=2026-08&resource=code&sort=recommended&'+legacy);
 assert.equal(c.state.month,'2026-08');assert.equal(c.state.sort,'newest');
 for(const key of ['year','week','priority'])assert(!c.state[key]);
 for(const publicOnly of [false,true]){
  const params=c.makeUrl(false,publicOnly).searchParams;
  assert.equal(params.get('month'),'2026-08');assert.equal(params.get('resource'),'code');
  for(const key of ['year','week','priority'])assert(!params.has(key));
  assert(!params.has('sort') || params.get('sort')==='newest');
 }
}
c=fixture('https://example.test/VLA-Radar/?q=OpenVLA&week=2026-W04&sort=recommended');
assert.equal(c.state.sort,'relevance');
assert.equal(c.makeUrl(false,true).search,'?q=OpenVLA');
c=fixture('https://example.test/VLA-Radar/?q=OpenVLA&sort=newest');
assert.equal(c.makeUrl(false,true).searchParams.get('sort'),'newest');
for(const sort of ['oldest','title']){
 c=fixture('https://example.test/VLA-Radar/?sort='+sort+'&month=2026-08');
 assert.equal(c.makeUrl(false,true).searchParams.get('sort'),sort);
}
for(const view of ['timeline','news','updates']){c=fixture('https://example.test/VLA-Radar/?view='+view);assert.equal(c.state.view,'papers');}
c=fixture('https://example.test/VLA-Radar/?view=reading&q=RT-1&week=2022-W50#paper=p052');c.state.status='read';
assert.equal(c.makeUrl(true,true).searchParams.has('view'),false);assert.equal(c.makeUrl(true,true).searchParams.has('status'),false);
assert.equal(c.makeUrl(true,true).hash,'#paper=p052');assert.equal(c.makeUrl(false,true).hash,'');
c=fixture('https://example.test/VLA-Radar/?view=leaderboards&dataset=RoboCasa&track=robocasa24-cosmos-table');assert.equal(c.makeUrl().searchParams.get('dataset'),'RoboCasa');assert.equal(c.makeUrl().searchParams.get('track'),'robocasa24-cosmos-table');
console.log('PASS: URL tests: month filters, retired parameters, sorting, public sharing and leaderboard tracks.');

c=fixture('https://example.test/VLA-Radar/?view=leaderboards&dataset=LIBERO&track=t&lbMetric=Long&lbOrder=asc&lbChart=scatter&lbTime=firstPublished');
for(const [key,value] of Object.entries({lbMetric:'Long',lbOrder:'asc',lbChart:'scatter',lbTime:'firstPublished'}))assert.equal(c.makeUrl(true,true).searchParams.get(key),value);
console.log('PASS: shared leaderboard URLs preserve metric, ordering and source-scoped chart choices.');
