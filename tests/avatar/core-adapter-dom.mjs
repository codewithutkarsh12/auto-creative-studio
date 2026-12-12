// Optional Node host test. Uses an existing jsdom installation, including NODE_PATH.
// No browser pixels or GPU are involved.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {connectAvatar} from '../../dist/avatar/adapter.js';
import {examples,validateAvatar} from '../../dist/avatar/engine/index.js';
const require = createRequire(import.meta.url);
const {JSDOM} = require('jsdom');
const dom = new JSDOM('<div id="avatar"></div><span id="status" role="status"></span>', {pretendToBeVisual:true});
const doc = dom.window.document;
const host = doc.querySelector('#avatar');
const label = doc.querySelector('#status');
const media = Object.assign(new dom.window.EventTarget(), {matches:true});
const queued = new Map();
let id = 0;
let now = performance.now();
const tick = () => {
  const callbacks = [...queued.values()];
  queued.clear();
  now += 20;
  callbacks.forEach(cb=>cb(now));
};
Object.assign(globalThis, {
  window:dom.window, document:doc, getComputedStyle:dom.window.getComputedStyle.bind(dom.window),
  matchMedia:()=>media,
  requestAnimationFrame(cb){queued.set(++id,cb);return id;},
  cancelAnimationFrame(n){queued.delete(n);}
});
try {
  const {mountAvatar} = await import('../../dist/avatar/engine/dom/index.js');
  for (let i=0;i<3;i++) {
    const channel=connectAvatar(host,label,examples[i],{mountAvatar,validateAvatar});
    assert.equal(queued.size,1);
    tick();
    assert.ok(host.querySelector('[data-avatar-scene]'));
    assert.equal(host.getAttribute('aria-hidden'),'true');
    assert.equal(label.textContent,'Idle');
    assert.equal(queued.size,0);
    for (const [name,text,marks] of [['planning','Planning',3],['running','Working'],['queued','Waiting'],['failed','Blocked',2],['succeeded','Completed'],['idle','Idle']]) {
      channel.setStatus(name);
      assert.equal(queued.size,1);
      tick();
      assert.equal(label.textContent,text);
      assert.equal(queued.size,0,'quiet avatar parks after painting');
      if (marks) {
        assert.equal(host.querySelectorAll('[data-fx="front"] path').length,marks);
        assert.equal(host.querySelector('[data-view]').style.display,'none');
      } else assert.equal(host.querySelector('[data-view]').style.display,'block');
      channel.setStatus(name);
      assert.equal(queued.size,0,'repeated status causes no extra frame');
    }
    media.matches=false;
    media.dispatchEvent(new dom.window.Event('change'));
    tick();
    assert.equal(queued.size,1,'live motion resumes when preferences change');
    tick();
    assert.equal(queued.size,1);
    channel.destroy();
    channel.destroy();
    assert.equal(host.innerHTML,'');
    assert.equal(queued.size,0,'the final subscriber releases its pending animation frame');
    media.matches=true;
    media.dispatchEvent(new dom.window.Event('change'));
    assert.equal(queued.size,0);
  }
  console.log(JSON.stringify({
    result:'PASS',node:process.version,jsdom:require('jsdom/package.json').version,
    cycles:3,eventsPerCycle:6,engine:'mountAvatar with CSS scene markup',
    checks:['status text','thinking and blocked shapes','duplicate events','system motion change','single queued frame','destroy clears mount and pending frame'],
    limits:'Simulated DOM, motion preference and frame clock. No pixel, layout or GPU measurements.'
  },null,2));
} finally {
  dom.window.close();
}
