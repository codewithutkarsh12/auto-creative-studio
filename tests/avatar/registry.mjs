import {readFileSync as read,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {examples,STATES,MOODS,renderAvatarSvg} from '../../dist/avatar/engine/index.js';
import {validateDefinition} from '../../dist/avatar/model.js';
const data = path=>JSON.parse(read('dist/avatar/'+path,'utf8'));
const registry=data('registry.json');
assert.equal(registry.schema,'auto.avatar-registry');
assert.equal(registry.characters.length,23);
assert.equal(new Set(registry.characters.map(c=>c.id)).size,23);
assert.deepEqual(registry.states,STATES);
assert.deepEqual(registry.moods,MOODS);
assert.equal(registry.characters.filter(c=>c.source==='starter').length,7);
const colors=data('gallery/colors.json');
for(const c of registry.characters){
 const original=examples.find(x=>x.id===c.id)??data('gallery/'+c.id+'.json');
 assert.deepEqual(c.definition,validateDefinition(original));
 assert.equal(c.id,c.definition.id);
 assert.equal(c.color,colors[c.id]);
 assert.equal(read('dist/avatar/'+c.thumbnail,'utf8'),renderAvatarSvg(c.definition,{color:c.color,size:96,reducedMotion:true}));
}
assert.match(read('dist/index.html','utf8'),/href="avatar\/"/);
assert.ok(existsSync('dist/avatar/index.html'));
assert.equal(JSON.parse(read('dist/registry.json','utf8')).effects.length,96);
console.log('PASS 23 verified IDs, definitions, static thumbnails and palette. Separate 96-button registry.');
