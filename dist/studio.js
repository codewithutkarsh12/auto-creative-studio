// Local-only preferences. Treat even local storage as untrusted input.
const storageKey='auto.creative-studio.v2';
const favoriteIds=new Set();
let presets=[], onlyFavorites=false;
const validId=id=>catalog.some(row=>row[0]===id);
const within=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
function readSettings(s){
  if(!s|| !within(s.duration,100,2400)||!within(s.delay,0,1500)||
    !within(s.intensity,0,100)||!within(s.blend,0,100)||
    ![s.ink,s.fill].every(x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x))||
    typeof s.easing!=='string'||!(Object.hasOwn(curves,s.easing)||s.easing==='Custom')||
    typeof s.layer!=='string'||!(s.layer===''||Object.hasOwn(layers,s.layer))||
    !Array.isArray(s.curve)||s.curve.length!==4||
    !s.curve.every((v,i)=>i%2?within(v,-.6,1.6):within(v,0,1))) return null;
  const {duration,delay,intensity,easing,layer,blend,fill,ink,curve}=s;
  return {duration,delay,intensity,easing,layer,blend,fill,ink,curve:[...curve]};
}
function storageWarning(){
  $('#storageInfo').textContent='Storage unavailable. Changes will last only in this tab.';
  $('#storageInfo').classList.add('warning');
  announce($('#storageInfo').textContent);
}
try {
 const stored=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const id of stored.stars||[]) if(validId(id))favoriteIds.add(id);
 for(const p of stored.presets||[]){
   const settings=readSettings(p?.settings);
   if(settings&&validId(p.id)&&typeof p.name==='string'&&p.name.trim())
     presets.push({id:p.id,name:p.name.slice(0,52),settings});
 }
}catch{storageWarning()}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify({stars:[...favoriteIds],presets}));return true}
 catch{storageWarning();return false}
}
$('.nav-header').insertAdjacentHTML('afterend',`
 <div class="filters">
   <div class="search-field">${icon('search',17)}<input id="search" type="search" autocomplete="off" placeholder="Search effects" aria-label="Search effects"></div>
   <div class="filter-row"><div class="select-wrapper"><select id="filter" aria-label="Filter category"><option value="">All categories</option></select>${icon('down',16)}</div>
   <button id="favorites" title="Favorites only" aria-label="Favorites only" aria-pressed="false">${icon('star',18)}</button></div>
 </div>
 <div id="empty" hidden><p>No matching animations</p><button id="clearFilters">Clear filters</button></div>`);
