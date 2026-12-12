// Node 22+ smoke/regression for the actual SVG fallback renderer and its clock.
// Browser-only paint paths require separate browser checks.
import assert from 'node:assert/strict';
import {examples, renderAvatarSvg} from '../../dist/avatar/engine/index.js';
import {createPlayer} from '../../dist/avatar/player.js';

const listeners = new Map();
class Target extends EventTarget {
  style = {setProperty(){}};
  clientWidth = 270;
  setAttribute(){}
  replaceChildren(){this.innerHTML='';}
  getBoundingClientRect(){return {left:0,top:0,width:270,height:270};}
}
const host = new Target();
globalThis.document = new Target();
globalThis.window = new Target();
let raf = 0;
globalThis.requestAnimationFrame = cb => {listeners.set(++raf,cb);return raf;};
globalThis.cancelAnimationFrame = id => listeners.delete(id);
function tick(t) {
  assert.equal(listeners.size,1,'single RAF');
  const [id,cb]=[...listeners][0];
  listeners.delete(id);
  cb(t);
}

let time, renderer;
const player = createPlayer(host, {onTime:t=>time=t, onRenderer:r=>renderer=r});
const avatar = examples[0];
const config = {
  state:'idle',mood:'neutral',depth:6,material:'glass',color:'#90AAFF',eyeColor:'#270d36',
  gazeX:0,gazeY:0,followPointer:true,still:false,reducedMotion:false,yaw:0,pitch:0,size:270,speed:1
};
player.update(avatar,config);
assert.match(host.innerHTML,/^<svg/);
assert.equal(renderer.mode,'SVG');
assert.equal(renderer.material,'flat');
assert.ok(renderer.reason);
assert.equal(listeners.size,0);
player.seek(1.2);
const paused = host.innerHTML;
player.seek(4);
assert.notEqual(host.innerHTML,paused);
player.seek(1.2);
assert.equal(host.innerHTML,paused);
player.play();
player.play();
tick(1000);
tick(1050);
assert.ok(Math.abs(time-1.25)<1e-6,time);
player.update(avatar,{...config,speed:2});
tick(1100);
assert.ok(Math.abs(time-1.35)<1e-6,time);
// Switching states must begin on the current pose, not a jumped clock.
const rootPose = () => host.innerHTML.split('</defs>')[1].split('fill=')[0];
const from = rootPose();
player.update(avatar,{...config,state:'waiting'});
assert.equal(rootPose(),from,'first frame of the transition');
tick(1150);
assert.notEqual(rootPose(),from);
player.update(avatar,config);
player.pause();
assert.equal(listeners.size,0);
player.restart();
assert.equal(time,0);
tick(1300);
tick(1350);
assert.ok(time>0);
// When the playhead wraps, a native celebration stays continuous.
player.update(avatar,{...config,state:'done'});
player.seek(7.95);
player.play();
tick(1500);
tick(1600);
assert.ok(Math.abs(time-.05)<1e-6);
const continuous = renderAvatarSvg(avatar, {
  color:config.color, eyeColor:config.eyeColor, depth:config.depth,
  state:'done', mood:config.mood, time:8.05, stateAge:8.05
});
assert.ok(host.innerHTML===continuous,'native turn continues across a ruler wrap');
player.seek(8);
assert.equal(time,8);
assert.equal(listeners.size,0);
for(const flag of ['reducedMotion','still']){
  player.play();
  player.update(avatar,{...config,[flag]:true});
  player.play();
  player.restart();
  assert.equal(listeners.size,0);
  const before = host.innerHTML;
  player.seek(2);
  assert.equal(host.innerHTML,before);
  player.update(avatar,config);
}
player.play();
document.hidden=true;
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(listeners.size,0);
document.hidden=false;
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(listeners.size,1);
player.destroy();
player.destroy();
player.play();
player.update(avatar,config);
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(listeners.size,0);
assert.equal(host.innerHTML,'');
console.log('PASS | real SVG fallback, paused initialization, deterministic seek, speed, one RAF, replay, continuous state transitions and clock wrap, both motion overrides, visibility, idempotent cleanup');
