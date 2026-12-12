const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icons = {
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
  star:'m12 2 3.1 6.3 7 .95-5.1 5 1.2 6.95L12 18l-6.2 3.2L7 14.25l-5.1-5 7-.95Z',
  stack:'M6 2h12v20l-6-4-6 4z',
  fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m5-6h8v6H8z',
  desktop:'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 13v4m-4 0h8',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 17h2',
  play:'M6 4v16l13-8Z',pause:'M8 4v16m8-16v16',
  pen:'M4 19Q4 4 20 4M4 19l6-1M20 4l-3 7M9 18a1 1 0 1 0 2 0 1 1 0 1 0-2 0M16 11a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  book: 'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  next: 'm9 6 6 6-6 6', prev: 'm15 6-6 6 6 6', down:'m6 9 6 6 6-6',
  magnetic:'M3 10 10 3l4 4-7 7a3 3 0 0 0 4 4l7-7 4 4-7 7A8.5 8.5 0 0 1 3 10ZM7 6l4 4m4 4 4 4',
  liquid:'M12 2c-2 4-7.5 8.2-7.5 12.5a7.5 7.5 0 1 0 15 0C19.5 10.2 14 6 12 2ZM8 14.7A4 4 0 0 0 12 18',
  press:'m12 2 10 5.5L12 13 2 7.5 12 2ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
  morph:'M6 3h7q2 0 2 2v7q0 2-2 2H5q-2 0-2-2V5q0-2 3-2ZM22 15.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Z',
  elastic:'M2 12h3l3-8 4 16 4-16 3 8h3',
  chase:'M12 3h-2M6 3Q3 3 3 6m0 4v3m0 5q0 3 3 3m4 0h3m5 0q3 0 3-3m0-5v-3m0-4q0-3-3-3',
  roll:'M4 8V4h16v4m-8-4v16m-4 0h8',
  ripple:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-4.8 0a5.2 5.2 0 1 1-10.4 0 5.2 5.2 0 1 1 10.4 0Zm-5.2 0h.01',
  split:'M9 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5zm6 0h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5z',
  spot:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  progress:'M12 2a10 10 0 0 1 0 20m-4-.8-1.5-.9M3.7 17.6l-.8-1.5M2 13v-2M3 7.8l.8-1.5M6.5 3.7l1.6-.9M12 7v5l3 2',
  success:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7.5 12l3 3L17 9',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  close:'M5 5l14 14M5 19 19 5',
  replay:'M3 10a9 9 0 1 1 2.4 8M3 4v6h6',
  reset:'M3 10a9 9 0 1 1 2.4 8M3 4v6h6',
  waves:'M2 7q2.5-4 10 0t10 0M2 12q2.5-4 10 0t10 0M2 17q2.5-4 10 0t10 0',
  dots: [5,12,19].flatMap(x=>[5,12,19].map(y=>'M'+x+' '+y+'h.1')).join(''),
  plain:'M6 4h12q2 0 2 2v12q0 2-2 2H6q-2 0-2-2V6q0-2 2-2Z',
  sliders:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm8 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm-6 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
  code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  copy:'M8 10q0-2 2-2h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2zm-4 6q-1 0-1-2V5q0-2 2-2h9q2 0 2 1.5',
  check:glyphs.check
};
function icon(key,size=19) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${key==='dots'?3:1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
$$('[data-icon]').forEach(i => {
  const k = i.dataset.icon;
  i.innerHTML = icon(k,['copy','down','replay','reset'].includes(k)?16:20);
});
const total=catalog.length;
$$('[data-count]').forEach(el=>el.textContent=total);
$$('[data-new-count]').forEach(el=>el.textContent=total-originalCount);
Object.assign(icons,drawings);
const library = $('#library'), modal = $('#modal'), stage = $('#stage');
library.innerHTML = `<div class="nav-header"><h2>Animations</h2><span class="count">${total}</span><button class="icon-button" aria-label="Close animation list">${icon('close')}</button></div>`;
groups.forEach((g,i)=>{
  const section = document.createElement('section');
  section.className = 'group';
  section.innerHTML = '<h3>'+g+'</h3>';
  for(let n=i*3; n<i*3+3; n++){
    const [key,title] = catalog[n];
    const b = document.createElement('button');
    b.className = 'option';
    b.innerHTML = icon(key,19) + title + '<span class="signal" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';
    b.addEventListener('click',()=>{
      if(modal.open) collapse();
      choose(n);
    });
    section.appendChild(b);
  }
  library.appendChild(section);
});
Object.keys(curves).forEach(key=>$('#easing').add(new Option(key,key)));
const options = $$('.option'), media = matchMedia('(prefers-reduced-motion: reduce)');
const configs = catalog.map(defaults);
let current=0, currentTab='All', parts, cleanup, playingButton, reduce=false;
let lastFocus, copyTimeout, codeFrame;
const state = ()=>configs[current];
function announce(message) { $('#status').textContent=message; }

function choose(n) {
  current=(n+catalog.length)%catalog.length;
  const [,title,,tip] = catalog[current];
  options.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
  $('#title').textContent = title;
  $('#category').textContent = groups[Math.floor(current/3)];
  $('#counter').textContent = String(current+1).padStart(2,'0');
  $('#hint').textContent = tip;
  document.title = title + ' · AUTO Creative Studio V2';
  syncSettings();
  syncChoice();
  update(false);
  $('#source').scrollTo(0,0);
  announce(title + '. ' + tip);
}
library.addEventListener('keydown', e=>{
  if(!e.target.classList.contains('option')) return;
  const visible=options.filter(b=>!b.hidden);
  const position=visible.indexOf(e.target);
  const index={ArrowUp:position-1, ArrowDown:position+1,Home:0,End:visible.length-1}[e.key];
  if(index===undefined||!visible.length) return;
  e.preventDefault();
  const next=visible[(index+visible.length)%visible.length];
  if(!modal.open) choose(options.indexOf(next));
  next.focus();
});
$('#next').onclick=()=>advance(1);
$('#previous').onclick=()=>advance(-1);
$('#reset').onclick=()=>{
  configs[current]=defaults(catalog[current]);
  choose(current);
  announce('Settings reset for '+catalog[current][1]);
};
$('#replay').onclick=()=>{update(true);announce('Replayed '+catalog[current][1])};
function syncSettings() {
  syncTools();
  const s=state();
  for(const key of ['duration','intensity']){
    const range=$('#'+key);
    range.value=s[key];
    const display = s[key] + (key==='duration'?' ms':'%');
    range.style.setProperty('--pos',100*(s[key]-range.min)/(range.max-range.min)+'%');
    range.setAttribute('aria-valuetext',display);
    $('#'+key+'Out').textContent=display;
  }
  $('#easing').value=s.easing;
  $('#curve').setAttribute('d',curves[s.easing]?.[1]||miniCurve(s.curve));
  for(const key of ['fill','ink']){
    $('#'+key).value=s[key];
    $('#'+key+'Hex').value=s[key];
    $('#'+key+'Hex').removeAttribute('aria-invalid');
  }
}
function contrast(){
  const a=luminance(state().fill), b=luminance(state().ink);
  $('#contrast').hidden = (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;
}
$('#fix').onclick=()=>{
  state().ink=luminance(state().fill)>.179?'#000000':'#FFFFFF';
  syncSettings();
  update(false);
  $('#inkHex').focus();
};
for(const key of ['duration','intensity','easing']){
  const input = $('#'+key);
  input.addEventListener('input',()=>{
    if(key==='easing' && input.value==='Custom'){editCurve();input.value=state().easing;return}
    state()[key]=key==='easing'?input.value:Number(input.value);
    syncSettings();
    update(false);
  });
  input.addEventListener('change',()=>update(true));
}
for(const key of ['fill','ink']){
  const hex=$('#'+key+'Hex'), picker=$('#'+key);
  picker.oninput=()=>{
    state()[key]=hex.value=picker.value.toUpperCase();
    hex.removeAttribute('aria-invalid');
    update(false);
  };
  hex.onfocus=()=>hex.select();
  hex.oninput=()=>{
    const color=hex.value.trim().replace(/^#/,'').toUpperCase();
    const valid=/^[A-F0-9]{6}$/.test(color);
    hex.setAttribute('aria-invalid',String(!valid));
    if(valid){
      state()[key]=picker.value='#'+color;
      update(false);
    }
  };
  hex.onblur=()=>{
    if(hex.getAttribute('aria-invalid')==='true') announce('Use a six digit hex color. Kept previous color.');
    hex.value=state()[key];
    hex.removeAttribute('aria-invalid');
  };
  hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()};
}
function syncMotion(){
  const quiet=reduce || media.matches;
  $$('.switch input').forEach(i=>{
    i.checked=quiet;
    i.disabled=media.matches;
    i.closest('label').title=media.matches?'Set by device preferences':'Minimize animation';
  });
  $('#live-label').textContent=quiet?'Reduced motion':'Live preview';
}
$$('.switch input').forEach(i=>i.onchange=()=>{
  reduce=i.checked;
  syncMotion();update(false);announce(reduce?'Reduced motion on':'Reduced motion off');
});
media.addEventListener('change',()=>{syncMotion();update(false)});
function update(play){
  clearClock();
  cleanup?.();
  const result=build(current,state(),reduce);
  parts=result.parts;
  $('#effect-styles').textContent=parts.CSS;
  const focused = playingButton && document.activeElement===playingButton;
  $('#preview').innerHTML=parts.HTML;
  playingButton=$('#preview button');
  playingButton.classList.add('auto-btn');
  cleanup=connect(playingButton,result.hook,startClock);
  if(focused) playingButton.focus({preventScroll:true});
  playingButton.addEventListener('click',()=>{
    const pressed=playingButton.getAttribute('aria-pressed');
    if(pressed===null && current!==10) announce(catalog[current][1]+' activated');
  });
  if(play) playingButton.click();
  contrast();
  inspectButton();
  resetCopy();
  cancelAnimationFrame(codeFrame);
  codeFrame=requestAnimationFrame(renderCode);
}
function escapeText(text) {
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function renderCode() {
  const block=$('#source code');
  const tokens=/(\/\/.*|<!--.*?-->|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|<\/?[a-z-]+|\b(?:new|if|const|let|else|return|true|false|function|void)\b|[\w-]+(?=\s*[=:])|#[a-fA-F0-9]{3,8}\b|\b\d+(?:\.\d+)?(?:ms|px|%|s)?)/g;
  block.innerHTML=parts[currentTab].split('\n').map(line=>{
    const formatted=line.split(tokens).map((v,i)=>{
      if(i%2===0) return escapeText(v);
      const type=/^\/\/|^<!--/.test(v)?'comment':/^['"]/.test(v)?'str':/^[#0-9]/.test(v)?'numeric':/^<|^(const|let|return|function|if|else)$/.test(v)?'tag':'attr';
      return '<span class="'+type+'">'+escapeText(v)+'</span>';
    }).join('');
    return '<span class="line">'+(formatted||' ')+'</span>';
  }).join('');
}
$$('#tabs button').forEach(t=>t.onclick=()=>{
  currentTab=t.dataset.tab;
  $$('#tabs button').forEach(b=>b.setAttribute('aria-pressed',String(t===b)));
  renderCode();
  $('#source').scrollTo(0,0);
  resetCopy();
});
function resetCopy() {
  clearTimeout(copyTimeout);
  $('#copy span').textContent='Copy code';
  $('#copy i').innerHTML=icon('copy',16);
  $('#copy-status').textContent='';
}
$('#copy').onclick=async()=>{
  const text=parts[currentTab];
  let ok=false;
  try{
    await navigator.clipboard.writeText(text);
    ok=true;
  }catch{
    const field=document.createElement('textarea');
    field.value=text;
    field.style.cssText='position:fixed;inset:0;opacity:0;pointer-events:none';
    $('#code').append(field);
    field.focus();field.select();
    try {ok=document.execCommand('copy')} catch {}
    field.remove();$('#copy').focus();
    if(!ok){
      const range=document.createRange();
      range.selectNodeContents($('#source code'));
      getSelection().removeAllRanges();getSelection().addRange(range);
    }
  }
  if(text!==parts[currentTab]) return;
  clearTimeout(copyTimeout);
  $('#copy span').textContent=ok?'Copied!':'Select & copy';
  if(ok) $('#copy i').innerHTML=icon('check',16);
  $('#copy-status').textContent=ok?'Copied '+(currentTab==='All'?'full snippet':currentTab):'Clipboard unavailable. Copy the selected code manually.';
  copyTimeout=setTimeout(resetCopy,2200);
};

function setExpand(id,open) {
  const b=$(id==='stage'?'#expand':'#bigCode');
  b.innerHTML=icon(open?'close':'expand',20);
  b.title=(open?'Close expanded ':'Expand ')+(id==='stage'?'preview':'code');
  b.setAttribute('aria-label',b.title);
}
function enlarge(id,trigger) {
  if(modal.open){collapse();return}
  lastFocus=trigger;
  const nav=id==='library';
  modal.setAttribute('aria-label',nav?'Animations':id==='stage'?'Expanded preview':'Expanded code');
  modal.append($('#'+id));
  if(!nav)setExpand(id,true);
  modal.showModal();
  (nav?$('#search'):id==='stage'?playingButton:trigger).focus();
}
function collapse(){
  if(!modal.open)return;
  const child=modal.firstElementChild, id=child.id;
  modal.close();
  $(id==='library'?'#rail':'#'+id+'-slot').append(child);
  if(id!=='library')setExpand(id,false);
  lastFocus.focus({preventScroll:true});
}
$('#browse').onclick=e=>enlarge('library',e.currentTarget);
$('.nav-header button').onclick=collapse;
$('#expand').onclick=e=>enlarge('stage',e.currentTarget);
$('#bigCode').onclick=e=>enlarge('code',e.currentTarget);
modal.oncancel=e=>{e.preventDefault();collapse()};
modal.onclick=e=>{if(e.target===modal)collapse()};
matchMedia('(min-width:1021px)').onchange=e=>{if(e.matches && modal.contains(library))collapse()};
$('#guide').onclick=()=>$('#instructions').showModal();
$('#close-guide').onclick=()=>$('#instructions').close();
$('#instructions').onclick=e=>{
  if(!e.detail || e.target!==e.currentTarget)return;
  const r=e.currentTarget.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.currentTarget.close();
};
$$('.backdrops button').forEach(b=>b.onclick=()=>{
  stage.dataset.view=b.dataset.view;
  $$('.backdrops button').forEach(o=>o.setAttribute('aria-pressed',String(b===o)));
  if(b.dataset.view==='waves') draw();
});

// A static family of curves keeps the stage still while the button moves.
const canvas=$('canvas'), cx=canvas.getContext('2d');
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w || !h) return;
  const scale=Math.min(devicePixelRatio||1,2);
  canvas.width=w*scale;canvas.height=h*scale;
  cx.setTransform(scale,0,0,scale,0,0);
  const glow=cx.createLinearGradient(0,0,w,h*.25);
  for(const [pos,c] of [[0,'#6050e9'],[.17,'#b59aff'],[.31,'#8560f0'],[.48,'#5d46b0'],[.65,'#6945d7'],[.82,'#b496ff'],[1,'#6746ec']])glow.addColorStop(pos,c);
  cx.strokeStyle=glow;
  function stroke(t) {
    const m=Math.sin(t*Math.PI);
    cx.beginPath();
    // Adjacent Bézier segments share a tangent through each fold.
    const left=.37-.05*t, right=.78+.06*m+.025*t;
    const rise=.44-.74*t, fall=.37-.65*t;
    cx.moveTo(-.04*w,h*(.32+.59*t));
    cx.bezierCurveTo(.10*w,h*(1.01+.03*t),(left-.158)*w,h*(.47+.09*t-rise),w*left,h*(.47+.09*t));
    cx.bezierCurveTo((left+.158)*w,h*(.47+.09*t+rise),(right-.19)*w,h*(.45+.04*t+fall),w*right,h*(.45+.04*t));
    cx.bezierCurveTo((right+.095)*w,h*(.45+.04*t-fall/2),.93*w,h*(.04+.91*t),1.06*w,h*(.45-.51*t));
    cx.stroke();
  }
  for(let i=0;i<=56;i++){
    const t=(i/56)**1.26;
    cx.globalAlpha=(.25+.25*Math.pow(1-t,3)+.10*t)*(w<520?.58:1);
    cx.lineWidth=.8;stroke(t);
  }
  cx.globalAlpha=.65;cx.lineWidth=1.4;
  cx.shadowColor='#996bff';cx.shadowBlur=10;stroke(0);
}
new ResizeObserver(draw).observe(canvas);


// The gallery uses the same per-effect settings as the editor.
const collection=$('#collection');
const galleryStyles=document.createElement('style');
document.head.append(galleryStyles);
let disposeExamples=[];
function clearExamples() {
  disposeExamples.forEach(dispose=>dispose());
  disposeExamples=[];
  $('#examples').replaceChildren();
  galleryStyles.textContent='';
}
const gallerySearch=$('#gallerySearch'), galleryGroup=$('#galleryGroup');
const newOnly=$('#galleryNew'), starsOnly=$('#galleryStars');
for(const g of groups)galleryGroup.add(new Option(g,g));
const foldQuery=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const searchWords=catalog.map((row,i)=>foldQuery([groups[Math.floor(i/3)],...row.slice(0,4)].join(' ')));
function matchesEffect(i,query='',group=''){
 const category=groups[Math.floor(i/3)];
 if(group===':new' && i<originalCount)return false;
 if(group===':prior' && i>=originalCount)return false;
 if(group && !group.startsWith(':') && group!==category)return false;
 return foldQuery(query).split(/\s+/).every(term=>searchWords[i].includes(term));
}
function showGalleryResults(){
 const latest=newOnly.getAttribute('aria-pressed')==='true';
 const stars=starsOnly.getAttribute('aria-pressed')==='true';
 let count=0;
 for(const row of $$('#examples .samples')){
   for(const card of row.children){
     const i=Number(card.dataset.index);
     card.hidden=(latest && i<originalCount)||(stars && !favoriteIds.has(catalog[i][0]))||
       !matchesEffect(i,gallerySearch.value,galleryGroup.value);
     if(!card.hidden)count++;
   }
   row.hidden=row.previousElementSibling.hidden=!row.querySelector('.example:not([hidden])');
 }
 $('#galleryCount').textContent=String(count);
 $('#galleryEmpty').hidden=count!==0;
 collection.scrollTop=0;
}
function resetGallery(latest=false){
 gallerySearch.value=galleryGroup.value='';
 newOnly.setAttribute('aria-pressed',String(latest));
 starsOnly.setAttribute('aria-pressed','false');
 showGalleryResults();
}
gallerySearch.oninput=galleryGroup.onchange=showGalleryResults;
gallerySearch.onkeydown=e=>{
 if(e.key==='Enter'){
   const button=$('.example:not([hidden]) .auto-btn');
   if(button){e.preventDefault();button.focus()}
 }
};
for(const b of [newOnly,starsOnly])b.onclick=()=>{
 b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
 showGalleryResults();
};
$('#galleryClear').onclick=()=>{resetGallery();gallerySearch.focus()};
function openGallery(latest=false){
  if(collection.open){resetGallery(latest);return}
  clearExamples();
  const blocks=[],fragment=document.createDocumentFragment();
  groups.forEach((group,g)=>{
    const h=document.createElement('h3');
    h.textContent=group;
    const row=document.createElement('div');
    row.className='samples';
    fragment.append(h,row);
    for(let i=g*3;i<g*3+3;i++){
      const result=build(i,configs[i],reduce);
      blocks.push(result.parts.CSS);
      const el=document.createElement('div');
      el.className='example';
      el.dataset.index=i;
      el.innerHTML=result.parts.HTML;
      const demo=el.querySelector('button');
      demo.classList.add('auto-btn');
      const edit=document.createElement('button');
      edit.className='edit';
      edit.innerHTML=catalog[i][1]+icon('sliders',15);
      edit.setAttribute('aria-label','Edit '+catalog[i][1]);
      edit.onclick=()=>{
        collection.close();clearFilters();choose(i);
        if($('#rail').offsetWidth)options[i].scrollIntoView({block:'nearest'});
        playingButton.focus({preventScroll:true});
        if(!$('#rail').offsetWidth||stage.getBoundingClientRect().top<0)$('#stage').scrollIntoView({block:'center'});
      };
      el.append(edit);
      row.append(el);
      disposeExamples.push(connect(demo,result.hook));
    }
  });
  galleryStyles.textContent=blocks.join('\n');
  $('#examples').append(fragment);
  resetGallery(latest);
  collection.showModal();
  collection.scrollTop=0;
}
$('#gallery').onclick=()=>openGallery();
collection.addEventListener('close',()=>{
 if(!collection.open)clearExamples();
 if(location.hash==='#new')history.replaceState(null,'',location.pathname+location.search);
});
$('#close-gallery').onclick=()=>collection.close();
collection.addEventListener('click',e=>{
  if(!e.detail || e.target!==collection)return;
  const r=collection.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) collection.close();
});