$('#filter').add(new Option('New additions ('+(total-originalCount)+')',':new'));
$('#filter').add(new Option('Original '+originalCount,':prior'));
for(const g of groups)$('#filter').add(new Option(g,g));
function filterList(){
 const q=$('#search').value.trim().toLowerCase();
 let count=0;
 options.forEach((b,i)=>{
   const id=catalog[i][0];
   b.hidden=!matchesEffect(i,q,$('#filter').value)||(onlyFavorites&&!favoriteIds.has(id));
   if(!b.hidden)count++;
   b.classList.toggle('favorite',favoriteIds.has(id));
 });
 $$('.group').forEach(g=>g.hidden=!g.querySelector('.option:not([hidden])'));
 $('.nav-header .count').textContent=count;
 $('#browse .count').textContent=count;
 (modal.contains(library) ? modal : library).scrollTop=0;
 $('#empty').hidden=count!==0;
 $('#favorites').setAttribute('aria-pressed',onlyFavorites);
 $('#previous').disabled=$('#next').disabled=count===0;
}
function clearFilters(){
 $('#search').value=''; $('#filter').value='';onlyFavorites=false;filterList();
}
$('#clearFilters').onclick=clearFilters;
$('#filter').onchange=filterList;
$('#search').oninput=filterList;
$('#search').onkeydown=e=>{
 if(e.key==='Enter'||e.key==='ArrowDown'){
   const first=options.find(b=>!b.hidden);
   if(first){e.preventDefault(); if(e.key==='Enter')first.click();else first.focus()}
 }
};
$('#favorites').onclick=()=>{onlyFavorites=!onlyFavorites;filterList()};
$('#star').onclick=()=>{
 const id=catalog[current][0];
 if(favoriteIds.has(id))favoriteIds.delete(id);else favoriteIds.add(id);
 const scroll=library.scrollTop;syncChoice();filterList();library.scrollTop=scroll;
 if(persist())announce(favoriteIds.has(id)?'Added to favorites':'Removed from favorites');
};
function syncChoice(){
 $('#star').setAttribute('aria-pressed',String(favoriteIds.has(catalog[current][0])));
 $('#star').title=favoriteIds.has(catalog[current][0])?'Remove favorite':'Add to favorites';
}
function advance(direction){
 const visible=options.map((b,i)=>!b.hidden?i:-1).filter(i=>i>=0);
 if(!visible.length)return;
 const pos=visible.indexOf(current);
 choose(visible[pos<0?(direction>0?0:visible.length-1):(pos+direction+visible.length)%visible.length]);
 if(!$('#rail').offsetWidth)return;
 const r=options[current].getBoundingClientRect();
 if(r.top<$('.filters').getBoundingClientRect().bottom || r.bottom>innerHeight)
   options[current].scrollIntoView({block:'center'});
}
function renderPresets(){
 const list=$('#savedList');
 list.replaceChildren();
 if(!presets.length)list.textContent='Your saved presets will appear here.';
 for(const [i,p] of presets.entries()){
   const index=catalog.findIndex(r=>r[0]===p.id);
   const row=document.createElement('div');
   row.className='preset-row';
   const load=document.createElement('button'), del=document.createElement('button');
   const swatch=document.createElement('i'),label=document.createElement('span'),detail=document.createElement('small');
   swatch.style.background=p.settings.fill;
   label.textContent=p.name;
   detail.textContent=catalog[index][1]+' · '+p.settings.duration+' ms'+(p.settings.layer?' + '+layers[p.settings.layer][0]:'');
   label.append(detail);
   load.append(swatch,label);
   load.onclick=()=>{
     configs[index]=readSettings(p.settings);clearFilters();
     $('#presets').close();choose(index);playingButton.focus();playingButton.click();
   };
   del.className='icon-button';del.innerHTML=icon('trash',18);
   del.setAttribute('aria-label','Delete '+p.name);
   del.onclick=()=>{
     presets.splice(i,1);persist();renderPresets();
     $('#notice').textContent='Preset removed. ';
     const undo=document.createElement('button');undo.textContent='Undo';
     undo.onclick=()=>{presets.splice(i,0,p);persist();renderPresets();$('#notice').textContent='Restored.'};
     $('#notice').append(undo);undo.focus();
   };
   row.append(load,del);list.append(row);
 }
}
$('#saved').onclick=()=>{
 $('#presetName').value='';$('#presetName').placeholder=catalog[current][1]+' preset';
 $('#notice').textContent='';renderPresets();$('#presets').showModal();
};
$('#savePreset').onsubmit=e=>{
 e.preventDefault();
 const name=$('#presetName').value.trim();
 if(!name){$('#notice').textContent='Enter a name for your preset.';return}
 if(presets.some(p=>p.name.toLowerCase()===name.toLowerCase())){
   $('#notice').textContent='That name is taken. Choose a different name.';return;
 }
 presets.unshift({id:catalog[current][0],name,settings:readSettings(state())});
 $('#notice').textContent=persist()?'Preset saved.':'Saved for this tab only.';
 $('#presetName').value='';renderPresets();
};
$$('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('.studio-dialog').forEach(d=>d.addEventListener('click',e=>{
 if(!e.detail || e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close();
}));
$$('#controlTabs [data-panel]').forEach(b=>b.onclick=()=>{
 $$('#controlTabs [data-panel]').forEach(t=>{
  t.setAttribute('aria-pressed',String(b===t));
  $('#'+t.dataset.panel).hidden=b!==t;
 });
 if(b.dataset.panel==='report')inspectButton();
});
function sliderValue(range,value){
 range.value=value;
 const fraction=(value-Number(range.min))/(Number(range.max)-Number(range.min));
 range.style.setProperty('--pos',fraction*100+'%');
}
function syncTools(){
 const s=state();
 const layer=$('#layer');
 if(layer.dataset.current!==String(current)){
   layer.replaceChildren(new Option('None',''));
   for(const [key,[name]] of Object.entries(layers)) if(key!==catalog[current][0])layer.add(new Option(name,key));
   layer.dataset.current=String(current);
 }
 layer.value=s.layer;
 $('#baseName').textContent=catalog[current][1];
 $('#blend').disabled=!s.layer;
 for(const id of ['blend','delay','length']){
   const value=s[id==='length'?'duration':id];
   sliderValue($('#'+id),value);
   $('#'+id+'Out').textContent=value+(id==='blend'?'%':' ms');
 }
 $('#trackName').textContent=catalog[current][1]+(s.layer?' + '+layers[s.layer][0]:'');
 $('#trackSpan').textContent=s.delay+'–'+(s.delay+s.duration)+' ms';
 $('#clip').style.left=100*s.delay/(s.delay+s.duration)+'%';
}
for(const id of ['blend','delay','length']){
 const r=$('#'+id);
 r.oninput=()=>{state()[id==='length'?'duration':id]=Number(r.value);syncSettings();update(false)};
 r.onchange=()=>update(true);
}
$('#layer').onchange=e=>{state().layer=e.target.value;syncTools();update(true)};

