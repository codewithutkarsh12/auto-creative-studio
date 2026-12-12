// V2 recipes extend the original twelve in their original order.
groups.push('Glass','Depth','Light','Type','Icons','Actions');
catalog.push(
 ['lens','Liquid Glass','Explore','Move across the lens or press to flex the glass.',720,'Spring',70],
 ['frost','Frost Bloom','Unveil','Tap to clear a frosted circle through the glass.',840,'Ease in-out',75],
 ['prism','Prism Shift','Refract','Tilt the highlight with your pointer or tap to split the colors.',760,'Ease out',80],
 ['lift','Shadow Lift','Lift','Hover or tap to lift the button away from its shadow.',520,'Ease out',65],
 ['tilt','Parallax Tilt','Rotate','Move across the surface to tilt it, or tap for a full tilt.',680,'Ease out',80],
 ['hinge','Flip Label','Preview','Hover or tap to flip the face and reveal the reverse side.',720,'Ease in-out',75],
 ['shine','Satin Sweep','Polish','Send a soft band of light across the surface.',750,'Ease in-out',75],
 ['neon','Neon Pulse','Power','Activate to pulse the outer glow twice.',840,'Ease in-out',80],
 ['halo','Echo Rings','Broadcast','Tap to emit two expanding rings from the button.',900,'Ease out',70],
 ['stagger','Letter Wave','Discover','Send a rolling wave through each letter.',890,'Ease in-out',80],
 ['tracking','Type Stretch','Expand','Hover or tap to widen the spacing between letters.',640,'Ease out',80],
 ['scan','Typewriter','Compose','Reveal the label one character at a time.',1100,'Linear',70],
 ['orbit','Orbit','Sync','Tap to spin a satellite around the sync icon.',920,'Ease in-out',80],
 ['bell','Bell Swing','Notify','Activate to swing the notification bell.',760,'Ease out',75],
 ['send','Paper Plane','Send','Tap to launch the plane and bring it back from the left.',860,'Ease out',85],
 ['lock','Lock Toggle','Lock','Toggle the lock and watch the shackle slide into place.',550,'Spring',75],
 ['cart','Add to Cart','Add item','Tap to drop a new item into the basket and update the count.',680,'Ease out',80],
 ['bookmark','Bookmark','Save','Toggle the bookmark to fold the ribbon into place.',600,'Spring',70]
);
const colors = {
 liquid:['#F0EDFF','#1A122F'],press:['#AB9AE8','#150E28'],elastic:['#FFB8D5','#370F25'],
 chase:['#2A2343','#E1D5FF'],ripple:['#A6C5FF','#121831'],split:['#F0EDFF','#1A122F'],
 spot:['#262238','#FAF7FF'],success:['#99E4C5','#082F21'],
 lens:['#44306F','#FFFFFF'],frost:['#385678','#FFFFFF'],prism:['#382D64','#FFFFFF'],
 lift:['#BDD1FF','#192338'],tilt:['#98D7D3','#15292F'],hinge:['#F6BD96','#31172B'],
 shine:['#C9CFFF','#181532'],neon:['#3B2858','#FFF6FF'],halo:['#B4AFFB','#191137'],
 stagger:['#F5C7DD','#380E24'],tracking:['#D8D5FF','#171232'],scan:['#28354C','#D8F2FF'],
 orbit:['#B4EBF5','#092637'],bell:['#FFDA90','#301B08'],send:['#A6C6FF','#152043'],
 lock:['#373552','#F2EDFF'],cart:['#BAE7CF','#102519'],bookmark:['#FFC5AD','#381F16']
};
function defaults([key,,,,duration,easing,intensity]){
 const [fill,ink]=colors[key] || ['#B69AFF','#1C1035'];
 return {duration,easing,intensity,fill,ink,delay:0,curve:[.22,1,.36,1],layer:'',blend:55};
}
function luminance(color){
 const [r,g,b]=color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
   .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
const drawings={
 lens:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M7 11a5 5 0 0 1 5-4',
 frost:'M12 2v20M3 7l18 10M21 7 3 17M9 4l3 3 3-3m-6 16 3-3 3 3M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1',
 prism:'m12 3 10 17H2L12 3Zm0 0v17M2 20l10-6 10 6',
 lift:'M3 16l9 5 9-5M3 11l9 5 9-5M3 6l9 5 9-5-9-4z',
 tilt:'m3 8 15-5 3 13-15 5zM8 11l8-3',
 hinge:'M3 4h7v16H3zM14 4l7 3v10l-7 3z',
 shine:'M11 4q0 8 8 8-8 0-8 9 0-9-9-9 9 0 9-8ZM19 2v5m-2.5-2.5h5',
 neon:'M12 2v10M7 5a9 9 0 1 0 10 0',
 halo:'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 6a8 8 0 0 0 0 12M18 6a8 8 0 0 1 0 12',
 stagger:'M3 15h3V9H3zM10 12h3V4h-3zM17 20h3v-9h-3z',
 tracking:'M3 6v12M21 6v12M7 8h10m-5 0v9',
 scan:'M3 6h10M8 6v12M5 18h6M16 4h4m-2 0v16m-2 0h4',
 orbit:'M20 12a8 8 0 1 1-8-8M18 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM11 12h2',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4l-2 4Zm6 3q2 3 4 0',
 send:'M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 cart:'M2 4h3l3 12h11l3-8H6m3 12h.1m8.9 0h.1',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z'
};
Object.assign(glyphs,drawings);
for(const [id,,label] of catalog.slice(12)) {
  if(!['stagger','tracking','scan','hinge'].includes(id)) inner[id]=glyph(id)+' '+label;
}
inner.stagger=[...'Discover'].map((c,i)=>'<b style="--i:'+i+'">'+c+'</b>').join('');
inner.hinge='<b>Preview</b><b>Details</b>';
inner.scan='<b>Compose</b>';
inner.lock=glyph('lock').replace('M8 10V7','"/><path class="bow" d="M8 10V7').replace('M12 14v3','"/><path d="M12 14v3')+'<span>Lock</span>';
inner.bookmark=glyph('bookmark')+'<span>Save</span>';
inner.cart=glyph('cart')+'Add item <b>0</b>';
hooks.cart=function basket(b){
 let count=0;
 return {run(){
  b.querySelector('b').textContent=String(++count);
  b.nextElementSibling.textContent='Demo cart, '+count+' items';
 }};
};
hooks.lock=function lock(b){return {toggle(on){
 b.querySelector('.surface span').textContent=on?'Locked':'Lock';
}}};
hooks.bookmark=function save(b){return {toggle(on){
 b.querySelector('.surface span').textContent=on?'Saved':'Save';
}}};
hooks.tilt=function tilt(b){
 return {
  point(x,y) {
    b.style.setProperty('--pitch',(0.5-y)*32+'deg');
    b.style.setProperty('--yaw',(x-0.5)*40+'deg');
  },
  leave() {
    b.style.setProperty('--pitch','0deg');
    b.style.setProperty('--yaw','0deg');
  }
 };
};
const glassBase=`
& .surface {
  background: var(--fill);
  border: 1px solid #ffffff70;
  box-shadow: inset 0 2px 3px #fffb, inset 0 -4px 6px #d9d4ff42,
    inset 5px 0 9px #b4cfff45, 0 8px 28px #05001a55;
}
@supports (backdrop-filter: blur(8px)) {
  & .surface {
    background: linear-gradient(168deg,#ffffff34,transparent 54%,#d5d9ff2a),
      color-mix(in srgb, var(--fill) 55%, transparent);
    backdrop-filter: blur(8px) saturate(175%);
    -webkit-backdrop-filter: blur(8px) saturate(175%);
  }
}
& .surface::before {
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;
  border-radius:inherit;
  background: radial-gradient(ellipse at var(--x,24%) var(--y,0%),#fff7,transparent 45%);
}`;
const animate=(name,sel,frames)=>`
&.playing ${sel} { animation: ab-${name} var(--time) var(--ease); }
@keyframes ab-${name} {
  ${frames}
}`;
Object.assign(skins,{
 lens:glassBase+`
& .surface { transition: scale calc(var(--time) * .35) var(--ease); }
&.over .surface { scale:calc(1 + .055 * var(--power)); }
& .surface::after {
  content:""; position:absolute; inset:3px; border-radius:inherit;
  border-top:1px solid #fffb; border-bottom:2px solid #ded5ff55;
  box-shadow:inset 0 0 8px #c7caff55;
}`+animate('lens','.surface',`25% { transform:scale(calc(1 + .14 * var(--power)),calc(1 - .28 * var(--power))); }
  68% { transform:scale(.94,calc(1 + .22 * var(--power))); }`),
 frost:glassBase+`
& .surface::after {
  content:"";position:absolute;inset:0;z-index:-1;
  background: radial-gradient(circle,#efffff6b,#d5fdff08);
  backdrop-filter: blur(18px);
  clip-path:circle(0 at var(--x,50%) var(--y,50%));
}`+animate('frost','.surface::after',`0% {clip-path:circle(135% at var(--x,50%) var(--y,50%));}
  64% {clip-path:circle(calc(48% * (1 - var(--power))) at var(--x,50%) var(--y,50%));}
  100% {clip-path:circle(0 at var(--x,50%) var(--y,50%));}`),
 prism:glassBase+`
& .surface::after { content:""; position:absolute;inset:0;z-index:-1;
  background:linear-gradient(115deg,transparent 25%,#6beeff88,#e68eff88,#ffd19766,transparent 71%);
  background-size:230% 100%; background-position:var(--x,50%) center; opacity:.5; }
`+animate('prism','.surface::after','0% {background-position:100% 0} 48% {opacity:var(--power)} 100% {background-position:0 0}')+
 animate('fringe','.surface','50% {text-shadow:calc(-6px * var(--power)) 0 #75e6ff,calc(6px * var(--power)) 0 #ff8bd2;}'),
 lift:`
& .surface { transition:transform var(--time) var(--ease), box-shadow var(--time); }
&.over .surface { transform:translateY(calc(-12px * var(--power))); box-shadow:0 22px 32px #0009; }`+
 animate('lift','.surface','50% {transform:translateY(calc(-24px * var(--power)));box-shadow:0 32px 30px #000a;}'),
 tilt:`
& .surface { transform:perspective(350px) rotateX(calc(var(--pitch,0deg) * var(--power))) rotateY(calc(var(--yaw,0deg) * var(--power)));
  transition:transform calc(var(--time) * .3) var(--ease); }`+
 animate('tilt','.surface','30% {transform:perspective(330px) rotateY(calc(-30deg * var(--power)))} 72% {transform:perspective(330px) rotateY(calc(24deg * var(--power)))}'),
 hinge:`
& .surface b { position:absolute; backface-visibility:hidden; }
& .surface b+b { transform:rotateX(180deg); }
`+animate('flip','.surface b','42%,62% {transform:perspective(260px) rotateX(-180deg) translateZ(calc(12px * var(--power)));}')+
 animate('back','.surface b+b','42%,62% {transform:perspective(260px) rotateX(0deg) translateZ(calc(12px * var(--power)));}'),
 shine:`
& .surface::after { content:"";position:absolute;inset:-20% 32%;
 background:linear-gradient(90deg, transparent, #fff, transparent);opacity:0; }`+
 animate('satin','.surface::after','from {transform:translateX(-220%) skew(-22deg)} 50% {opacity:var(--power)} to {transform:translateX(220%) skew(-22deg)}'),
 neon:animate('neon','.surface','22%,72% {box-shadow:0 0 calc(45px * var(--power)) #a680ff,inset 0 0 0 2px #e3caff;filter:brightness(1.3)} 48% {box-shadow:0 0 8px #bda0ff}'),
 halo:`
&::before, &::after {content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid var(--fill);opacity:0;pointer-events:none;}`+
 animate('echo','::before','5%{opacity:.8} 75%,100% {transform:scale(calc(1 + .45 * var(--power)),calc(1 + 1.4 * var(--power)));opacity:0;}').replace(' ::before','::before')+
 animate('echo2','::after','22%{transform:scale(1);opacity:0} 30%{opacity:.8} to{transform:scale(calc(1 + .38 * var(--power)),calc(1 + 1.2 * var(--power)));opacity:0;}').replace(' ::after','::after'),
 stagger:`
& .surface {gap:0}
&.playing b {animation:ab-letters calc(var(--time) * .5) var(--ease) calc(var(--i) * var(--time) / 14);}
@keyframes ab-letters {50%{transform:translateY(calc(-16px * var(--power)));}}`,
 tracking:animate('wide','.surface','48%,65% {letter-spacing:calc(var(--power) * 10px);}'),
 scan:`
& .surface b {font-family:monospace;padding-right:4px;}
&.playing .surface b { border-right:2px solid; }
`+animate('typing','.surface b','from {clip-path:inset(0 100% 0 0);opacity:calc(1 - var(--power))} to {clip-path:inset(0 0 0 0)}').replace('var(--ease)','steps(7)')+
 animate('scan-light','.surface','50% {filter:brightness(calc(1 + .28 * var(--power)))}'),
 orbit:animate('orbit','svg','50% {scale:calc(1 + .45 * var(--power));} to {transform:rotate(360deg)}'),
 bell:'& svg {transform-origin:50% 15%;}'+animate('ring','svg','15%,48% {transform:rotate(calc(36deg * var(--power)))} 32%,65% {transform:rotate(calc(-36deg * var(--power)))} 82% {transform:rotate(10deg)}'),
 send:animate('plane','svg','42% {transform:translate(calc(96px * var(--power)),-46px);opacity:0} 43% {transform:translate(-48px,36px);opacity:0} 85% {transform:translate(0);opacity:1}'),
 lock:`
& svg {overflow:visible}
& .bow { transform:translateY(-2px) rotate(-20deg); transform-origin:8px 10px;transition:transform var(--time) var(--ease); }
&[aria-pressed=true] .bow { transform:none; }`+
 animate('lock','svg','32% {transform:translateY(calc(8px * var(--power)))}'),
 cart:`
& .surface b {background:var(--ink);color:var(--fill);min-width:28px;border-radius:18px;font-size:15px;padding:4px;}
`+animate('cart','.surface b','0% {transform:translateY(calc(-46px * var(--power)));opacity:0} 56% {transform:translateY(4px)}')+
 animate('basket','svg','55% {transform:translateY(calc(8px * var(--power))) rotate(-8deg)}'),
 bookmark:'&[aria-pressed=true] svg {fill:currentColor;}'+animate('fold','svg','35% {transform:scaleX(.1) translateY(calc(12px * var(--power)));} 72% {transform:scale(1.2,1.4)}')
});
// The second motion runs on the outer button, separate from the face.
const layers={
 lift:['Shadow Lift','50% { transform: translateY(calc(-22px * var(--blend))); }'],
 tilt:['Parallax Tilt','35% { transform:perspective(360px) rotateY(calc(-28deg * var(--blend))); } 70% { transform:perspective(360px) rotateY(calc(22deg * var(--blend))); }'],
 neon:['Neon Pulse','25%,75% {filter:drop-shadow(0 0 calc(18px * var(--blend)) var(--fill)) brightness(calc(1 + .26 * var(--blend)));} 50%{filter:none;}'],
 elastic:['Elastic','30% {transform:scale(calc(1 + .18 * var(--blend)),calc(1 - .25 * var(--blend)));} 65% {transform:scale(calc(1 - .12 * var(--blend)),calc(1 + .18 * var(--blend)));}'],
 press:['3D Press','35%,50% { transform:translateY(calc(10px * var(--blend))) scale(calc(1 - .08 * var(--blend)));filter:brightness(calc(1 - .09 * var(--blend)));}'],
 magnetic:['Magnetic','40% { transform: translate(calc(26px * var(--blend)), calc(-10px * var(--blend))) rotate(calc(5deg * var(--blend))); }']
};
function mixStyle(key,layer){
 if(!Object.hasOwn(layers,layer) || key===layer)return '';
 return `&.playing { animation:ab-layer-${layer} var(--time) var(--ease); }
@keyframes ab-layer-${layer} { ${layers[layer][1]} }`;
}
