'use strict';
// Exercise the real interface in same-origin frames. No mocked renderer, remote
// host, or app testing hooks. Keyboard and file input events are synthetic.
const buttonKey = 'auto.creative-studio.v2';
const avatarKey = 'auto.creative-studio.avatar.v1';
const buttonValue = JSON.stringify({stars:['magnetic'], presets:[]});
const avatarPath = '../../dist/avatar/index.html';
const viewport = document.querySelector('#viewport');
const output = document.querySelector('#result');
const results = { userAgent:navigator.userAgent, checks:0, groups:[], failures:[], blocked:[], layouts:[] };

let current, frame, doc, win;
const q = selector => doc.querySelector(selector);
const all = selector => Array.from(doc.querySelectorAll(selector));
const text = selector => q(selector).textContent.trim();
const rect = selector => q(selector).getBoundingClientRect();
const visible = node => node.getClientRects().length > 0 && win.getComputedStyle(node).visibility === 'visible';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function check(condition, label) {
  if (!condition) throw Error(label);
  results.checks++;
}
async function waitFor(condition, label, ms=6000) {
  const limit = performance.now() + ms;
  while (!condition()) {
    if (performance.now() > limit) throw Error('Timed out waiting for '+label);
    await pause(24);
  }
}
function click(selector) {
  const node = q(selector);
  if (!node || node.disabled || !visible(node)) throw Error('Unavailable control '+selector);
  node.click();
}
function set(selector, value, type='input') {
  const control = q(selector);
  if (!control || control.disabled) throw Error('Unavailable input '+selector);
  control.value = value;
  control.dispatchEvent(new win.Event(type, {bubbles:true}));
}
function press(selector, key, code=key) {
  q(selector).focus();
  q(selector).dispatchEvent(new win.KeyboardEvent('keydown', {key,code,bubbles:true,cancelable:true}));
}
function chooseFile(selector, contents) {
  const data = new win.DataTransfer();
  data.items.add(new win.File([contents], 'fixture.json', {type:'application/json'}));
  q(selector).files = data.files;
  q(selector).dispatchEvent(new win.Event('change', {bubbles:true}));
}
const snapshot = () => JSON.parse(localStorage.getItem(avatarKey));
const tiles = () => all('.tile[data-id]').filter(visible);
const pressed = selector => q(selector).getAttribute('aria-pressed') === 'true';
const hasRuntime = () => q('#host')?.childElementCount > 0;
const group = async (name, run) => {
  current = name;
  const before = results.checks;
  output.textContent += '\n'+name;
  try {
    await run();
    results.groups.push({name, checks:results.checks-before});
    output.textContent += ' · '+(results.checks-before)+' passed';
  } catch (e) {
    results.failures.push({name,error:e.message});
    output.textContent += ' · failed · '+e.message;
  } finally {
    viewport.replaceChildren();
  }
};
async function open(width=1440, height=900, url=avatarPath) {
  frame = document.createElement('iframe');
  frame.title = current;
  frame.width = width;
  frame.height = height;
  let loaded = false;
  frame.onload = () => { loaded = true; };
  frame.src = url;
  viewport.replaceChildren(frame);
  await waitFor(()=>loaded,'the local frame to load',15000);
  doc = frame.contentDocument;
  win = frame.contentWindow;
  if (!doc || !doc.querySelector('main')) throw Error('Missing studio at '+url);
  const name = frame.title;
  win.addEventListener('error', e=>results.failures.push({name,error:e.message}));
  win.addEventListener('unhandledrejection', e=>results.failures.push({name,error:String(e.reason)}));
  if (url === avatarPath) await waitFor(hasRuntime,'a mounted preview');
  await doc.fonts.ready;
  await pause(80);
}

