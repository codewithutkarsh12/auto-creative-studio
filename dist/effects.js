// A single recipe produces the preview and the standalone snippet.
const catalog = [
  ['magnetic','Magnetic','Explore','Move across the button to feel the magnetic pull.',450,'Ease out',65],
  ['liquid','Liquid Fill','Get started','Hover or tap to fill the button from the bottom up.',600,'Ease in-out',80],
  ['press','3D Press','Press','Press and hold to push the raised button down.',300,'Ease out',75],
  ['morph','Morphing','Subscribe','Activate to reshape the button and change its state.',480,'Ease in-out',75],
  ['elastic','Elastic','Like','Tap to stretch the button and toggle the heart.',640,'Spring',70],
  ['chase','Border Chase','Learn more','Hover or tap to trace the edge with a single beam.',900,'Linear',75],
  ['roll','Text Roll','Discover','Hover or tap to roll in a second label.',450,'Ease out',70],
  ['ripple','Ripple','Tap','Tap anywhere on the button to send out a ripple.',680,'Ease out',75],
  ['split','Split Reveal','View Details','Hover or tap to reveal an icon between the words.',420,'Ease out',80],
  ['spot','Spotlight','Explore','Move or tap to cast a light beneath your pointer.',550,'Ease out',80],
  ['progress','Progress Morph','Download','Activate to simulate a download from start to finish.',1800,'Ease in-out',75],
  ['success','Success Transition','Submit','Activate to switch between submit and complete.',520,'Spring',70]
];
const groups = ['Hover','Motion','Reveal','Feedback'];
const curves = {
  'Ease out':['cubic-bezier(0.22, 1, 0.36, 1)','M2 16C5 2 10 2 20 2'],
  'Ease in':['cubic-bezier(0.64, 0, 0.78, 0)','M2 16C11 16 17 16 20 2'],
  'Ease in-out':['cubic-bezier(0.65, 0, 0.35, 1)','M2 16C14 16 8 2 20 2'],
  'Linear':['linear','M2 16L20 2'],
  'Spring':['cubic-bezier(0.34, 1.56, 0.64, 1)','M2 16C9 -5 10 6 20 4']
};
const glyphs = {
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-6-4-2.4 5.6L8 16l2.4-5.6L16 8Z',
  check:'M4 12.5 9.5 18 20 6',
  plus:'M12 5v14M5 12h14',
  heart:'M20.7 5.9c-2.4-2.6-6.1-2.3-8.7.5-2.6-2.8-6.3-3.1-8.7-.5C.2 9.4 2 13.5 5.6 16.6L12 22l6.4-5.4c3.6-3.1 5.4-7.2 2.3-10.7Z',
  eye:'M2 12c6-10 14-10 20 0C16 22 8 22 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  tray:'M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5M7 9l5 5 5-5M12 14V3',
  tap:'M8.6 11.2V4a2 2 0 0 1 4 0v6-1a2 2 0 0 1 4 0v2-1a2 2 0 0 1 4 0v5c0 4-3 7-7 7-3 0-4.8-.7-6.6-3L3 13q-1-4 3-3l2.6 3Z'
};
function glyph(id){
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">
    <path d="${glyphs[id]}"/>
  </svg>`;
}
const inner = {
  magnetic:'Explore '+glyph('explore'),
  press:glyph('tap')+' Press',
  elastic:'<span>Like</span> '+glyph('heart'),
  morph:'<span>Subscribe</span> <b>'+glyph('plus')+'</b>',
  chase:`Learn more
  <svg class="beam" viewBox="0 0 220 66" aria-hidden="true">
    <rect x="2" y="2" width="216" height="62" rx="31"
      pathLength="100" fill="none" stroke="currentColor"/>
  </svg>`,
  roll:'<span class="slot"><b>Discover</b><b>Explore</b></span>',
  split:'<span>View</span>'+glyph('eye')+'<span>Details</span>',
  spot:'Explore '+glyph('explore'),
  progress:'<span class="label">'+glyph('tray')+' Download</span>\n  <i class="meter"><b></b></i>',
  success:'<b>'+glyph('check')+'</b> <span>Submit</span>'
};

const skins = {
  magnetic:`
& .surface {
  translate: var(--mx, 0px) var(--my, 0px);
  transition: translate calc(var(--time) * .42) var(--ease);
}
&.playing .surface {
  animation: ab-pull var(--time) var(--ease);
}
@keyframes ab-pull {
  40% { transform: translate(calc(var(--power) * 23px),
           calc(var(--power) * -12px)) rotate(calc(var(--power) * 4deg)); }
}`,
  liquid:`
& .surface::before {
  content: "";
  position: absolute;
  inset: -60% -30% 0;
  background: linear-gradient(165deg, var(--light), color-mix(in srgb, var(--light) 58%, transparent));
  border-radius: 48% 52% 0 0;
  transform: translateY(145%) rotate(calc(-20deg * var(--power)));
  transition: transform var(--time) var(--ease);
  z-index: -1;
}
&.over .surface::before { transform: translateY(0); }
&.playing .surface::before {
  animation: ab-fill var(--time) var(--ease);
}
@keyframes ab-fill {
  from { transform: translateY(145%) rotate(calc(-20deg * var(--power))); }
  45%, 65% { transform: translateY(0); }
}`,
  press:`
& .surface {
  --depth: calc(4px + var(--power) * 10px);
  box-shadow: inset 0 2px 2px #fffa, 0 var(--depth) 0
    color-mix(in srgb, var(--fill), #190935 55%),
    0 18px 24px #0006;
  transition: transform calc(var(--time) / 3) var(--ease),
    box-shadow calc(var(--time) / 3) var(--ease);
}
&:active .surface {
  transform: translateY(var(--depth));
  box-shadow: inset 0 3px 8px #0003;
}
&.playing .surface { animation: ab-press var(--time) var(--ease); }
@keyframes ab-press {
  35%, 52% { transform: translateY(var(--depth));
    box-shadow: inset 0 3px 8px #0003; }
}`,
  morph:`
& .surface {
  transition: width var(--time) var(--ease),
    border-radius var(--time) var(--ease);
}
& .surface b {
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--ink);
  color: var(--fill);
  width: 32px;
  height: 32px;
  transition: transform var(--time) var(--ease);
}
&[aria-pressed=true] .surface {
  width: calc(220px - 28px * var(--power));
  border-radius: calc(33px - 26px * var(--power));
}
&[aria-pressed=true] b { transform: scale(calc(1 - .22 * var(--power))); }
&[aria-pressed=true] b svg { stroke-width: 2.5; }`,
  elastic:`
&[aria-pressed=true] svg { fill: currentColor; }
&.playing .surface { animation: ab-elastic var(--time) var(--ease); }
@keyframes ab-elastic {
  25% { transform: scale(calc(1 + .20 * var(--power)),calc(1 - .28 * var(--power))); }
  55% { transform: scale(calc(1 - .16 * var(--power)),calc(1 + .2 * var(--power))); }
  80% { transform: scale(calc(1 + .06 * var(--power)),calc(1 - .06 * var(--power))); }
}`,
  chase:`
& .beam {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  stroke-width: calc(1px + 3px * var(--power));
  stroke-linecap: round;
  stroke-dasharray: 21 79;
  opacity: 0;
}
&.playing .beam { animation: ab-trace var(--time) var(--ease); }
@keyframes ab-trace {
  10%, 85% { opacity: 1; }
  to { stroke-dashoffset: -100; }
}`,
  roll:`
& .slot { display: block; height: 1.5em; overflow: hidden; }
& .slot b {
  display: block;
  line-height: 1.5;
  transition: transform var(--time) var(--ease), opacity var(--time);
}
& .slot b:last-child { opacity: 0; }
&.over .slot b { transform: translateY(-100%); opacity: 0; }
&.over .slot b:last-child { opacity: 1; }
&.playing .slot b { animation: ab-roll var(--time) var(--ease); }
&.playing .slot b:last-child { animation-name: ab-enter; }
@keyframes ab-roll {
  from { transform: translateY(0); opacity: 1; }
  42%, 66% { transform: translateY(-100%) skewX(calc(var(--power) * 30deg)); opacity: 0; }
}
@keyframes ab-enter {
  from { transform: translateY(0) skewX(calc(var(--power) * -40deg)); opacity: 0; }
  42%, 66% { transform: translateY(-100%); opacity: 1; }
}`,
  ripple:`
& .surface::before {
  content: "";
  position: absolute;
  top: var(--y,50%);
  left: var(--x,50%);
  width: 480px;
  height: 480px;
  background: var(--ink);
  border-radius: 50%;
  transform: translate(-50%,-50%) scale(0);
  z-index: -1;
}
&.playing .surface::before {
  animation: ab-ripple var(--time) var(--ease);
}
@keyframes ab-ripple {
  from { opacity: calc(.1 + var(--power) * .44); }
  to { opacity: 0; transform: translate(-50%,-50%) scale(1); }
}`,
  split:`
& .surface { gap: 0; }
& svg {
  width: 6px;
  opacity: 0;
  transition: width var(--time) var(--ease), opacity var(--time);
}
&.over svg { width: calc(26px + var(--power) * 36px); opacity: 1; }
&.playing svg { animation: ab-split var(--time) var(--ease); }
@keyframes ab-split {
  from { width: 6px; opacity: 0; }
  45%, 65% { width: calc(26px + var(--power) * 36px); opacity: 1; }
}`,
  spot:`
& .surface::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0;
  z-index: -1;
  background: radial-gradient(circle at var(--x,50%) var(--y,50%),
    var(--light), transparent calc(24px + var(--power) * 84px));
  transition: opacity var(--time) var(--ease);
}
&.over .surface::before { opacity: .86; }
&.playing .surface::before {
  animation: ab-light var(--time) var(--ease);
}
@keyframes ab-light {
  from { opacity: 0; transform: scale(.6); }
  50%, 75% { opacity: 1; transform: scale(1.2); }
}`,
  progress:`
& .label { display: flex; align-items: center; gap: 10px; }
& .meter {
  height: 5px;
  width: 72%;
  border-radius: 9px;
  background: color-mix(in srgb,var(--ink) 20%,transparent);
  overflow: hidden;
  display: none;
}
& .meter b {
  display: block;
  height: 100%;
  background: var(--ink);
  transform-origin: left;
}
&[aria-busy=true] .surface {
  flex-direction: column;
  gap: 7px;
  font-size: 15px;
  border-radius: calc(33px - var(--power) * 18px);
  transition: border-radius calc(var(--time) / 4) var(--ease);
}
&[aria-busy=true] .meter { display: block; }`,
  success:`
& .surface b {
  display: none;
  background: var(--ink);
  color: var(--fill);
  padding: 4px;
  border-radius: 50%;
}
&[aria-pressed=true] b { display: flex; }
&.playing .surface { animation: ab-done var(--time) var(--ease); }
&.playing b { animation: ab-check var(--time) var(--ease); }
@keyframes ab-done {
  35% { transform: scale(calc(1 - var(--power) * .16)); }
  70% { transform: scale(calc(1 + var(--power) * .09)); }
}
@keyframes ab-check {
  from { transform: scale(0) rotate(calc(var(--power) * -120deg)); }
}`
};

// Only the selected hook is serialized. It has no dependency on the lab UI.
const hooks = {
  magnetic: function magnet(b) {
    function pull(x,y) {
      const force = +b.style.getPropertyValue('--power');
      b.style.setProperty('--mx', (x * force * 35) + 'px');
      b.style.setProperty('--my', (y * force * 20) + 'px');
    }
    return {
      point(x,y) { pull(x * 2 - 1, y * 2 - 1); },
      leave() { pull(0,0); }
    };
  },
  elastic: function like(b) {
    return { toggle(on) {
      b.querySelector('.surface span').textContent = on ? 'Liked' : 'Like';
    }};
  },
  morph: function subscribe(b) {
    const path = b.querySelector('path');
    const initial = path.getAttribute('d');
    return { toggle(on) {
      b.querySelector('.surface span').textContent = on ? 'Subscribed' : 'Subscribe';
      path.setAttribute('d', on ? 'M4 12.5 9.5 18 20 6' : initial);
    }};
  },
  success: function complete(b) {
    return { toggle(on) {
      b.querySelector('.surface span').textContent = on ? 'Complete' : 'Submit';
    }};
  },
  progress: function downloadDemo(b) {
    const label = b.querySelector('.label');
    const bar = b.querySelector('.meter b');
    let frame, fill;
    function cancel() {
      cancelAnimationFrame(frame);
      fill?.cancel();
      b.removeAttribute('aria-busy');
    }
    function finish() {
      cancel();
      label.textContent = '✓ Downloaded';
      b.nextElementSibling.textContent = 'Demo download complete';
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!fill || fill.playState === 'idle') return;
      if (fill.playState === 'finished') return finish();
      const t = fill.effect.getComputedTiming().progress || 0;
      const text = 'Downloading ' + Math.max(0, Math.min(99, Math.round(t*100))) + '%';
      if (label.textContent !== text) label.textContent = text;
      if (fill.playState === 'running') frame = requestAnimationFrame(refresh);
    }
    return {
      cancel, finish, refresh,
      run(reduced, duration) {
        cancel();
        if (reduced) return finish();
        b.setAttribute('aria-busy', 'true');
        // This simulates progress. Use real transfer events in production.
        fill = bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
          { duration, easing:b.style.getPropertyValue('--ease'), fill:'forwards' });
        refresh();
      }
    };
  }
};

function connect(b, hook, onStart) {
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => pref.matches || b.hasAttribute('data-quiet')
    || Number(b.style.getPropertyValue('--power')) === 0;
  const duration = parseInt(b.style.getPropertyValue('--time'),10);
  const delay = parseInt(b.style.getPropertyValue('--delay'),10) || 0;
  const events = new AbortController();
  const fx = hook ? hook(b) : {};
  const face = b.querySelector('.surface');
  const listen = (name,handler) => b.addEventListener(name,handler,{signal:events.signal});
  let timer, clock, tracks = [];
  function leave() {
    b.classList.remove('over');
    fx.leave?.();
  }
  function stop() {
    clearTimeout(timer);
    for(const a of tracks) a.cancel();
    tracks=[];
    if(clock) clock.onfinish=null;
    b.classList.remove('playing','flash');
    fx.cancel?.();
  }
  function point(e) {
    if (quiet()) return;
    const box=b.getBoundingClientRect();
    const x=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width));
    const y=Math.max(0,Math.min(1,(e.clientY-box.top)/box.height));
    b.style.setProperty('--x',x*100+'%');
    b.style.setProperty('--y',y*100+'%');
    fx.point?.(x,y);
  }
  function play(activate) {
    stop();
    void face.offsetWidth;
    if (activate && fx.toggle) {
      const on=b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed',String(on));
      fx.toggle(on);
    }
    const reduced=quiet();
    b.classList.add(reduced?'flash':'playing');
    if(activate) fx.run?.(reduced,duration);
    if(reduced) {
      timer=setTimeout(()=>b.classList.remove('flash'),240);
      onStart?.(null);
      return;
    }
    // One clock drives all face, icon and overlay animations, including stagger.
    clock=b.animate([{},{}],{duration});
    tracks=b.getAnimations({subtree:true});
    if(delay) for(const a of tracks) {
      a.effect.updateTiming({delay:delay+a.effect.getTiming().delay,fill:'backwards'});
    }
    clock.onfinish=()=>{
      if(b.hasAttribute('aria-busy')) fx.finish?.();
      b.classList.remove('playing');
    };
    onStart?.({clock,tracks,total:duration+delay,refresh:fx.refresh});
  }
  listen('pointerenter',e=>{
    if(e.pointerType!=='mouse'||quiet())return;
    point(e);
    b.classList.add('over');
    if(b.hasAttribute('data-trace')) play(false);
  });
  listen('pointermove',point);
  listen('pointerdown',point);
  listen('pointerleave',leave);
  listen('pointercancel',leave);
  listen('click',e=>{
    if(!e.detail) {
      b.style.setProperty('--x','50%');
      b.style.setProperty('--y','50%');
    }
    play(true);
  });
  function change(){
    if(!quiet())return;
    if(b.hasAttribute('aria-busy'))fx.finish?.();
    leave();stop();onStart?.(null);
  }
  pref.addEventListener('change',change,{signal:events.signal});
  return ()=>{events.abort();leave();stop();};
}


function build(index, state, forceQuiet) {
  const [key, name, label] = catalog[index];
  const cls = 'auto-' + key;
  const power = state.intensity / 100;
  const toggle = ['morph','elastic','success','lock','bookmark'].includes(key);
  const muted = forceQuiet || !power;
  const dark = luminance(state.ink) > luminance(state.fill);
  const tint = key === 'spot' ? (dark ? '#9372ff' : '#fffffff0') :
    (dark ? '#7562c9' : '#a88aff');
  const light = ['liquid','spot'].includes(key) ? '\n  --light: '+tint+';' : '';
  const css = `
& {${light}
  width: 220px;
  height: 66px;
  display: grid;
  grid-template: 100% / 100%;
  place-items: center;
  position: relative;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--ink);
  cursor: pointer;
  font: 600 19px/1.25 system-ui, sans-serif;
  box-sizing: border-box;
  white-space: nowrap;
  letter-spacing: -0.035em;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  border-radius: 40px;
}
&:focus-visible {
  outline: 3px solid var(--fill);
  outline-offset: 7px;
  box-shadow: 0 0 0 7px var(--ink);
}
& .surface {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 100%;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 40px;
  background: linear-gradient(180deg, #ffffff42, transparent 62%, #26006019), var(--fill);
  box-shadow: inset 0 1px 1px #ffffffb8,
    inset 0 -2px 3px #2d0b6055,
    0 3px 0 color-mix(in srgb, var(--fill), #1c093b 43%),
    0 14px 25px #07021355,
    0 0 48px color-mix(in srgb, var(--fill) 32%, transparent);
  pointer-events: none;
  user-select: none;
}
&.flash .surface { outline: 3px solid var(--ink); outline-offset: -6px; }
${skins[key]}
${mixStyle(key,state.layer)}
&[data-quiet], &[data-quiet]::before, &[data-quiet]::after, &[data-quiet] .surface, &[data-quiet] .surface *,
&[data-quiet] .surface::before {
  animation: none !important;
  transition: none !important;
}
&[data-quiet]:active .surface { transform: none; }
@media (prefers-reduced-motion: reduce) {
  &, &::before, &::after, & .surface, & .surface *, & .surface::before {
    animation: none !important;
    transition: none !important;
  }
  &:active .surface { transform: none; }
}`.trim().replaceAll('&','.'+cls);
  const extras = (toggle ? ' aria-pressed="false"' : '') +
    (['chase','lens','frost','prism','hinge','shine','tracking','stagger'].includes(key) ? ' data-trace' : '') + (muted ? ' data-quiet' : '');
  const html = `<button type="button" class="${cls}"
  aria-label="${label} · ${name}"${extras}
  style="--time: ${state.duration}ms;
         --ease: ${state.easing==='Custom'?'cubic-bezier('+state.curve.join(', ')+')':curves[state.easing][0]};
         --delay: ${state.delay||0}ms;
         --blend: ${(state.blend??55)/100};
         --power: ${power};
         --fill: ${state.fill};
         --ink: ${state.ink};">
  <span class="surface" aria-hidden="true">
    ${inner[key] || label}
  </span>
</button>` + (['progress','cart'].includes(key) ? `
<span role="status" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden"></span>` : '');
  const hook = hooks[key];
  const js = `(${connect.toString()})(document.querySelector('.${cls}')${hook ? ', '+hook.toString() : ''});`;
  const parts = { HTML:html, CSS:css, JS:js,
    All: [html, '<style>', css, '</style>', '<script>', js, '</script>'].join('\n') };
  return {hook, parts:formats(key,cls,parts,hook)};

}
