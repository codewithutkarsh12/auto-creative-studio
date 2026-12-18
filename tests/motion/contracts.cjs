const assert = require('node:assert/strict');
const fs = require('node:fs');
const api = require('../../dist/motion/engine.js');
const read = file => JSON.parse(fs.readFileSync('dist/'+file,'utf8'));
const {studies, palettes} = api;
const original = ['Editorial entrance','Architectural hinge','Contour field','Exploded assembly','Three-part narrative','Light through time'];
assert.deepEqual(studies.filter(s=>s.phase===2).map(s=>s.name),original);
const baseline = [...read('registry.json').effects, ...read('avatar/registry.json').characters];
const ids=new Set(baseline.map(x=>x.id).concat(['fold','sequence','contour','glass','light','metal','flow','reveal']));
assert.equal(baseline.length,119);
assert.equal(studies.length,10);
for(const def of studies){
 assert.match(def.id,/^[a-z]+(-[a-z]+)+$/);
 assert(!ids.has(def.id));ids.add(def.id);
 for(const palette of Object.keys(palettes)){
  const spec=api.normalize({id:def.id,palette,amount:999,duration:0,progress:-9});
  assert.equal(spec.id,def.id);assert.equal(spec.palette,palette);
  assert.equal(spec.amount,def.max);assert.equal(spec.duration,1);assert.equal(spec.progress,0);
  assert.deepEqual(api.normalize(JSON.parse(JSON.stringify(spec))),spec);
  const snippet=api.html(spec);
  assert(snippet.includes('<!doctype html>')&&snippet.includes('mount('));
  assert(!/<script[^>]+src=|https?:\/\/(?!www\.w3\.org)|\beval\(/i.test(snippet));
 }
}
assert.throws(()=>api.normalize({id:'constructor'}));
assert.throws(()=>api.normalize({id:studies[0].id,palette:'__proto__'}));
assert.throws(()=>api.normalize({id:studies[0].id,ease:'<svg>'}));
assert.throws(()=>api.normalize({id:studies[0].id,amount:Infinity}));
assert.throws(()=>api.html({id:studies[0].id,text:'</script>'}));
assert.deepEqual(read('motion/registry.json'),api.registry);
console.log('PASS 6 originals + Driftlab + 3 new IDs, 119 host IDs and 8 visual effect IDs compared, '+studies.length*Object.keys(palettes).length+' configs and local HTML exports, invalid input rejection and registry parity');