async function layout(width, height) {
  await open(width,height);
  const page = doc.documentElement;
  const stage = rect('#stage'), host = rect('#host'), inspector = rect('#panel');
  const sample = {width, height, contentWidth:page.scrollWidth, stage:[stage.width, stage.height], host:[host.width,host.height]};
  results.layouts.push(sample);
  check(win.innerWidth === width && win.innerHeight === height, 'exact frame dimensions');
  check(page.scrollWidth <= width+1,'page overflow '+page.scrollWidth+' at '+width);
  check(stage.left>=-1 && stage.right<=width+1 && stage.width>200 && stage.height>160,'preview fit');
  check(host.left>=stage.left-1 && host.top>=stage.top-1 && host.right<=stage.right+1 &&
    host.bottom<=stage.bottom+1 && host.width>=120 && Math.abs(host.height-host.width)<=1,'square host fits stage');
  const swatches = all('.sceneBg span').map(node=>win.getComputedStyle(node).background);
  check(new Set(swatches).size===5,'five distinct background swatches');
  check(all('.sceneBg').every(node=>node.getBoundingClientRect().width>=44),'44 px background controls');
  set('#size',480);
  await pause(60);
  const largest = rect('#host');
  sample.maxSizeHost = [largest.width, largest.height];
  check(largest.left>=stage.left-1 && largest.top>=stage.top-1 && largest.right<=stage.right+1 &&
    largest.bottom<=stage.bottom+1 && largest.width>=host.width,'maximum preview size fits stage');
  set('#size',320);
  check(inspector.left>=-1 && inspector.right<=width+1 && inspector.width>180,'inspector fit');
  check(new Set(all('[id]').map(n=>n.id)).size === all('[id]').length,'unique IDs');
  for(const selector of ['#play','#restart','#presetOpen','#exportOpen','#star']) {
    const r = rect(selector);
    check(r.width>=43.9 && r.height>=43.9 && r.left>=-1 && r.right<=width+1,'44 px target '+selector+' ('+r.width+' by '+r.height+')');
  }
  if (width < 960) {
    click('#libraryOpen');
    await waitFor(()=>q('#libraryDialog').open,'library dialog');
    check(q('#libraryDialog').scrollWidth<=q('#libraryDialog').clientWidth+1,'library content width');
    check(tiles().length===23,'mobile library');
    click('[data-id="cat"].tile');
    check(!q('#libraryDialog').open && /cat/i.test(text('#title')),'select from mobile gallery');
  } else {
    check(tiles().length===23,'wide gallery');
    check(rect('#explorer').right<=stage.left+1,'no gallery overlap');
  }
  for (const kind of ['preset','export']) {
    click('#'+kind+'Open');
    const dialog = q('#'+kind+'Dialog');
    await waitFor(()=>dialog.open,'open '+kind);
    await pause(60);
    check(dialog.scrollWidth<=dialog.clientWidth+1 && dialog.getBoundingClientRect().right<=width+1, kind+' dialog fit');
    click('#'+kind+'Close');
  }
}

async function gallery() {
  await open();
  check(/controller/i.test(text('#title')),'initial avatar');
  check(new Set(tiles().map(t=>t.dataset.id)).size === 23,'23 unique IDs');
  check(!q('#explorer').querySelector('canvas'),'no animated gallery Canvas');
  const resources=win.performance.getEntriesByType('resource').map(e=>new URL(e.name));
  check(resources.every(url=>url.origin===location.origin || url.protocol==='data:'),'no third-party fetches');
  check(!resources.some(url=>/\/(glass|fluffy)\/|export-runtime\.js/.test(url.pathname)),'lazy GPU resources and export runtime');
  set('#search','no-such-character');
  check(tiles().length===0,'zero results');
  set('#search','BuNnY');
  check(tiles().length===1 && tiles()[0].dataset.id==='bunny','case insensitive search');
  set('#search','');
  const options = [...q('#category').options];
  set('#category',options[1].value,'change');
  check(tiles().length>0 && tiles().length<23,'category filter');
  set('#category',options[0].value,'change');
  check(tiles().length===23,'clear category');
  for (const id of tiles().map(t=>t.dataset.id)) {
    const tile = '.tile[data-id="'+id+'"]';
    const label = text(tile);
    click(tile);
    check(label && text('#title').includes(label) && hasRuntime(),'select '+id);
  }
  click('.tile[data-id="book"]');
  click('#star');
  check(snapshot().favorites.includes('book') && pressed('#star'),'favorite saved');
  await open();
  click('#favorites');
  check(tiles().length===1 && tiles()[0].dataset.id==='book','favorites after reload');
  click('.tile[data-id="book"]'); click('#star');
  check(!snapshot().favorites.length,'remove favorite');
}