// The active clock and every visual track share the same playhead.
let playback, drawFrame=0;
const seek=$('#seek'),play=$('#play');
function playLabel(running){
 const text=running?'Pause':'Play';
 if(play.title===text)return;
 play.title=text;play.setAttribute('aria-label',text);
 play.innerHTML=icon(running?'pause':'play',17);
}
function displayTime(ms){
 const n=Math.min(+seek.max,Math.max(0,Math.round(ms)));
 sliderValue(seek,n);
 seek.setAttribute('aria-valuetext',n+' milliseconds of '+seek.max);
 $('#now').textContent=n;
 $('#cursor').style.left=100*n/seek.max+'%';
}
function clearClock(){
 cancelAnimationFrame(drawFrame);
 playback=null;
 seek.max=state().duration+state().delay;
 $('#end').textContent=seek.max;
 seek.disabled=reduce||media.matches||!state().intensity;
 playLabel(false);displayTime(0);
}
function drawClock(){
 if(!playback)return;
 const clock=playback.clock;
 displayTime(clock.currentTime||0);
 if(clock.playState==='running')drawFrame=requestAnimationFrame(drawClock);
 else playLabel(false);
}
function setSpeed(){
 playback?.tracks.forEach(a=>{a.playbackRate=Number($('#rate').value)});
}
function startClock(r){
 clearClock();
 if(!r){displayTime(+seek.max);return}
 playback=r;setSpeed();playLabel(true);
 drawFrame=requestAnimationFrame(drawClock);
}
function pauseTracks(){
 cancelAnimationFrame(drawFrame);
 playback.tracks.forEach(a=>a.pause());
 playback.refresh?.();
 playLabel(false);
}
play.onclick=()=>{
 if(!playback||playback.clock.playState==='finished'||playback.clock.playState==='idle'||+seek.value>=+seek.max){
   update(true);return;
 }
 if(playback.clock.playState==='paused'){
   // A staggered child may have already reached its final frame.
   // Calling play on it would rewind the child independently.
   playback.tracks.forEach(a=>{
     if(a.currentTime<a.effect.getComputedTiming().endTime)a.play();
   });
   playback.refresh?.();
   playLabel(true);drawFrame=requestAnimationFrame(drawClock);
 }else pauseTracks();
};
$('#rate').onchange=setSpeed;
seek.oninput=()=>{
 const value=Number(seek.value);
 if(!playback||['idle','finished'].includes(playback.clock.playState))update(true);
 if(!playback)return;
 pauseTracks();
 if(value>=playback.total)playback.tracks.forEach(a=>a.finish());
 else playback.tracks.forEach(a=>{a.currentTime=value});
 playback.refresh?.();
 displayTime(value);
};
const sizeModes={fit:0,desktop:1024,phone:375};
function resizeFrame(){
 const view=$('#viewport');
 const w=sizeModes[stage.dataset.size||'fit'];
 if(!w){view.removeAttribute('style');delete view.dataset.caption;return}
 const available=stage.clientWidth-34;
 const scale=Math.min(1,available/w);
 view.style.width=w+'px';
 view.style.height=Math.max(100,stage.clientHeight-154)/scale+'px';
 view.style.setProperty('--scale',scale);
 view.dataset.caption=w+' px · '+Math.round(scale*100)+'%';
}
new ResizeObserver(resizeFrame).observe(stage);
$$('#device button').forEach(b=>b.onclick=()=>{
 stage.dataset.size=b.dataset.width;
 $$('#device button').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 resizeFrame();
 announce(b.getAttribute('aria-label'));
});

