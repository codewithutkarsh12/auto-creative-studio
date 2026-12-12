// Node 24. Optional argument points to the extracted, verified AUTO v1.1 bundle.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import * as core from '../../dist/avatar/engine/index.js';
import {connectAvatar} from '../../dist/avatar/adapter.js';

const base = fileURLToPath(new URL('../../dist/avatar/', import.meta.url));
const gallery = resolve(base, 'gallery');
const states = ['idle','thinking','working','waiting','blocked','done'];
const moods = ['neutral','happy'];
const times = [0,0.9,2.4];
assert.deepEqual(core.STATES,states);
assert.deepEqual(core.MOODS,moods);
assert.equal(core.examples.length,7);
const defs = [...core.examples, ...readdirSync(gallery).sort()
  .filter(f=>f.endsWith('.json') && f!=='colors.json')
  .map(f=>JSON.parse(readFileSync(resolve(gallery,f),'utf8')))];
assert.equal(defs.length,23);
assert.equal(new Set(defs.map(d=>d.id)).size,23);
const colors = JSON.parse(readFileSync(resolve(gallery,'colors.json'),'utf8'));
assert.deepEqual(Object.keys(colors).sort(),defs.map(d=>d.id).sort());

let reference;
const changedModules = [];
const modules = root => readdirSync(root,{recursive:true}).filter(n=>n.endsWith('.js')).map(n=>n.replaceAll('\\','/')).sort();
const engine = resolve(base,'engine');
if (process.argv[2]) {
  const original = resolve(process.argv[2]);
  const upstream = resolve(original,'engine/dist');
  const bytes = path => readFileSync(path);
  // Do not execute a second bundle until its manifest and every JS file match.
  const manifest=bytes(resolve(original,'SHA256SUMS'));
  const digestOf=content=>createHash('sha256').update(content).digest('hex');
  assert.equal(digestOf(manifest),'73f3e6757ae1f6c8ca02007101a2061b6717dd05f6a297e4871532c55d8977ed');
  const hashes=new Map(manifest.toString().trim().split('\n').map(line=>[line.slice(66),line.slice(0,64)]));
  for(const relative of ['engine/package.json',...modules(upstream).map(file=>'engine/dist/'+file)]) {
    assert.equal(digestOf(bytes(resolve(original,relative))),hashes.get(relative.replaceAll('\\','/')),relative);
  }
  const code = path => bytes(path).toString().replace(/\n?\/\/# sourceMappingURL=[^\n]+\n?$/,'').trim();
  for (const file of readdirSync(gallery).filter(n=>n.endsWith('.json'))) {
    assert.deepEqual(bytes(resolve(gallery,file)),bytes(resolve(original,'gallery',file)),file);
  }
  assert.deepEqual(bytes(resolve(base,'adapter.js')),bytes(resolve(original,'adapter.mjs')));
  assert.deepEqual(bytes(resolve(engine,'LICENSE')),bytes(resolve(original,'engine/LICENSE')));
  assert.deepEqual(modules(engine),modules(upstream));
  for (const path of modules(engine)) {
    if (code(resolve(engine,path))!==code(resolve(upstream,path))) changedModules.push(path);
  }
  assert.deepEqual(changedModules,['dom/fluffy/renderer.js','dom/glass/renderer.js','dom/mount.js']);
  reference = await import(pathToFileURL(resolve(upstream,'index.js')));
  assert.deepEqual(reference.examples,core.examples);
}

const digest = createHash('sha256');
let count = 0;
const perAvatar = {};
const invalid = /NaN|Infinity|undefined|<script\b|javascript:|\son\w+=/i;
for (const def of defs) {
  const validation = core.validateAvatar(def);
  assert.equal(validation.ok,true,def.id);
  assert.deepEqual(core.validateAvatar(validation.value),validation,def.id);
  const scene = core.renderAvatarScene(def);
  assert.match(scene, /data-avatar-scene=/);
  assert.doesNotMatch(scene,invalid);
  if (reference) assert.equal(scene, reference.renderAvatarScene(def));
  perAvatar[def.id] = 0;
  for (const state of states) for (const mood of moods) for (const reducedMotion of [false,true]) for (const time of times) {
    const opts = {state,mood,reducedMotion,time,stateAge:time};
    const svg = core.renderAvatarSvg(def,opts);
    const frame = core.avatarFrame(def,opts);
    const css = core.sceneFrame(def,opts);
    assert.match(svg,/^<svg [^>]*viewBox="0 0 100 100".*<\/svg>$/);
    assert.doesNotMatch(svg,invalid);
    assert.equal(svg,core.renderAvatarSvg(def,opts));
    assert.ok(frame.shapes.length);
    assert.equal(css.eyes.length,2);
    assert.match(css.view,/rotateX\(.*rotateY\(/);
    assert.ok(css.slices.length);
    // Reject non-finite numbers before JSON serialization could turn them into null.
    const data = JSON.stringify([frame,css],(_,v)=>{
      if (typeof v==='number') assert.ok(Number.isFinite(v));
      return v;
    });
    assert.doesNotMatch(data,invalid);
    if (reference) {
      assert.equal(svg, reference.renderAvatarSvg(def,opts));
      assert.equal(data, JSON.stringify([reference.avatarFrame(def,opts),reference.sceneFrame(def,opts)]));
    }
    digest.update(def.id+' '+JSON.stringify(opts)+'\n').update(svg).update('\n').update(data).update('\n');
    count++;
    perAvatar[def.id]++;
  }
}
assert.equal(count,1656);

// Gaze goals normalize radially, ease in, ease out, and snap under reduced motion.
const box={left:0,top:0,width:200,height:200};
assert.deepEqual(core.pointerGaze({x:100,y:100},box),{x:0,y:0});
assert.deepEqual(core.pointerGaze({x:100,y:60},box,{x:.5,y:.3}),{x:0,y:0});
const right=core.pointerGaze({x:300,y:100},box);
assert.ok(right.x>0 && right.x<1 && right.y===0);
const diag=core.pointerGaze({x:99000,y:99000},box);
assert.ok(Math.hypot(diag.x,diag.y)<=1+Number.EPSILON && diag.x===diag.y);
const first=core.followStep(core.REST,right,.05,false);
assert.ok(first.moving && first.state.x>0 && first.state.x<right.x && core.followGaze(first.state).weight>0);
const half=core.followStep(core.REST,right,.025,false);
const split=core.followStep(half.state,right,.025,false);
assert.ok(Math.abs(split.state.x-first.state.x)<1e-12);
const snap=core.followStep(core.REST,right,.01,true);
assert.deepEqual(snap,{moving:false,state:{...right,attention:1}});
assert.deepEqual(core.followStep(snap.state,null,.01,true).state,core.REST);
let release=first;
for (let i=0;i<100;i++) release=core.followStep(release.state,null,.05,false);
assert.equal(core.followGaze(release.state),undefined);
const animator=core.createAnimator();
const step=(now,state,reducedMotion=false)=>animator.step({now,state,target:null,reducedMotion});
step(0,'idle');
assert.equal(step(100,'working').motionBlend.t,0);
const transition=step(200,'working').motionBlend;
assert.ok(transition.t>0 && transition.t<1);
assert.equal(step(210,'waiting',true).motionBlend,undefined);
animator.reset();
assert.equal(step(300,'idle').stateAge,0);

// This checks protocol, label updates and lifecycle with a controlled mount spy.
const status={}, changes=[];
let closed=0;
const api={validateAvatar:core.validateAvatar,mountAvatar(_,config){
  changes.push([config.state,config.mood]);
  return {update(v){changes.push([v.state,v.mood]);}, destroy(){closed++;}};
}};
assert.throws(()=>connectAvatar({},status,{},api),/Invalid/);
const session=connectAvatar({},status,defs[0],api);
for (const [i,event] of ['idle','planning','running','queued','failed','succeeded'].entries()) {
  session.setStatus(event);
  session.setStatus(event);
  assert.equal(changes.length,i+1);
  assert.deepEqual(changes.at(-1),[states[i],i===5?'happy':'neutral']);
  assert.equal(status.textContent,['Idle','Planning','Working','Waiting','Blocked','Completed'][i]);
}
for (const invalidEvent of ['__proto__','constructor','unknown','done',null,42]) {
  assert.throws(()=>session.setStatus(invalidEvent),/Unknown/);
}
assert.equal(changes.length,6);
session.destroy();
session.destroy();
assert.equal(closed,1);
assert.throws(()=>session.setStatus('idle'),/destroyed/);
console.log(JSON.stringify({result:'PASS',node:process.version,definitions:defs.length,states,moods,times,reducedMotion:[false,true],samples:count,perAvatar,compiledModules:modules(engine).length,referenceCompared:Boolean(reference),changedModules:reference?changedModules:null,renderDigestSha256:digest.digest('hex'),checks:['definition validation and normalization','deterministic SVG','finite frames','CSS scene frames and scene markup','pointer geometry and easing','state blending and reset','six events with mount spy, duplicate handling, invalid events and teardown']},null,2));
