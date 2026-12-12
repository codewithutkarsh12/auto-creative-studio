const assert = require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const ctx=vm.createContext({console});
for(const file of ['effects','recipes','expansion','nature','material','graphic','stories','exports']){
  if(fs.existsSync('dist/'+file+'.js')) vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),ctx);
}
const api=vm.runInContext('({catalog,skins,groups})',ctx);
assert.equal(api.catalog.length,96);
assert.equal(api.groups.length,32);
assert.equal(new Set(api.catalog.map(r=>r[0])).size,96);
assert.equal(new Set(api.catalog.map(r=>api.skins[r[0]])).size,96);
const {build,defaults,registry,layers}=vm.runInContext('({build,defaults,registry,layers})',ctx);
const reg=registry();
assert.equal(reg.effects.length,96);
assert.match(layers.press[1],/brightness\(calc\(1 - .09 \* var\(--blend\)/);
assert.equal(new Set(api.groups).size,32);
assert.equal(new Set(api.catalog.map(r=>r[1].toLowerCase())).size,96);
assert.deepEqual(JSON.parse(JSON.stringify(reg.effects.slice(0,30).map(({id,name,category,settings})=>[id,name,category,settings]))),require('./v2-baseline.json'));
const names=new Set();
const {drawings,inner,curves,luminance}=vm.runInContext('({drawings,inner,curves,luminance})',ctx);
// The return thread must cross the first pass rather than retrace it.
const threadSlope=cls=>{
 const path=inner.mend.split('class="mat-'+cls+'" d="')[1].split('"')[0];
 return Array.from(path.matchAll(/M(\d+) (\d+)L(\d+) (\d+)/g),([_,x1,y1,x2,y2])=>Math.sign((x2-x1)*(y2-y1)));
};
assert.deepEqual(threadSlope('thread'),[1,1,1]);
assert.deepEqual(threadSlope('cross'),[-1,-1,-1]);
for(let i=0;i<96;i++){
 const entry=reg.effects[i], s=defaults(api.catalog[i]);
 assert.equal(entry.id,api.catalog[i][0]);
 if(i>=30){
  const {id,name,label}=entry;
  assert.match(id,/^[a-z]+$/);
  assert.match(drawings[id],/^[Mm]/);
  assert.ok(inner[id].replace(/<[^>]*>/g,'').replace(/\s/g,'').includes(label.replace(/\s/g,'')),name+' visible label');
  assert.ok(Object.hasOwn(curves,s.easing)&&s.duration%10===0&&s.intensity>0&&s.intensity<=100,name+' settings');
  const [lo,hi]=[luminance(s.fill),luminance(s.ink)].sort((a,b)=>a-b);
  assert.ok((hi+.05)/(lo+.05)>=4.5,name+' contrast');
  for(const token of ['&.playing','var(--power)','var(--ease)','var(--time)','@keyframes'])assert.ok(api.skins[id].includes(token),name+' missing '+token);
  assert.doesNotMatch(api.skins[id],/infinite|@import|url\(/i);
  assert.doesNotMatch(inner[id],/<script|onclick|javascript:|src=/i);
 }
 for(const [,key] of api.skins[entry.id].matchAll(/@keyframes\s+([\w-]+)/g)){
   assert.ok(!names.has(key),'duplicate keyframes '+key); names.add(key);
 }
 const base=build(i,s,false);
 assert.equal(base.parts.All,entry.snippet);
 assert.match(base.parts.Tailwind,/w-\[220px\]/);
 assert.match(base.parts.React,/useEffect/);
 new vm.Script(base.parts.React.replace(/^import .*$/mg,'').replace('export default ',''));
 new vm.Script(base.parts.JS);
 for(const other of entry.layers){
 const mix=build(i,{...s,layer:other,blend:55,delay:120,easing:'Custom',curve:[0.2,0.5,0.9,1.2]},false);
 assert.match(mix.parts.HTML,/120ms/);
 assert.match(mix.parts.CSS,/ab-layer-/);
 assert.match(mix.parts.HTML,/cubic-bezier\(0.2, 0.5, 0.9, 1.2\)/);
 assert.match(mix.parts.Tailwind,/120ms/);
 new vm.Script(mix.parts.JS);
 }
}
console.log(reg.effects.reduce((n,r)=>n+r.layers.length,0),'base and layer combinations');
console.log('PASS · 96 distinct recipes, 96 registry matches, HTML, JS, React syntax, Tailwind classes and custom mixes');
