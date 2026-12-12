// One definition drives the editor, gallery, exports and JSON registry.
const originalCount=catalog.length;
function addFamily(group,items){
  if(items.length!==3 || groups.includes(group))throw Error('Invalid group '+group);
  groups.push(group);
  for(const {id,name,label,tip,duration,easing,intensity,fill,ink,icon,html,css} of items){
    if(Object.hasOwn(skins,id))throw Error('Duplicate button '+id);
    catalog.push([id,name,label,tip,duration,easing,intensity]);
    drawings[id]=glyphs[id]=icon;
    colors[id]=[fill,ink];
    inner[id]=html||glyph(id)+' '+label;
    skins[id]=css;
  }
}
{
 const letters=(label,extra)=>[...label].map((l,i)=>'<b style="--n:'+i+';--side:'+(i%2?-1:1)+'">'+l+extra(i)+'</b>').join('');
 addFamily('Kinetic type',[
  {id:'cipher',name:'Cipher Reel',label:'DECODE',tip:'Tap to spin the cipher wheels and decode the label.',duration:1160,easing:'Ease out',intensity:85,fill:'#183E38',ink:'#B6FFCD',
   icon:'M3 8h18M3 16h18M10 3 6 21M18 3l-4 18',
   html:[...'DECODE'].map((l,i)=>'<b style="--n:'+i+'"><i data-top="'+((i+5)%10)+'" data-bottom="'+((i*7+2)%10)+'">'+l+'</i></b>').join(''),
   css:`
& .surface {gap:3px;border-radius:15px;font:700 21px/32px ui-monospace,monospace;letter-spacing:0}
& b {width:24px;height:32px;position:relative;text-align:center;background:#0003;border-radius:4px;overflow:hidden}
& i {font-style:normal;display:block;position:relative}
& i::before,& i::after {position:absolute;inset:0;background:var(--ink);color:var(--fill)}
& i::before {content:attr(data-top);transform:translateY(100%)}
& i::after {content:attr(data-bottom);transform:translateY(-100%)}
&.playing i {animation:ab-cipher-roll calc(var(--time) * .7) var(--ease) calc(var(--time) * var(--n) / 18)}
@keyframes ab-cipher-roll {
  23% {transform:translateY(calc(-30% - 70% * var(--power)))}
  60% {transform:translateY(calc(30% + 70% * var(--power)))}
  82% {transform:translateY(calc(-15% * var(--power)))}
}
`},
  {id:'accordion',name:'Concertina',label:'UNFOLD',tip:'Press to fold the lettering into alternating panels.',duration:990,easing:'Ease in-out',intensity:78,fill:'#FFE095',ink:'#30210E',
   icon:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
   html:letters('UNFOLD',()=>''),css:`
& .surface {gap:0;letter-spacing:.02em;border-radius:6px;box-shadow:0 4px 0 color-mix(in srgb,var(--fill),black 30%);background:var(--fill)}
& b {width:27px;text-align:center;font-size:23px;line-height:42px}
& b:nth-child(even){background:linear-gradient(90deg,#0001,transparent)}
&.playing b {animation:ab-accordion-pleat var(--time) var(--ease)}
@keyframes ab-accordion-pleat {
  45%,56% {width:calc(27px - 15px * var(--power));transform:skewY(calc(var(--side) * 30deg * var(--power))) scaleX(calc(1 - .44 * var(--power)));filter:brightness(calc(1 + var(--side) * .2 * var(--power)))}
  80% {width:30px}
}`},
  {id:'echoletter',name:'Type Echo',label:'Replay',tip:'Tap to fan out outlined copies of the word.',duration:1050,easing:'Ease in-out',intensity:80,fill:'#4B2589',ink:'#FAE8FF',
   icon:'M4 6h16M4 10h16M4 14h16M4 18h16M8 6v12m8-12v12',
   html:'<b>Replay</b><i>Replay</i><i>Replay</i><i>Replay</i>',css:`
& .surface {font:italic 800 26px/1 system-ui;letter-spacing:-.055em;gap:0}
& i {position:absolute;color:transparent;-webkit-text-stroke:1px var(--ink);opacity:0;z-index:-1;--hop:1}
& i:nth-child(3){--hop:2}
& i:nth-child(4){--hop:3}
&.playing b {animation:ab-echoletter-lead var(--time) var(--ease)}
&.playing i {animation:ab-echoletter-trail var(--time) var(--ease)}
@keyframes ab-echoletter-lead {44%,58%{translate:calc(40px * var(--power)) calc(-12px * var(--power))}}
@keyframes ab-echoletter-trail {
  44%,58% {translate:calc((40px - var(--hop) * 29px) * var(--power)) calc((-12px + var(--hop) * 9px) * var(--power));opacity:calc(1 - var(--hop) * .2)}
}`}
 ]);
 addFamily('Signals',[
  {id:'chatter',name:'Typing Bubble',label:'Message',tip:'Tap to trade speech bubbles and send a three-dot reply.',duration:1340,easing:'Ease in-out',intensity:82,fill:'#A9E2FF',ink:'#0A3046',
   icon:'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4H3V5zM7 10h.1m4.9 0h.1m4.9 0h.1',
   html:'<i class="chat-box"><b></b><b></b><b></b></i><span>Message</span><i class="chat-answer"></i>',css:`
& .surface {border-radius:24px 24px 24px 5px}
& .chat-box,& .chat-answer {display:flex;align-items:center;justify-content:center;gap:3px;width:32px;height:22px;border-radius:10px 10px 10px 2px;background:var(--ink)}
& .chat-box b {width:4px;height:4px;background:var(--fill);border-radius:50%;--order:0}
& .chat-box b:nth-child(2){--order:1}
& .chat-box b:last-child{--order:2}
& .chat-answer {position:absolute;right:12px;bottom:8px;opacity:0;border-radius:10px 10px 2px 10px}
& .chat-answer:before {content:"";border:solid var(--fill);border-width:0 2px 2px 0;width:5px;height:9px;translate:0 -1px;rotate:45deg}
&.playing .chat-box b {animation:ab-chatter-typing calc(var(--time) * .45) var(--ease) calc(var(--time) * var(--order) / 12)}
&.playing .chat-answer {animation:ab-chatter-reply var(--time) var(--ease)}
&.playing span {animation:ab-chatter-word var(--time) var(--ease)}
@keyframes ab-chatter-typing {35%{translate:0 calc(-6px * var(--power))}70%{translate:0 3px}}
@keyframes ab-chatter-reply {0%,35% {transform:translateY(25px) scale(.1);opacity:0} 55%,78%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(-20px);opacity:0}}
@keyframes ab-chatter-word {55%,78%{translate:-5px calc(-8px * var(--power))}}`},
  {id:'sonar',name:'Radar Sweep',label:'Locate',tip:'Tap to scan the radar and reveal a hidden point.',duration:1380,easing:'Linear',intensity:78,fill:'#143A35',ink:'#98FAD6',
   icon:'M12 12 21 3M21.6 9a10 10 0 1 1-6.5-6.5M16.9 11a5 5 0 1 1-4-4M9 16h.1',
   html:'<i class="scope-disc"><b></b></i><span>Locate</span>',css:`
& .surface{gap:18px;border:1px solid color-mix(in srgb,var(--ink) 40%,transparent);background:radial-gradient(ellipse at 28% 50%,#fff1,transparent 65%),var(--fill)}
& .scope-disc{width:40px;height:40px;border:1px solid;border-radius:50%;position:relative;background:repeating-radial-gradient(circle at center,transparent 0 8px,color-mix(in srgb,var(--ink) 44%,transparent) 8px 9px)}
& .scope-disc:before {position:absolute;content:"";inset:0;border-radius:50%;background:conic-gradient(transparent 70%,var(--ink));opacity:.7}
& .scope-disc b {position:absolute;left:70%;top:64%;width:5px;height:5px;border-radius:50%;background:var(--ink);opacity:.35}
&.playing .scope-disc:before {animation:ab-sonar-turn var(--time) var(--ease)}
&.playing .scope-disc b {animation:ab-sonar-hit var(--time) var(--ease)}
@keyframes ab-sonar-turn {to{transform:rotate(360deg)}}
@keyframes ab-sonar-hit {0%,31%{opacity:0} 36%,59%{opacity:1;scale:calc(1 + var(--power));box-shadow:0 0 7px var(--ink)}}`},
  {id:'routing',name:'Branch Merge',label:'Merge',tip:'Follow two moving commits as they join a single branch.',duration:1260,easing:'Ease in-out',intensity:75,fill:'#272944',ink:'#DED8FF',
   icon:'M6 6v12M6 9q0 4 6 4t6 5M3 4a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
   html:'<svg width="52" height="38" viewBox="0 0 52 38" fill="none" stroke="currentColor" stroke-width="2"><path opacity=".42" d="M5 8h12c12 0 7 11 20 11h10M5 30h12c12 0 7-11 20-11"/><path class="path-up" d="M5 8h12c12 0 7 11 20 11h10"/><path class="path-down" d="M5 30h12c12 0 7-11 20-11h10"/><path stroke-linecap="round" stroke-width="7" d="M5 8h.1M5 30h.1M47 19h.1"/></svg><span>Merge</span>',css:`
& .surface {border-radius:14px;background:var(--fill);border:1px solid color-mix(in srgb,var(--ink) 32%,transparent);font:600 18px ui-monospace,monospace}
& .path-up,& .path-down {stroke-dasharray:7 52;stroke-dashoffset:7;stroke-linecap:round;stroke-width:4;stroke:var(--ink)}
& .path-down {stroke:#73EBC7}
&.playing .path-up,&.playing .path-down {animation:ab-routing-fuse var(--time) var(--ease)}
&.playing span {animation:ab-routing-join var(--time) var(--ease)}
@keyframes ab-routing-fuse {0%{stroke-dashoffset:7}66%,100%{stroke-dashoffset:-51}}
@keyframes ab-routing-join {0%,46%{translate:0}64%{translate:calc(14px * var(--power)) 0;text-shadow:0 0 8px var(--ink)}82%{translate:-2px 0}}`}
 ]);
}
