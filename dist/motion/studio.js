'use strict';
(() => {
  const api=window.AutoMotion;
  const $=id=>document.getElementById(id);
  const icons={
    code:'M7 6l-5 6 5 6m10-12 5 6-5 6m-3-15-4 18',restart:'M4 10a8 8 0 1 1 1 7 M4 4v6h6',
    monitor:'M3 4h18v13H3z M12 17v3m-4 0h8',square:'M4 4h16v16H4z',phone:'M6 2h12v20H6z M11 19h2',
    loop:'M4 11V9a3 3 0 0 1 3-3h13m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H4m3-3-3 3 3 3',
    play:'M7 4l12 8-12 8z',pause:'M8 5h2v14H8zM15 5h2v14h-2z',close:'M5 5l14 14M5 19 19 5',
    book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',arrow:'M5 19 19 5M6 5h13v13',
    copy:'M8 8h12v13H8zM4 16V4h11',download:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4'
  };
  function draw(el,key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[key]);svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 24 24');svg.append(path);el.replaceChildren(svg);el.dataset.icon=key;
  }
  document.querySelectorAll('[data-icon]').forEach(el=>draw(el,el.dataset.icon));
  const group=(el,key)=>Array.from(el.children).forEach(b=>b.setAttribute('aria-pressed',String(b.value===key)));
  const insert=(parent,tag,text,cls='')=>{
    const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
  };
  const hints={
    'driftlab-hero':'Scroll the artwork or drag the timeline to move through five words.',
    'editorial-entrance':'Replay to reveal the title one line at a time.',
    'three-part-narrative':'Scroll inside the frame or select a chapter.',
    'light-through-time':'Choose a time of day or scrub through the changing light.',
    'architectural-hinge':'The fold angle sets the final position of the two walls.',
    'exploded-assembly':'Separation sets the distance between layers at the end.'
  };
  const def=id=>api.studies.find(s=>s.id===id);
  const names=['driftlab-hero','light-through-time','editorial-entrance','architectural-hinge','contour-field','exploded-assembly','three-part-narrative','orbit-weave','signal-grid','ribbon-relay'];
  const cache=new Map();
  $('count').textContent=names.length;
  const thumbs=[];
  names.forEach(id=>{
    const s=def(id);
    const btn=insert($('collection'),'button','');
    btn.value=id;
    const mini=insert(btn,'span','','mini');mini.setAttribute('aria-hidden','true');
    thumbs.push([mini,id]);
    const name=insert(btn,'span',s.name);insert(name,'small',s.kind);
    btn.addEventListener('click',()=>select(id));
    $('jump').add(new Option(s.name,id));
  });
  const mq=matchMedia('(min-width: 1030px)');
  function thumbnails(){
    if(!mq.matches)return;
    for(const [mini,id] of thumbs)if(!mini.firstChild)api.poster(mini,id);
  }
  thumbnails();mq.addEventListener('change',thumbnails);
  $('jump').onchange=()=>select($('jump').value);
  for(const [name,colors] of Object.entries(api.palettes).reverse()){
    const button=insert($('colors'),'button','');button.value=name;
    const swatch=insert(button,'span','','swatch');swatch.setAttribute('aria-hidden','true');
    for(const hex of colors)insert(swatch,'span','').style.backgroundColor=hex;
    insert(button,'span',name);button.onclick=()=>player.update({palette:name});
  }
  for(const ease of api.registry.eases)$('ease').add(new Option(ease,ease));
  let player,active,lastPlaying,previous='',lastLimit;
  const announce=txt=>{$('status').textContent=txt;};
  function select(id,reset=false){
    const current=player?.state();
    if(current&&!reset&&active===id)return;
    if(current)cache.set(active,api.normalize(Object.fromEntries(Object.entries(current).filter(([k])=>k!=='limited'&&k!=='playing'))));
    if(reset)cache.delete(id);
    const d=def(id);
    active=id;$('jump').value=id;
    $('kind').textContent=d.kind;
    $('title').textContent=d.name;
    document.title=d.name+' · AUTO Motion Lab';
    group($('collection'),id);
    $('amount').min=d.min;$('amount').max=d.max;$('param').textContent=d.label;
    $('tip').textContent=hints[id]||'Drag the timeline to inspect a frame. Turn on repeat to play both ways.';
    const story=id==='three-part-narrative',light=id==='light-through-time',drift=id==='driftlab-hero';
    $('scene').hidden=!(story||light||drift);
    $('scene-title').textContent=story?'Chapter':drift?'Word sequence':'Time of day';
    $('steps').replaceChildren();
    const labels=story?['Origin','Material','Arrival']:drift?['Drift','Form','Flow','Light','Bloom']:light?['Dawn','Noon','Dusk']:[];
    labels.forEach((label,i)=>{
      const b=insert($('steps'),'button',drift?'0'+(i+1):label);
      b.setAttribute('aria-label',label);b.title=label;b.value=String(i);
      b.onclick=()=>{player.animate(i/(drift?5:2),story?450:740);announce(label);};
    });
    previous='';
    const cfg={...(cache.get(id)||{id}),reduced:manual};
    if(player)player.destroy();
    player=api.mount($('art'),cfg,reflect);
    announce(reset?d.name+' reset':d.name+' selected');
  }
  function reflect(s){
    if(lastPlaying!==s.playing){
      lastPlaying=s.playing;
      const label=s.playing?'Pause':'Play';
      draw($('play').firstElementChild,label.toLowerCase());
      $('play').title=label;$('play').setAttribute('aria-label',label);
    }
    if(s.limited!==lastLimit){
      lastLimit=s.limited;
      $('motionNote').hidden=!s.limited;
      $('play').disabled=$('restart').disabled=$('loop').disabled=s.limited;
      $('motionNote').textContent='Playback is off. Drag the timeline to inspect any frame.';
    }
    const t=(s.progress*s.duration).toFixed(1)+' / '+s.duration.toFixed(1)+' s';
    if($('time').textContent!==t){$('time').textContent=t;$('seek').setAttribute('aria-valuetext',t);}
    $('seek').value=Math.round(s.progress*1000);
    const step=Math.round(s.progress*(active==='driftlab-hero'?5:2))%5;
    if(active==='driftlab-hero'){
      const word=['Drift','Form','Flow','Light','Bloom'][step];
      if($('scene-title').textContent!=='Word sequence · '+word)$('scene-title').textContent='Word sequence · '+word;
    }
    const key=[s.id,s.amount,s.duration,s.palette,s.ease,s.loop,step,s.limited,s.reduced].join(':');
    if(key===previous)return;
    previous=key;
    const d=def(active);
    group($('steps'),String(step));group($('colors'),s.palette);
    $('loop').setAttribute('aria-pressed',String(s.loop));
    $('amount').value=s.amount;$('value').value=s.amount+d.unit;
    $('amount').setAttribute('aria-valuetext',s.amount+d.unit);
    $('duration').value=s.duration;$('seconds').value=s.duration.toFixed(1)+' s';
    $('ease').value=s.ease;
  }
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let manual=false;
  function reduce(){
    $('reduce').checked=preference.matches||manual;
    $('reduce').disabled=preference.matches;
    player?.update({reduced:manual});
    if(preference.matches)$('motionNote').textContent='System reduced motion is on. You can still scrub the timeline.';
  }
  $('reduce').onchange=()=>{manual=$('reduce').checked;reduce();};
  preference.addEventListener('change',reduce);
  $('duration').oninput=()=>player.update({duration:+$('duration').value});
  $('amount').oninput=()=>{
    const amount=+$('amount').value;
    const end=['architectural-hinge','exploded-assembly'].includes(active);
    player.update(end?{amount,progress:1}:{amount});
    if(active==='editorial-entrance')player.seek(.58);
  };
  $('ease').onchange=()=>player.update({ease:$('ease').value});
  $('loop').onclick=()=>{
    const {loop,playing}=player.state();player.update({loop:!loop});if(playing)player.play();
  };
  $('play').onclick=()=>player.state().playing?player.pause():player.play();
  $('restart').onclick=()=>{player.pause();player.play(true);};
  $('reset').onclick=()=>select(active,true);
  $('seek').oninput=()=>player.seek(Number($('seek').value)/1000);
  const measure=()=>{
    const mat=$('mat'),a=$('art');
    const ratio={wide:1.6,square:1,portrait:9/16}[mat.dataset.view];
    const w=Math.floor(Math.min(mat.clientWidth,mat.clientHeight*ratio));
    a.style.width=w+'px';a.style.height=Math.floor(w/ratio)+'px';
    $('size').textContent=a.clientWidth+' × '+a.clientHeight;
  };
  const ro=new ResizeObserver(measure);ro.observe($('mat'));
  for(const b of $('devices').children)b.onclick=()=>{
    $('mat').dataset.view=b.dataset.view;
    for(const other of $('devices').children)other.setAttribute('aria-pressed',String(other===b));
    measure();
  };
  function exportText(){
    const {playing,limited,...cfg}=player.state();
    const json=JSON.stringify(cfg,null,2),key=$('format').value;
    $('description').textContent={html:'Opens offline. Includes the renderer, controls and your current frame.',json:'Pass these settings to AutoMotion.mount with the local engine.',script:'Place engine.js next to your HTML and use this embed. Call motion.destroy() on unmount.'}[key];
    $('source').value=key==='html'?api.html(cfg):key==='json'?json:
      '<div id="motion" style="width:100%;height:clamp(240px,56vw,680px)"></div>\n<script src="./engine.js"></script>\n<script>\nconst motion = AutoMotion.mount(document.getElementById("motion"), '+json+');\nmotion.play();\n</script>';
    $('feedback').textContent='';
  }
  $('export').onclick=()=>{player.pause();exportText();$('panel').showModal();};
  $('close').onclick=()=>$('panel').close();
  $('format').onchange=exportText;
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('source').value);$('feedback').textContent='Copied to clipboard.';}
    catch{$('source').focus();$('source').select();$('feedback').textContent='Clipboard unavailable. Use the copy command on the selected text.';}
  };
  $('download').onclick=()=>{
    try{
      const kind=$('format').value;
      const a=document.createElement('a');
      const file=new Blob([$('source').value],{type:kind==='json'?'application/json':kind==='html'?'text/html':'text/plain'});
      const url=URL.createObjectURL(file);a.href=url;a.download=active+({html:'.html',json:'.json',script:'-embed.txt'})[kind];
      a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('feedback').textContent='Download requested.';
    }catch{$('feedback').textContent='Download unavailable. Copy the code instead.';}
  };
  measure();select('driftlab-hero');reduce();
  if(!player.state().limited)player.animate(.031,1500);
  window.addEventListener('pagehide',e=>{
    if(!e.persisted){preference.removeEventListener('change',reduce);ro.disconnect();mq.removeEventListener('change',thumbnails);player.destroy();}
  });
})();