async function appearance() {
  await open();
  const original = q('#color').value;
  set('#color','#00aacc');
  set('#eyeColor','#cfa867');
  set('#size',180);
  check(q('#host').style.color==='rgb(0, 170, 204)', 'edited body color applied to renderer');
  await waitFor(()=>Math.abs(rect('#host').width-180)<1,'preview size');
  check(q('#stage').dataset.background==='grid' && !q('#stage').hasAttribute('aria-pressed'),'default grid, no button attributes on preview');
  click('.palette button:nth-child(2)');
  check(q('#stage').dataset.background!=='grid','change background');
  click('[data-panel="motion"]');
  set('#pitch',12);
  set('#gazeY',.5);
  check(!q('#followPointer').checked,'manual gaze overrides pointer follow');
  set('#renderer','scene','change');
  await waitFor(()=>q('#host [data-view]') || /SVG/.test(text('#renderMode')),'scene renderer or documented fallback');
  set('#renderer','svg','change');
  await waitFor(()=>q('#host > svg'),'static vector renderer');
  check(q('#host > svg').getAttribute('role')==='img','SVG is an image');
  click('#exportOpen');
  const exported = JSON.parse(await pickFormat('config',s=>s.startsWith('{') && s.includes('"followPointer"') && !s.includes('"definition"')));
  check(exported.pitch===12 && exported.gazeY===.5 && exported.size===180 && exported.eyeColor==='#cfa867','configuration matches edits');
  click('#exportClose');
  click('#reset');
  check(q('#color').value===original && Number(q('#size').value)===320 && Number(q('#pitch').value)===0 &&
    q('#followPointer').checked && q('#stage').dataset.background==='grid','reset appearance and motion');
  click('#focusMode');
  check(pressed('#focusMode'),'expand preview');
  click('#focusMode');
  check(!pressed('#focusMode'),'restore preview');
  click('#timelineToggle');
  check(!visible(q('#seek')),'collapse timeline');
  click('#timelineToggle');
  check(visible(q('#seek')),'expand timeline');
}

async function transport() {
  await open();
  const states = ['idle','thinking','working','waiting','blocked','done'];
  for (const state of states) {
    const selector = '[data-state="'+state+'"]';
    click(selector);
    check(pressed(selector) && all('[data-state][aria-pressed="true"]').length===1, 'switch '+state);
  }
  for (const mood of ['happy','neutral']) {
    const selector = '[data-mood="'+mood+'"]';
    click(selector);
    check(pressed(selector),'switch '+mood);
  }
  click('#demo');
  check(pressed('#demo') && /demo/i.test(text('#demoNote')),'demo label');
  for(const [i,event] of ['idle','planning','running','queued','failed','succeeded'].entries()) {
    const selector='[data-state="'+states[i]+'"]';
    check(text(selector).toLowerCase()===event,'event label '+event);
    click(selector);
    check(pressed(selector) && q('#host').getAttribute('aria-label').includes(states[i]),'event state '+event);
    check(pressed('[data-mood="'+(event==='succeeded'?'happy':'neutral')+'"]'),'event mood '+event);
  }
  click('#demo');
  check(!pressed('#demo') && !visible(q('#demoNote')),'leave demo');
  click('[data-panel="motion"]');
  const initialYaw = Number(q('#yaw').value);
  press('#stage','ArrowRight');
  check(doc.activeElement===q('#stage') && Number(q('#yaw').value)>initialYaw,'keyboard focus and right rotation');
  press('#stage','ArrowLeft');
  check(Number(q('#yaw').value)===initialYaw,'keyboard left rotation');
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    check(q('#play').disabled,'system reduced motion honored');
    results.blocked.push('System reduced motion prevented testing playback.');
    return;
  }
  if (!visible(q('#seek'))) click('#timelineToggle');
  set('#seek',Number(q('#seek').max)*.25);
  const stopped = q('#seek').value;
  await pause(150);
  check(Number(stopped)>0 && q('#seek').value===stopped,'seek pauses and holds');
  press('#stage',' ','Space');
  await waitFor(()=>q('#seek').value!==stopped,'keyboard play',2000);
  press('#stage',' ','Space');
  const frozen = q('#seek').value;
  await pause(130);
  check(q('#seek').value===frozen,'keyboard pause');
  for (const speed of [.25,.5,.75,1,1.5,2]) {
    const option=[...q('#speed').options].find(o=>Number(o.value)===speed);
    set('#speed',option.value,'change');
    check(Number(q('#speed').value)===speed,'speed selection '+speed);
  }
  click('#restart');
  check(Number(q('#seek').value)<Number(stopped),'restart rewinds');
  await waitFor(()=>Number(q('#seek').value)>0,'replay',2000);
  click('#play');
  for (const selector of ['#reduce','#still']) {
    q(selector).click();
    check(q('#play').disabled && q('#seek').disabled,selector+' freezes motion');
    q(selector).click();
    check(!q('#play').disabled && !q('#seek').disabled,selector+' release');
  }
}

