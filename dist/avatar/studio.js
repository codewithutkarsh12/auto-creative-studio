import {icon} from './icons.js';
import {createPlayer} from './player.js';
import {validateDefinition,validateConfig,parseDefinition,parsePreset,createLibrary,makePreset,defaultConfig,DEFINITION_LIMIT,PRESET_LIMIT} from './model.js';
import {exportArtifact} from './exports.js';
import {connectAvatar} from './adapter.js';
import {validateAvatar} from './engine/index.js';

const $ = id=>document.getElementById(id);
const all = selector=>[...document.querySelectorAll(selector)];
const el=(tag,cls,text)=>{
 const node=document.createElement(tag);
 if (cls) node.className=cls;
 if (text!=null) node.textContent=text;
 return node;
};
const control=(label,graphic,cls='icon')=>{
 const b=el('button',cls);
 b.title=label; b.setAttribute('aria-label',label);
 b.append(icon(graphic));
 return b;
};
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const capitalize=s=>s[0].toUpperCase()+s.slice(1);
const mq=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width: 959px)');
const library=createLibrary();
let timer;
function notice(message) {
 clearTimeout(timer);
 $('notice').textContent=message;
 timer=setTimeout(()=>$('notice').textContent='',3300);
}
const load=async()=>{
 const res=await fetch('registry.json');
 if(!res.ok) throw Error('Avatar library is unavailable.');
 const data=await res.json();
 if(data.schema!=='auto.avatar-registry'||data.version!==1||!data.characters?.length) throw Error('Unknown avatar library format.');
 for (const entry of data.characters) {
  entry.definition=validateDefinition(entry.definition);
  if(entry.id!==entry.definition.id||entry.thumbnail!=='thumbs/'+entry.id+'.svg') throw Error('Unexpected character path.');
  defaultConfig(entry.color);
 }
 return data;
};