// Bézier handles are mirrored by numeric fields for keyboard and touch input.
$('#easing').add(new Option('Custom','Custom'));
const pointFields=['X1','Y1','X2','Y2'].map((text,i)=>{
 const label=document.createElement('label');
 const input=document.createElement('input');
 label.textContent=text;
 input.type='number';input.step='.01';input.required=true;
 input.min=i%2?'-.6':'0';input.max=i%2?'1.6':'1';
 label.append(input);$('.points').append(label);
 input.oninput=()=>{if(pointFields.every(f=>f.validity.valid))paintCurve()};
 return input;
});
function coordinates(){return pointFields.map(f=>Number(f.value))}
function miniCurve([x,y,u,v]){return 'M2 16C'+[2+x*18,16-y*14,2+u*18,16-v*14,20,2].join(' ')}
function paintCurve(){
 const values=coordinates();
 const [[x,y],[a,b]]=[0,2].map(i=>[28+264*values[i],196-132*values[i+1]]);
 $('#path').setAttribute('d','M28 196 C'+[x,y,a,b,292,64].join(' '));
 $('#lineA').setAttribute('d','M28 196L'+x+' '+y);
 $('#lineB').setAttribute('d','M292 64L'+a+' '+b);
 for(const [id,cx,cy] of [['A',x,y],['B',a,b]]){
  $('#handle'+id).setAttribute('cx',cx);$('#handle'+id).setAttribute('cy',cy);
 }
}
function setCurve(values){pointFields.forEach((f,i)=>f.value=values[i]);paintCurve()}
function editCurve(){
 const s=state();
 const raw=curves[s.easing]?.[0];
 const c=s.easing==='Custom'?s.curve:raw==='linear'?[0,0,1,1]:raw.slice(13,-1).split(',').map(Number);
 setCurve(c);
 $('#curveEditor').showModal();
}
$('#curveEdit').onclick=editCurve;
$('#linear').onclick=()=>setCurve([0,0,1,1]);
const graph=$('#graph');
let handle=null;
graph.onpointerdown=e=>{
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
 const c=coordinates();
 const distance=i=>Math.hypot(28+264*c[i]-p.x,196-132*c[i+1]-p.y);
 handle=distance(0)<distance(2)?0:2;
 graph.setPointerCapture(e.pointerId);
 graph.onpointermove(e);
};
graph.onpointermove=e=>{
 if(handle===null)return;
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
 pointFields[handle].value=Math.max(0,Math.min(1,(p.x-28)/264)).toFixed(2);
 pointFields[handle+1].value=Math.max(-.6,Math.min(1.6,(196-p.y)/132)).toFixed(2);
 paintCurve();
};
graph.onlostpointercapture=()=>handle=null;
$('#curveForm').onsubmit=e=>{
 e.preventDefault();state().curve=coordinates();state().easing='Custom';
 $('#curveEditor').close();syncSettings();update(true);
};
// Bounded diagnostics: report observed numbers and a short list of DOM checks.
let sampleId=0;
function inspectButton(){
 const b=playingButton;
 const [a,z]=[luminance(state().fill),luminance(state().ink)].sort((x,y)=>x-y);
 const ratio=(z+.05)/(a+.05);
 const r=b.getBoundingClientRect();
 const checks=[
  ['Base contrast',ratio>=4.5,ratio.toFixed(2)+'∶1'],
  ['Preview target',r.width>=44&&r.height>=44,Math.round(r.width)+' × '+Math.round(r.height)+' px'],
  ['Keyboard & name',b.tagName==='BUTTON'&&b.tabIndex===0&&!!b.getAttribute('aria-label'),'Native button'],
  ['Reduced motion',parts.CSS.includes('prefers-reduced-motion'),seek.disabled?'Active':'Supported']
 ];
 $('#audit').replaceChildren();
 for(const [label,ok,text] of checks){
  const row=document.createElement('div');
  row.className='audit-row'+(ok?'':' warning');
  row.innerHTML='<span>'+label+'</span><span>'+icon(ok?'check':'close',15)+text+'</span>';
  $('#audit').append(row);
 }
 if(!sampleId)$('#metrics').textContent='Run a 2 s sample';
}
function stopSample(){
 if(!sampleId)return;
 cancelAnimationFrame(sampleId);sampleId=0;
 $('#measure').disabled=false;
 $('#metrics').textContent='Sample stopped';
}
$('#measure').onclick=()=>{
 stopSample();
 if(document.hidden)return;
 $('#measure').disabled=true;
 update(true);
 const button=playingButton;
 let first,prev,worst=0,frames=0;
 $('#metrics').textContent='Measuring…';
 function tick(t){
   if(document.hidden||button!==playingButton){stopSample();return}
   if(first===undefined)first=t;
   if(prev!==undefined){frames++;worst=Math.max(worst,t-prev)}
   prev=t;
   if(t-first<2000){sampleId=requestAnimationFrame(tick);return}
   sampleId=0;
   $('#measure').disabled=false;
   $('#metrics').textContent=Math.round(frames*1000/(t-first))+' fps · '+worst.toFixed(1)+' ms peak';
 }
 sampleId=requestAnimationFrame(tick);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSample()});
new ResizeObserver(inspectButton).observe($('#viewport'));
$$('#device button').forEach(b=>b.addEventListener('click',inspectButton));
filterList();
syncMotion();
choose(0);

// Optional entry point to the new collection, without sharing local preferences.
function openNewCollection(){if(location.hash==='#new')openGallery(true)}
window.addEventListener('hashchange',openNewCollection);
openNewCollection();