function openPresets() {
  if (!q('#presetDialog').open) click('#presetOpen');
}
async function presets() {
  await open();
  click('.tile[data-id="bunny"]');
  set('#depth',9);
  click('[data-state="waiting"]');
  openPresets();
  set('#presetName','QA saved');
  click('#savePreset');
  await waitFor(()=>snapshot()?.presets.some(p=>p.name==='QA saved'),'stored preset');
  const preset = snapshot().presets.find(p=>p.name==='QA saved');
  check(preset.definition.id==='bunny' && preset.config.state==='waiting' && preset.config.depth===9,'preset stores edited values');
  await open();
  openPresets();
  click('[data-rename]');
  set('#presetName','QA renamed');
  click('#savePreset');
  check(snapshot().presets[0].name==='QA renamed','rename');
  openPresets();
  click('[data-load]');
  check(/bunny/i.test(text('#title')) && Number(q('#depth').value)===9 && pressed('[data-state="waiting"]'),'load after new mount');
  openPresets();
  click('[data-delete]'); click('#confirmDelete');
  check(!snapshot().presets.length,'confirmed delete');
  openPresets();
  Object.assign(preset.config,{speed:1.25,depth:6.75,yaw:12.125});
  chooseFile('#presetFile',JSON.stringify(preset));
  await waitFor(()=>snapshot()?.presets.some(p=>p.name===preset.name),'preset file import');
  check(snapshot().presets.length===1,'one imported preset');
  check(q('#speed').value==='1.25' && Number(q('#depth').value)===6.75 && Number(q('#yaw').value)===12.125,'between-step preset values');
  click('[data-panel="motion"]');
  click('#reduce');
  openPresets();
  click('[data-load]');
  check(q('#reduce').checked && q('#play').disabled,'preset preserves reduced motion');
  click('#reset');
  check(q('#reduce').checked && q('#play').disabled && q('#speed').value==='1','reset preserves reduced motion and restores speed');
  click('#reduce');
  check(!q('#play').disabled,'explicitly resume after reset');
}

async function pickFormat(format, predicate) {
  const read = () => q('#sourceCode').value || text('#sourceCode');
  set('#format',format,'change');
  await waitFor(()=>predicate(read()),format+' output',3000);
  return read();
}
async function builder() {
  await open();
  click('[data-panel="build"]');
  const registry = await (await fetch('../../dist/avatar/registry.json')).json();
  const definition = registry.characters.find(row=>row.id==='cloud').definition;
  definition.id = 'qa-cloud';
  definition.name = 'QA Cloud';
  chooseFile('#geometryFile',JSON.stringify(definition));
  await waitFor(()=>text('#title').includes('QA Cloud'),'geometry file import');
  check(q('#editId').value===definition.id,'imported ID');
  set('#eyeX',51);
  set('#editName','QA Modified');
  click('#applyGeometry');
  check(text('#title').includes('QA Modified'),'builder accepts valid edit');
  set('#bodyPath','M1 1 Z');
  set('#editName','Invalid shape');
  click('#applyGeometry');
  check(text('#title').includes('QA Modified') && hasRuntime(),'invalid geometry preserves preview');
  const invalid = {...definition, name:'Unexpected', handler:'not-valid'};
  chooseFile('#geometryFile', JSON.stringify(invalid));
  await waitFor(()=>/requires only/i.test(text('#buildError')),'unknown field error');
  check(text('#title').includes('QA Modified'),'unsupported field rejected');
  chooseFile('#geometryFile', ' '.repeat(17000)+JSON.stringify(definition));
  await waitFor(()=>/16 KiB/i.test(text('#buildError')),'file size limit message');
  check(text('#title').includes('QA Modified'),'oversized input rejected');
  click('#exportOpen');
  const exported = JSON.parse(await pickFormat('definition',s=>s.startsWith('{') && s.includes('"body"') && !s.includes('"config"')));
  check(exported.id===definition.id && exported.eyes.x===51 && exported.name==='QA Modified','last valid geometry exports');
}