function boot({characters,states}) {
 let definition, settings, original, originalColor, player, playing=true, currentPreset='', edited=false;
 let favoriteOnly=false, demonstrating=false, demoBridge, lastTime=0, lastPaint=-1;
 const session = new AbortController();
 const on=(target,event,handler)=>target.addEventListener(event,handler,{signal:session.signal});
 const click=(key,fn)=>on($(key),'click',fn);
 const isQuiet=()=>settings.still||settings.reducedMotion||mq.matches;
 const currentIndex=()=>characters.findIndex(c=>c.id===definition.id);
 for(const holder of all('[data-i]')) holder.replaceChildren(icon(holder.dataset.i));
 for(const close of all('[data-close]')) on(close,'click',()=>close.closest('dialog').close());
 const displays={depth:['Depth',0,14,.5,''],size:['Max preview size',120,480,10,' px'],yaw:['Yaw',-60,60,1,'°'],pitch:['Pitch',-45,45,1,'°'],gazeX:['Horizontal',-1,1,.05,''],gazeY:['Vertical',-1,1,.05,'']};
 for (const block of all('[data-sliders]')) {
  for (const key of block.dataset.sliders.split(',')) {
   const [name,min,max,step]=displays[key];
   const wrap=el('div','slider'),label=el('label','',name),value=el('span','readout'),input=el('input');
   label.htmlFor=input.id=key;
   value.id=key+'Value';
   Object.assign(input,{type:'range',min,max,step});
   wrap.append(label,value,input); block.append(wrap);
   on(input,'input',()=>{
    if(key==='gazeX'||key==='gazeY') settings.followPointer=false;
    change(key,input.valueAsNumber);
   });
  }
 }
 const setRange=(input,n)=>{
  input.value=n;
  input.style.setProperty('--progress',100*(n-Number(input.min))/(input.max-input.min)+'%');
 };
 function time(seconds) {
  lastTime=seconds;
  if(playing && Math.abs(seconds-lastPaint)<.035) return;
  lastPaint=seconds;
  $('time').textContent=seconds.toFixed(2);
  setRange($('seek'),seconds);
 }
 function renderer({mode,material,reason}) {
  $('renderMode').textContent=mode+' · '+capitalize(material);
  $('renderNote').hidden=!reason;
  $('renderNote').textContent=reason;
 }
 const newPlayer=()=>createPlayer($('host'),{onTime:time,onRenderer:renderer});
 player=newPlayer();
 function transport(){
  const silent=isQuiet();
  for(const key of ['play','restart','seek','speed']) $(key).disabled=silent;
  $('pauseReason').hidden=!silent;
  $('pauseReason').textContent=settings.still?'Still frame is on. Turn it off in Motion.':mq.matches?'Your device requests reduced motion. Playback is paused.':'Reduce motion is on. Turn it off in Motion.';
  $('lamp').classList.toggle('active',playing&&!silent);
  $('live').textContent=silent?'Still preview':playing?'Live preview':'Paused';
  $('play').replaceChildren(icon(playing&&!silent?'pause':'play'));
  $('play').title=playing&&!silent?'Pause':'Play';
  $('play').setAttribute('aria-label',$('play').title);
  $('tip').textContent=silent?'Change the view in Motion.':!playing?'Seek from the start of this state.':settings.followPointer?'Move over the character to guide its gaze.':'Use the arrow keys on the canvas to turn.';
 }
 function update() {
  validateConfig(settings);
  const quiet=isQuiet();
  $('field').style.setProperty('--size',settings.size+'px');
  $('stage').dataset.background=settings.background;
  $('host').setAttribute('aria-label',definition.name+', '+settings.state+', '+settings.mood);
  $('host').style.setProperty('--size',settings.size+'px');
  player.update(definition,{...settings,reducedMotion:mq.matches||settings.reducedMotion,renderer:$('renderer').value});
  if(playing&&!quiet) player.play(); else player.pause();
  for(const key of Object.keys(displays)){
   const input=$(key), value=settings[key], [,min,,step,suffix]=displays[key];
   // External presets can contain valid values between the usual slider steps.
   const ticks=(value-min)/step;
   input.step=Math.abs(ticks-Math.round(ticks))>1e-9?'any':String(step);
   setRange(input,value);
   $(key+'Value').textContent=Number(value.toFixed(4))+suffix;
   $(key+'Value').title=value+suffix;
  }
  for(const key of ['color','eyeColor']) {
   $(key).value=settings[key];
   $(key+'Text').textContent=settings[key].toUpperCase();
  }
  $('followPointer').checked=settings.followPointer;
  $('followPointer').disabled=quiet;
  $('reduce').checked=settings.reducedMotion||mq.matches;
  $('reduce').disabled=mq.matches;
  $('still').checked=settings.still;
  const speed=$('speed'), value=String(settings.speed);
  const custom=speed.querySelector('[data-imported]');
  if(custom&&custom.value!==value) custom.remove();
  if(!Array.from(speed.options).some(option=>option.value===value)){
   const option=new Option(Number(settings.speed.toFixed(4))+'×',value);
   option.dataset.imported='true';
   speed.add(option);
  }
  speed.value=value;
  speed.title='Preview speed · '+value+'×';
  $('systemNote').textContent=mq.matches?'Device preference is active. Turn it off on your device to play.':'Your device’s reduced motion preference always takes priority.';
  for(const key of ['material','mood','state','background','color']) {
   for(const b of all('button[data-'+key+']')) pressed(b, b.dataset[key]===settings[key]);
  }
  $('demoNote').hidden=!demonstrating;
  pressed($('demo'),demonstrating);
  transport();
 }
 function change(key,value){
  settings=validateConfig({...settings,[key]:value});
  update();
 }
 on(mq,'change',update);
 function play(){if(!isQuiet()){playing=!playing;playing?player.play():player.pause();transport();}}
 click('play',play);
 click('restart',()=>{playing=true;player.restart();transport();});
 on($('seek'),'input',()=>{playing=false;player.seek($('seek').valueAsNumber);transport();});
 on($('speed'),'change',()=>change('speed',Number($('speed').value)));
 on($('renderer'),'change',update);
 for(const key of ['color','eyeColor'])on($(key),'input',()=>change(key,$(key).value));
 for(const key of ['followPointer','still','reduce']) on($(key),'change',()=>change(key==='reduce'?'reducedMotion':key,$(key).checked));
 click('timelineToggle',()=>{
  $('track').hidden=!$('track').hidden;
  $('timelineToggle').setAttribute('aria-expanded',String(!$('track').hidden));
 });
 function enlarge(force){
  const big=typeof force==='boolean'?force:!$('stage').classList.contains('large');
  $('stage').classList.toggle('large',big);
  document.body.classList.toggle('locked',big);
  for(const sibling of [...document.querySelector('main').children, ...all('header,#panel,#shelf,.skip')]) if(sibling!==$('stage')) sibling.inert=big;
  pressed($('focusMode'),big);
  $('focusMode').setAttribute('aria-label',big?'Exit expanded preview':'Expand preview');
  $('focusMode').title=$('focusMode').getAttribute('aria-label');
  $('focusMode').replaceChildren(icon(big?'shrink':'expand'));
  if(big) $('stage').focus(); else $('focusMode').focus();
 }
 click('focusMode',()=>enlarge());
 on(document,'keydown',e=>{if(e.key==='Escape'&&$('stage').classList.contains('large'))enlarge(false)});
 on($('stage'),'keydown',e=>{
  if(e.target!==$('stage'))return;
  const turns={ArrowLeft:['yaw',-5],ArrowRight:['yaw',5],ArrowUp:['pitch',-5],ArrowDown:['pitch',5]};
  if(e.key===' '){e.preventDefault();if(!e.repeat)play();}
  if(Object.hasOwn(turns,e.key)){
   e.preventDefault();
   const [key,by]=turns[e.key], [,min,max]=displays[key];
   change(key,Math.max(min,Math.min(max,settings[key]+by)));
  }
 });
 for(const v of ['grid','ink','dusk','paper','clear']){
  const b=el('button','sceneBg');
  b.title=capitalize(v==='clear'?'checkerboard':v)+' background';
  b.setAttribute('aria-label',b.title);
  b.dataset.background=v;
  b.append(el('span')); document.querySelector('.palette').append(b);
  on(b,'click',()=>change('background',v));
 }
 for(const color of ['#ff6a1a','#ff578a','#af87ff','#548aff','#20c8b3','#c1ed59','#f4f4f4']){
  const b=el('button','swatch');
  b.title='Set body to '+color;
  b.setAttribute('aria-label',b.title);
  b.dataset.color=color;
  b.style.setProperty('--swatch',color);
  $('swatches').append(b);
  on(b,'click',()=>change('color',color));
 }
 for(const key of ['material','mood']) for(const b of all('button[data-'+key+']')){
  on(b,'click',()=>{
   if(key==='mood'&&demonstrating) demoOff();
   change(key,b.dataset[key]);
  });
 }
 function tab(name){
  for(const b of all('[data-panel]')){
   const active=b.dataset.panel===name;
   pressed(b,active);
   $(b.dataset.panel).hidden=!active;
  }
  $('panel').scrollTop=0;
 }
 for(const b of all('[data-panel]'))on(b,'click',()=>tab(b.dataset.panel));

 // Run simulated events through the same authoritative-event adapter exported to hosts.
 // Its injected mount drives this player and never creates a second animation loop.
 const events=['idle','planning','running','queued','failed','succeeded'];
 function setStates() {
  $('states').replaceChildren();
  states.forEach((state,i)=>{
   const label=demonstrating?events[i]:state;
   const b=el('button','',capitalize(label));
   b.dataset.state=state;
   b.prepend(icon(state));
   pressed(b,settings.state===state);
   b.addEventListener('click',()=>{
    if(demonstrating) {
     demoBridge.setStatus(label);
     $('demoNote').textContent='Demo only · '+capitalize(label)+' → '+capitalize(settings.state)+'. No task is connected.';
    } else change('state',state);
    notice((demonstrating?'Demo · ':'')+capitalize(settings.state)+' · '+capitalize(settings.mood));
   });
   $('states').append(b);
  });
 }
 function demoOff(){
  demoBridge?.destroy(); demoBridge=null;
  demonstrating=false;setStates();
 }
 click('demo',()=>{
  if(demonstrating) demoOff();
  else {
   demonstrating=true;
   demoBridge=connectAvatar($('host'),$('demoNote'),definition,{validateAvatar,
    mountAvatar:(_,initial)=>{
     Object.assign(settings,{state:initial.state,mood:initial.mood});
     return {update:next=>{Object.assign(settings,next);update()},destroy(){}};
    }});
   $('demoNote').textContent='Demo only · Idle. Select a simulated event. No task is connected.';
   setStates();
  }
  update();
 });

 // Gallery entries are static SVG resources. No idle players are attached to thumbnails.
 const categories=[...new Set(characters.map(c=>c.category))].sort();
 for(const name of categories) $('categories').append(new Option(name,name));
 function activeTile(){
  const index=currentIndex();
  $('number').textContent=edited?'Custom':String(index+1).padStart(2,'0')+' / '+characters.length;
  $('origin').textContent=edited?'Custom':characters[index].source==='starter'?'Built-in':'Community';
  $('title').textContent=definition.name;
  $('title').title=definition.name;
  const starred=library.favorites.includes(definition.id);
  pressed($('star'),starred&&!edited);
  $('star').disabled=edited;
  $('star').title=edited?'Save custom geometry as a preset':starred?'Remove favorite':'Favorite character';
  $('star').setAttribute('aria-label',$('star').title);
  for(const b of all('.tile'))pressed(b,!edited&&b.dataset.id===definition.id);
 }
 function gallery(){
  const term=$('search').value.toLowerCase().trim(), group=$('category').value;
  const items=characters.filter(c=>(!group||[c.source,c.category].includes(group)) &&
   (!favoriteOnly||library.favorites.includes(c.id)) &&
   [c.name,c.id,c.category,c.source].join(' ').toLowerCase().includes(term));
  $('count').textContent=items.length;
  $('cards').replaceChildren();
  for(const c of items) {
   const b=el('button','tile',c.name),img=el('img');
   b.dataset.id=c.id;img.src=c.thumbnail; img.loading='lazy';img.alt='';
   b.prepend(img);
   if(library.favorites.includes(c.id)) b.append(icon('star'));
   b.addEventListener('click',()=>choose(c));
   $('cards').append(b);
  }
  if(!items.length){
   $('cards').append(el('p','empty',favoriteOnly?'No favorites here. Star a character in the preview.':'No matches. Try another name or category.'));
   const clear=el('button','box','Clear filters');
   clear.addEventListener('click',()=>{$('search').value=$('category').value='';favoriteOnly=false;pressed($('favorites'),false);gallery();});
   $('cards').append(clear);
  }
  activeTile();
 }
 on($('search'),'input',gallery);
 on($('category'),'change',gallery);
 click('favorites',()=>{favoriteOnly=!favoriteOnly;pressed($('favorites'),favoriteOnly);gallery()});
 click('star',()=>{
  try{const saved=library.toggle(definition.id); gallery();storage();notice(saved?'Added to favorites':'Removed from favorites');}catch(e){notice(e.message)}
 });
 click('libraryOpen',()=>{$('libraryDialog').append($('explorer'));$('libraryDialog').showModal()});
 on($('libraryDialog'),'close',()=>$('shelf').append($('explorer')));
 on(narrow,'change',()=>{if(!narrow.matches)$('libraryDialog').close()});
 for(const [key,by] of [['previous',-1],['next',1]])click(key,()=>{
  const i=currentIndex();
  choose(characters[(i<0?(by===1?0:characters.length-1):(i+by+characters.length)%characters.length)]);
  document.querySelector('.tile[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 });

 function fillEditor(){
  $('editName').value=definition.name; $('editId').value=definition.id;
  $('bodyPath').value=definition.body.path;
  for(const [id,key] of [['eyeX','x'],['eyeY','y'],['spacing','spacing'],['eyeScale','scale']]) $(id).value=definition.eyes[key];
  $('buildError').textContent='';
 }
 function choose(item,config,preset=''){
  definition=validateDefinition(item.definition);
  original=definition;
  originalColor=item.color||characters.find(c=>c.id===definition.id)?.color||'#af87ff';
  const base=characters.find(c=>c.id===definition.id);
  edited=!base||JSON.stringify(definition)!==JSON.stringify(base.definition);
  currentPreset=preset;
  const reduced=settings?.reducedMotion||false;
  settings=config?validateConfig(config):defaultConfig(originalColor);
  // Loading a preset, changing character or resetting must not opt back into motion.
  settings.reducedMotion ||= reduced;
  if(demonstrating) demoOff();
  if($('libraryDialog').open) $('libraryDialog').close();
  playing=true;
  fillEditor();activeTile();update();player.seek(0);
  if(!isQuiet())player.play();
  transport();
 }
 click('reset',()=>{
  $('renderer').value='';
  choose({definition:original,color:originalColor},defaultConfig(originalColor));
  notice('Default settings restored');
 });
 on($('builder'),'submit',event=>{
  event.preventDefault();
  try {
   const value=validateDefinition({version:1,id:$('editId').value,name:$('editName').value,body:{path:$('bodyPath').value},
    eyes:{x:$('eyeX').valueAsNumber,y:$('eyeY').valueAsNumber,spacing:$('spacing').valueAsNumber,scale:$('eyeScale').valueAsNumber}});
   definition=value;
   edited=JSON.stringify(characters[currentIndex()]?.definition)!==JSON.stringify(value);
   currentPreset='';
   fillEditor();activeTile();update();notice('Geometry applied');
  } catch(e) {$('buildError').textContent=e.message;}
 });
 function importShape(){
  $('libraryDialog').close();
  tab('build');
  $('geometryFile').click();
 }
 click('importShape',importShape); click('importOpen',importShape);
 const readFile=async(input,limit)=>{
  const file=input.files[0]; input.value='';
  if(!file) return;
  if(file.size>limit) throw Error('Choose JSON no larger than '+limit/1024+' KiB.');
  return file.text();
 };
 on($('geometryFile'),'change',async()=>{
  try{
   const raw=await readFile($('geometryFile'),DEFINITION_LIMIT);
   if(raw===undefined)return;
   choose({definition:parseDefinition(raw)});
   notice('Geometry imported. Save a preset to keep it.');
  }catch(e){$('buildError').textContent=e.message;$('buildError').scrollIntoView({block:'nearest'});}
 });

 // Presets are intentionally separate from the original Button Lab records.
 let renaming='',deleting='';
 function storage(){
  $('storageNote').textContent=library.warning||'Saved in this browser. Export a preset to move it between devices.';
  $('persistNote').textContent=library.warning;
 }
 function savedList() {
  storage();
  $('savedList').replaceChildren();
  $('confirmBox').hidden=true;
  const records=library.presets;
  if(!records.length) $('savedList').append(el('p','empty','No presets yet. Save your current settings above.'));
  for (const p of records){
   const row=el('div','record'), load=el('button','load',p.name);
   load.dataset.load=p.name;
   const summary=el('small','',p.definition.name+' · '+capitalize(p.config.state)+' · '+capitalize(p.config.material));
   load.append(summary);
   load.addEventListener('click',()=>{
    choose({definition:p.definition},p.config,p.name);
    $('presetDialog').close();notice('Loaded '+p.name);
   });
   const rename=control('Rename '+p.name,'rename');
   rename.dataset.rename=p.name;
   rename.addEventListener('click',()=>{editName(p.name);$('presetName').select()});
   const del=control('Delete '+p.name,'delete');
   del.dataset.delete=p.name;
   del.addEventListener('click',()=>{
    deleting=p.name;
    $('confirmBox').hidden=false;
    $('confirmBox').querySelector('p').textContent='Delete “'+p.name+'” from this browser?';
    $('cancelDelete').focus();
   });
   row.append(load,rename,del);$('savedList').append(row);
  }
 }
 function editName(name=''){
  renaming=name;$('presetError').textContent='';
  $('saveLabel').textContent=name?'Rename preset':'Save current preset';
  $('savePreset').textContent=name?'Rename':'Save';
  $('presetName').value=name;
  $('confirmBox').hidden=true;
 }
 function openPresets(){
  editName();savedList();$('presetDialog').showModal();$('presetName').focus();
 }
 click('presetOpen',openPresets);click('saveOpen',openPresets);
 on($('saveForm'),'submit',event=>{
  event.preventDefault();
  try{
   const name=$('presetName').value.trim();
   if(renaming){
    library.rename(renaming,name);
    if(currentPreset===renaming) currentPreset=name;
   }else{
    library.save(makePreset(name,definition,settings));
    currentPreset=name;
   }
   editName();savedList();
   $('storageNote').textContent=library.warning||'Saved “'+name+'” on this device.';
  }catch(e){$('presetError').textContent=e.message;}
 });
 click('cancelDelete',()=>{$('confirmBox').hidden=true;$('presetClose').focus()});
 click('confirmDelete',()=>{
  try{library.remove(deleting);if(currentPreset===deleting)currentPreset='';editName();savedList();$('presetClose').focus();}
  catch(e){$('presetError').textContent=e.message;}
 });
 click('importPreset',()=>$('presetFile').click());
 on($('presetFile'),'change',async()=>{
  try{
   const raw=await readFile($('presetFile'),PRESET_LIMIT);
   if(raw===undefined)return;
   const preset=parsePreset(raw);
   library.save(preset);
   choose({definition:preset.definition},preset.config,preset.name);
   editName();savedList();$('presetDialog').close();notice('Preset imported');
  }catch(e){$('presetError').textContent=e.message;}
 });

 let artifact,sequence=0;
 const urls=new Set();
 async function prepareCode(){
  const id=++sequence;
  artifact=null;
  $('sourceCode').value='';
  $('exportStatus').textContent='';
  $('note').textContent='Preparing code…';
  $('download').disabled=$('copy').disabled=true;
  const format=$('format').value;
  $('kit').hidden=!['js','react','agent'].includes(format);
  try{
   const result=await exportArtifact(format,definition,settings,currentPreset||definition.name);
   if(id!==sequence)return;
   artifact=result;
   $('note').textContent=result.note;
   $('sourceCode').value=result.text;
   $('sourceCode').scrollTop=0;
   $('download').disabled=$('copy').disabled=false;
  }catch(e){if(id===sequence)$('note').textContent='Export failed. '+e.message;}
 }
 function openCode(format){
  $('format').value=format;
  $('exportDialog').showModal(); prepareCode();
 }
 click('exportOpen',()=>openCode('html'));
 click('codeOpen',()=>openCode('js'));
 click('prompt',()=>openCode('prompt'));
 on($('format'),'change',prepareCode);
 on($('exportDialog'),'close',()=>{sequence++;artifact=null;$('sourceCode').value='';});
 click('copy',async()=>{
  const id=sequence;
  try{await navigator.clipboard.writeText(artifact.text);if(id===sequence)$('exportStatus').textContent='Copied';}
  catch{
   if(id!==sequence)return;
   $('sourceCode').focus();$('sourceCode').select();
   $('exportStatus').textContent='Copy the selected text manually.';
  }
 });
 click('download',()=>{
  try {
   const a=el('a'),url=URL.createObjectURL(new Blob([artifact.text],{type:artifact.mime}));
   urls.add(url);
   a.href=url;a.download=artifact.filename;
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>{URL.revokeObjectURL(url);urls.delete(url);},1500);
   $('exportStatus').textContent='Download requested';
  }catch{$('exportStatus').textContent='Download unavailable. Try Copy.'}
 });
 on(window,'pagehide',event=>{
  player.destroy();clearTimeout(timer);
  for(const url of urls) URL.revokeObjectURL(url);
  urls.clear();
  if(!event.persisted){demoBridge?.destroy();session.abort();}
 });
 on(window,'pageshow',event=>{
  if(event.persisted){const resumeTime=lastTime;player=newPlayer();update();player.seek(resumeTime);if(playing&&!isQuiet())player.play();}
 });
 settings=defaultConfig();setStates();choose(characters[0]);gallery();storage();
 document.body.dataset.ready='true';
}

load().then(boot).catch(e=>{
 $('live').textContent='Preview unavailable';
 $('renderNote').hidden=false;
 $('renderNote').textContent='Cannot start Avatar Lab. Use a local HTTP server and reload. '+e.message;
});