async function exportsTest() {
  await open();
  click('#exportOpen');
  check(q('#exportDialog').open && q('#exportDialog').contains(doc.activeElement),'export focus moved into dialog');
  const tests = {
    definition:s=>s.startsWith('{') && s.includes('"eyes"') && !s.includes('"config"'),
    config:s=>s.startsWith('{') && s.includes('"followPointer"') && !s.includes('"definition"'),
    preset:s=>s.startsWith('{') && s.includes('"definition"') && s.includes('"config"'),
    svg:s=>s.includes('<svg') && s.includes('MIT License') && !s.includes('<script'),
    html:s=>s.startsWith('<!doctype html>') && s.includes('AvatarRuntime.mountAvatar') && s.includes('MIT License'),
    react:s=>s.includes('export default function StudioAvatar'),
    js:s=>s.includes('export function mount(host)'),
    agent:s=>s.includes('export function connectStatus'),
    prompt:s=>s.includes('generate-avatar') && s.includes('Avatar description:')
  };
  for(const [format,predicate] of Object.entries(tests)) {
    const source=await pickFormat(format,predicate);
    check(q('#format').value===format && predicate(source),'export '+format);
    if (format==='agent') {
      const kit=await (await fetch(q('#kit').href)).arrayBuffer();
      check(visible(q('#kit')) && new DataView(kit).getUint32(0)===0x504b0304,'engine kit ZIP available');
    }
  }
  // Observe the app's download intent on generated fixture data only. Prevent
  // writing any actual downloads, and never read the operating-system clipboard.
  const data = await pickFormat('definition',tests.definition);
  let file, payload;
  function observeDownload(e) {
    const anchor = e.target.closest('a[download]');
    if (!anchor) return;
    e.preventDefault();
    file=anchor.download;
    payload=fetch(anchor.href).then(r=>r.text());
  }
  doc.addEventListener('click',observeDownload,true);
  click('#download');
  doc.removeEventListener('click',observeDownload,true);
  check(file==='controller.json' && await payload===data,'download request matches code');
  check(!q('#copy').disabled && !q('#download').disabled,'copy and download enabled');
  click('#exportClose');
  check(!q('#exportDialog').open,'close exports');
}

async function corruptData() {
  const corrupt = 'unreadable fixture';
  localStorage.setItem(avatarKey,corrupt);
  await open();
  check(/unreadable/i.test(text('#persistNote')),'warning for unreadable records');
  click('#star');
  check(pressed('#star') && localStorage.getItem(avatarKey)===corrupt,'retain unreadable original');
}

async function navigation() {
  await open(1440,900,'../../dist/index.html');
  check(all('.option').length===96,'96 original effects');
  check(pressed('#star'),'existing Button Lab favorite read');
  const resources=win.performance.getEntriesByType('resource');
  check(resources.length>0 && resources.every(e=>!e.name.includes('/avatar/')),'no Avatar Lab assets in Button Lab');
  const link = all('a').find(el=>el.href.includes('/avatar/'));
  check(!!link,'Button Lab link to Avatar Lab');
  link.click();
  await waitFor(()=>frame.contentDocument?.querySelector('#host')?.childElementCount,'navigate to Avatar Lab');
  doc=frame.contentDocument;
  const back = all('a').find(el=>/\/dist\/(index\.html)?$/.test(el.href));
  check(!!back,'Avatar Lab link to Button Lab');
  back.click();
  await waitFor(()=>frame.contentDocument?.querySelectorAll('.option').length===96,'navigate to Button Lab');
  check(localStorage.getItem(buttonKey)===buttonValue,'Button Lab data unchanged');
}

async function run() {
  if (!['127.0.0.1','localhost','[::1]'].includes(location.hostname) || localStorage.length) {
    throw Error('Open tests/avatar/ui.html in a fresh profile on an empty loopback origin.');
  }
  localStorage.setItem(buttonKey,buttonValue);
  try {
    for(const [w,h] of [[1440,900],[1024,768],[768,1024],[390,844],[375,812],[320,700]]) {
      await group('Layout '+w+'×'+h,()=>layout(w,h));
    }
    await group('Gallery and favorites',gallery);
    await group('Appearance, camera, gaze and reset',appearance);
    await group('States, moods, keyboard events and timeline',transport);
    await group('Presets',presets);
    await group('Geometry validation',builder);
    await group('Code formats',exportsTest);
    await group('Corrupt local records',corruptData);
    await group('Navigation and isolation',navigation);
  } finally {
    viewport.replaceChildren();
    localStorage.removeItem(buttonKey);
    localStorage.removeItem(avatarKey);
  }
}
run().catch(e=>results.blocked.push(e.message)).finally(()=>{
  const status = results.failures.length ? 'FAIL' : results.blocked.length ? 'ERROR' : 'PASS';
  window.qaResult = {...results,status};
  output.textContent+='\n'+[status,results.checks+' passed checks',results.failures.length+' failures',...results.blocked].join(' · ');
});
