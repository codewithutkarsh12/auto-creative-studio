{
  // Flatten each illustration to the small HTML vocabulary shared by all exports.
  const art = (name, w, h, body) =>
    `<svg class="mat-${name}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const path = (name, d, fill = 'none') =>
    `<path class="mat-${name}" d="${d}" fill="${fill}"/>`;
  const paper = `
& .surface {
  border-radius: 12px;
  background: linear-gradient(160deg, #fff3, transparent 65%), var(--fill);
  box-shadow: inset 0 1px 0 #fff7, 0 3px color-mix(in srgb, var(--fill) 70%, #000), 0 10px 22px #0003;
}`;
  const seam = `
& .surface {
  border-radius: 21px;
  background: var(--fill);
  box-shadow: inset 0 2px 3px #fff4, inset 0 -3px 4px #0002, 0 9px 20px #0003;
}
& .surface::before {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1.5px dashed var(--ink);
  border-radius: 16px;
  opacity: .4;
}`;
  const panel = `
& .surface {
  border-radius: 16px;
  background: linear-gradient(#fff2, transparent 45%, #0001), var(--fill);
  box-shadow: inset 0 2px 1px #fff6, inset 0 -2px 1px #0003, 0 3px color-mix(in srgb, var(--fill) 58%, #000), 0 10px 22px #0004;
}`;

  addFamily('Origami', [
    {
      id:'dogear', name:'Corner Peel', label:'Peel back',
      tip:'Tap to curl the corner of the sheet and let it settle.',
      duration:860, easing:'Ease in-out', intensity:82, fill:'#FFE995', ink:'#463010',
      icon:'M4 3h10l6 6v12H4ZM14 3v6h6M8 13h8M8 17h5',
      html:'<span>Peel back</span><i class="mat-corner"></i>',
      css:paper+`
& .surface {
  border-top-right-radius: 0;
  clip-path: polygon(-10% -10%, calc(100% - 32.6px) -10%, 110% 48px, 110% 135%, -10% 135%);
}
& .mat-corner {
  position: absolute;
  right: 0;
  top: 0;
  width: 26px;
  height: 26px;
  transform-origin: right top;
  border-bottom-left-radius: 4px;
  background: linear-gradient(45deg, var(--fill), color-mix(in srgb, var(--ink) 28%, var(--fill)) 49%, var(--fill));
  box-shadow: -2px 3px 4px #0003;
}
&.playing .surface { animation: ab-dogear-cut var(--time) var(--ease); }
&.playing .mat-corner { animation: ab-dogear-curl var(--time) var(--ease); }
&.playing .surface span { animation: ab-dogear-shift var(--time) var(--ease); }
@keyframes ab-dogear-cut {
  40%, 55% { clip-path: polygon(-10% -10%, calc(100% - 32.6px - 54px * var(--power)) -10%,
    110% calc(48px + 54px * var(--power)), 110% 135%, -10% 135%); }
}
@keyframes ab-dogear-curl {
  40%, 55% { transform: scale(calc(1 + 2.077 * var(--power))); }
}
@keyframes ab-dogear-shift {
  40%, 55% { transform: translateX(calc(-12px * var(--power))); }
}`
    },
    {
      id:'pleats', name:'Fan Fold', label:'Unfold',
      tip:'Tap to spread the paper fan around its central pin.',
      duration:990, easing:'Ease in-out', intensity:90, fill:'#FFB39E', ink:'#522330',
      icon:'M11 20 2 10l4-3 4 5-1-9h6l-1 9 4-5 4 3-9 10zM12 17v.2',
      html:'<i class="mat-fan">'+[-2,-1,0,1,2].map(i =>
        `<i class="mat-leaf" style="--n:${i}"></i>`).join('')+'</i><span>Unfold</span>',
      css:paper+`
& .surface { gap: 20px; }
& .mat-fan { width: 32px; height: 32px; position: relative; }
& .mat-leaf {
  position: absolute;
  inset: 1px 9px 0;
  transform: rotate(calc(12deg * var(--n)));
  transform-origin: 50% 90%;
  clip-path: polygon(0 0, 100% 0, 64% 100%, 36% 100%);
  background: linear-gradient(90deg, #fff4 50%, transparent 50%), var(--ink);
}
& .mat-leaf:nth-child(even) { background: color-mix(in srgb, var(--ink) 65%, var(--fill)); }
& .mat-fan::after {
  content: "";
  position: absolute;
  inset: auto 14px 1px;
  height: 4px;
  border-radius: 50%;
  background: #ffda77;
  box-shadow: 0 0 0 2px var(--ink);
}
&.playing .mat-leaf { animation: ab-pleats-spread var(--time) var(--ease); }
@keyframes ab-pleats-spread {
  15% { transform: rotate(calc((12deg - 10deg * var(--power)) * var(--n))); }
  50%, 67% { transform: rotate(calc((12deg + 25deg * var(--power)) * var(--n))); }
}`
    },
    {
      id:'parcel', name:'Box Flaps', label:'Unpack',
      tip:'Tap to unfold both flaps and lift the insert out of the box.',
      duration:1050, easing:'Ease out', intensity:85, fill:'#C0E2F8', ink:'#152F52',
      icon:'M4 10v7l8 4 8-4v-7M4 8l8-4 8 4-8 4zM12 12v9M4 8 2 5m18 3 2-3',
      html:art('box',46,48,
        path('insert','M17 26V13H29V26Z','var(--fill)')+
        path('mark','M21 17H25')+
        path('base','M10 20H36V38H10Z','var(--fill)')+
        path('tape','M20 20V27L23 25L26 27V20','currentColor')+
        path('lid-a','M10 20L14 15H23V20Z','var(--fill)')+
        path('lid-b','M36 20L32 15H23V20Z','var(--fill)'))+'<span>Unpack</span>',
      css:paper+`
& .surface { gap: 7px; }
& .mat-insert, & .mat-mark { transform: translateY(10px); }
& .mat-lid-a { --turn: -151deg; transform-origin: 10px 20px; }
& .mat-lid-b { --turn: 151deg; transform-origin: 36px 20px; }
&.playing .mat-lid-a, &.playing .mat-lid-b { animation: ab-parcel-open var(--time) var(--ease); }
&.playing .mat-insert, &.playing .mat-mark { animation: ab-parcel-lift var(--time) var(--ease); }
@keyframes ab-parcel-open {
  30%, 78% { transform: rotate(calc(var(--turn) * var(--power))); }
}
@keyframes ab-parcel-lift {
  20% { transform: translateY(10px); }
  48%, 58% { transform: translateY(calc(10px - 19px * var(--power))); }
  76% { transform: translateY(10px); }
}`
    }
  ]);

  addFamily('Tailoring', [
    {
      id:'zipper', name:'Zip Pull', label:'Zip up',
      tip:'Tap to draw the pull across the teeth and unzip them again.',
      duration:1180, easing:'Ease in-out', intensity:90, fill:'#28436C', ink:'#FFF1CB',
      icon:'M8 2h4v3h4v3h-4v3H8M9 11h6l2 10H7zM12 15v2',
      html:'<span>Zip up</span><i class="mat-track"><i class="mat-teeth"></i><b class="mat-pull"></b></i>',
      css:seam+`
& .surface span { transform: translateY(-9px); }
& .mat-track {
  position: absolute;
  top: 44px;
  width: 158px;
  height: 6px;
  border-block: 2px dashed color-mix(in srgb, var(--ink) 45%, transparent);
  box-sizing: border-box;
  background: #0003;
}
& .mat-teeth {
  position: absolute;
  top: -2px;
  width: 12%;
  left: 0;
  height: 6px;
  background: repeating-linear-gradient(90deg, var(--ink) 0 3px, transparent 3px 5px), var(--fill);
}
& .mat-pull {
  position: absolute;
  left: 12%;
  top: -5px;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  border-radius: 3px;
  background: var(--ink);
  box-shadow: 0 2px 3px #0005;
}
& .mat-pull::after {
  content: "";
  position: absolute;
  box-sizing: content-box;
  left: 5px;
  top: 2px;
  width: 14px;
  height: 4px;
  background: var(--fill);
  border: 2px solid var(--ink);
  border-radius: 3px;
  transform-origin: 0 50%;
  transform: rotate(-40deg);
}
&.playing .mat-teeth { animation: ab-zipper-join var(--time) var(--ease); }
&.playing .mat-pull { animation: ab-zipper-glide var(--time) var(--ease); }
&.playing .mat-pull::after { animation: ab-zipper-pivot var(--time) var(--ease); }
@keyframes ab-zipper-join {
  8%, 95% { width: 12%; }
  46%, 57% { width: calc(12% + 79% * var(--power)); }
}
@keyframes ab-zipper-glide {
  8%, 95% { left: 12%; }
  46%, 57% { left: calc(12% + 79% * var(--power)); }
}
@keyframes ab-zipper-pivot {
  10%, 44% { transform: rotate(-12deg); }
  60%, 93% { transform: rotate(-168deg); }
}`
    },
    {
      id:'mend', name:'Cross Stitch', label:'Mend',
      tip:'Tap to lace the patches together with three stitches on each side.',
      duration:1120, easing:'Ease in-out', intensity:88, fill:'#FFD3D8', ink:'#70213B',
      icon:'M4 4l6 6M10 4l-6 6M14 14l6 6M20 14l-6 6M14 4l6 6M20 4l-6 6',
      html:['a','b'].map((side,i) => (i ? '<span>Mend</span>' : '')+
        art('stitch-'+side,28,40,
          path('holes',[4,14,26,36].map(y=>'M8 '+y+'h.1M20 '+y+'h.1').join(''))+
          path('thread','M8 4L20 14M8 14L20 26M8 26L20 36')+
          path('cross','M8 36L20 26M8 26L20 14M8 14L20 4'))).join(''),
      css:seam+`
& .surface { gap: 18px; }
& .mat-holes { stroke-width: 4px; opacity: .7; }
& .mat-thread, & .mat-cross { stroke-width: 2.5px; clip-path: inset(0); }
& .mat-stitch-b { transform: scaleX(-1); }
&.playing .mat-thread { animation: ab-mend-sew var(--time) var(--ease); }
&.playing .mat-cross { animation: ab-mend-lace var(--time) var(--ease); }
&.playing .surface span { animation: ab-mend-cinch var(--time) var(--ease); }
@keyframes ab-mend-sew {
  24%, 34% { clip-path: inset(calc(45px * var(--power)) 0 0); }
  63% { clip-path: inset(0); }
}
@keyframes ab-mend-lace {
  17%, 61% { clip-path: inset(0 0 calc(45px * var(--power))); }
  90% { clip-path: inset(0); }
}
@keyframes ab-mend-cinch {
  36% { transform: scaleX(calc(1 + .18 * var(--power))); }
  85% { transform: scaleX(calc(1 - .12 * var(--power))); }
}`
    },
    {
      id:'bowtie', name:'Ribbon Knot', label:'Tie bow',
      tip:'Tap to pull both tails tight and spring the loops back into shape.',
      duration:910, easing:'Ease in-out', intensity:80, fill:'#614063', ink:'#FFE1E7',
      icon:'M10 10Q2 1 2 10T10 14M14 10Q22 1 22 10T14 14M10 10H14V14H10ZM11 14L7 21M13 14L17 21',
      html:art('bow',48,46,
        path('tail-a','M23 19Q19 28 10 32L15 33L16 38Q23 30 24 20Z','currentColor')+
        path('tail-b','M25 19Q29 28 38 32L33 33L32 38Q25 30 24 20Z','currentColor')+
        path('loop','M22 17Q8 2 6 13Q2 32 22 21M26 17Q40 2 42 13Q46 32 26 21')+
        path('knot','M20 15H28V23H20Z','currentColor'))+'<span>Tie bow</span>',
      css:seam+`
& .surface { gap: 8px; }
& .mat-bow path { transform-origin: 24px 19px; }
& .mat-tail-a { --swing: 22deg; }
& .mat-tail-b { --swing: -22deg; }
&.playing .mat-tail-a, &.playing .mat-tail-b { animation: ab-bowtie-tug var(--time) var(--ease); }
&.playing .mat-loop { animation: ab-bowtie-loops var(--time) var(--ease); }
&.playing .mat-knot { animation: ab-bowtie-knot var(--time) var(--ease); }
@keyframes ab-bowtie-tug {
  36% { transform: rotate(calc(var(--swing) * var(--power))) scale(1.21); }
  70% { transform: rotate(calc(var(--swing) * -.55 * var(--power))); }
}
@keyframes ab-bowtie-loops {
  36% { transform: scale(calc(1 - .52 * var(--power)),.7); }
  66% { transform: scale(1.11,1.2); }
}
@keyframes ab-bowtie-knot {
  36% { transform: scale(1.42) rotate(16deg); }
  65% { transform: rotate(-9deg); }
}`
    }
  ]);

  // Matched pitch radii and opposite rotation keep the 10 and 7 tooth gears in mesh.
  const cog = (x, y, teeth, phase) => {
    const pitch = teeth * 1.35;
    const points = [];
    for (let i = 0; i < teeth; i++) {
      for (const [offset, depth] of [[-.34,-1.7],[-.16,1.3],[.16,1.3],[.34,-1.7]]) {
        const a = phase + (i + offset) * 2 * Math.PI / teeth;
        points.push([x + (pitch+depth)*Math.cos(a), y + (pitch+depth)*Math.sin(a)]
          .map(n => +n.toFixed(2)).join(' '));
      }
    }
    const r = teeth * .52;
    return 'M'+points.join('L')+'ZM'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z';
  };
  addFamily('Machinery', [
    {
      id:'gearbox', name:'Gear Train', label:'Engage',
      tip:'Tap to turn two interlocking gears at different speeds.',
      duration:1270, easing:'Ease in-out', intensity:80, fill:'#FFD57C', ink:'#392614',
      icon:'M10 2h4l.8 3 2 .9 2.8-1 2 3.5-2.2 2v3.2l2.2 2-2 3.5-2.8-1-2 .9-.8 3h-4l-.8-3-2-.9-2.8 1-2-3.5 2.2-2v-3.2l-2.2-2 2-3.5 2.8 1 2-.9zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
      html:art('gears',52,42,
        path('driver',cog(16,26,10,-Math.PI/6),'currentColor')+
        path('pinion',cog(36,14.5,7,5*Math.PI/6+Math.PI/7),'currentColor'))+'<span>Engage</span>',
      css:panel+`
& .mat-gears { stroke: none; fill-rule: evenodd; }
& .mat-driver { transform-origin: 16px 26px; --travel: 238deg; }
& .mat-pinion { transform-origin: 36px 14.5px; --travel: -340deg; }
&.playing .mat-gears path { animation: ab-gearbox-drive var(--time) var(--ease); }
@keyframes ab-gearbox-drive {
  14% { transform: rotate(calc(-.09 * var(--travel) * var(--power))); }
  58% { transform: rotate(calc(var(--travel) * var(--power))); }
}`
    },
    {
      id:'pistons', name:'Piston Pump', label:'Pump',
      tip:'Tap to run the three pistons through two compression cycles.',
      duration:1240, easing:'Ease in-out', intensity:85, fill:'#233A43', ink:'#9AF2DF',
      icon:'M3 5h6v4H3zM6 9v11M15 11h6v4h-6zM18 15v5M3 20h18M5 2h2M17 8h2',
      html:art('pump',48,44,
        path('frame','M3 38H45M3 36V6M45 36V6M16.5 8V38M31.5 8V38')+
        path('rod','M6 12H13V18H6ZM9.5 18V40','currentColor')+
        path('rod','M20.5 23H27.5V29H20.5ZM24 29V52','currentColor')+
        path('rod','M35 12H42V18H35ZM38.5 18V40','currentColor'))+'<span>Pump</span>',
      css:panel+`
& .mat-pump { clip-path: inset(0 0 5px); }
& .mat-frame { opacity: .53; }
& .mat-rod { --travel: 14px; stroke-width: 2.5; }
& .mat-rod:nth-child(3) { --travel: -14px; }
&.playing .mat-rod { animation: ab-pistons-stroke var(--time) var(--ease); }
@keyframes ab-pistons-stroke {
  25%, 75% { transform: translateY(calc(var(--travel) * var(--power))); }
  50% { transform: translateY(0); }
}`
    },
    {
      id:'vise', name:'Bench Vise', label:'Grip',
      tip:'Tap to slide in the jaws, squeeze the label and release it.',
      duration:950, easing:'Ease in-out', intensity:85, fill:'#C9D1DE', ink:'#262F43',
      icon:'M3 6h4v12H3zM17 6h4v12h-4zM9 9h6v6H9zM1 12h2m18 0h2',
      html:'<i class="mat-jaw"></i><span>Grip</span><i class="mat-jaw mat-other"></i>',
      css:panel+`
& .mat-jaw {
  position: absolute;
  left: 23px;
  top: 14px;
  width: 16px;
  height: 38px;
  background: var(--ink);
  box-shadow: inset -3px 0 #ffffff45;
  border-radius: 7px 2px 2px 7px;
}
& .mat-jaw::before {
  content: "";
  position: absolute;
  right: 100%;
  top: 14px;
  height: 10px;
  width: 87px;
  background: repeating-linear-gradient(115deg, transparent 0 4px, #ffffff66 4px 6px), var(--ink);
}
& .mat-jaw::after {
  content: "";
  position: absolute;
  right: -5px;
  top: 4px;
  height: 30px;
  width: 3px;
  background: var(--ink);
}
& .mat-other { left: auto; right: 23px; scale: -1 1; }
&.playing .mat-jaw { animation: ab-vise-squeeze var(--time) var(--ease); }
&.playing .surface span { animation: ab-vise-compress var(--time) var(--ease); }
@keyframes ab-vise-squeeze {
  34% { transform: translateX(calc(42px * var(--power))); }
  48%, 64% { transform: translateX(calc(51px * var(--power))); }
}
@keyframes ab-vise-compress {
  34% { transform: scale(1); }
  48%, 64% { transform: scale(calc(1 - .32 * var(--power)),calc(1 + .24 * var(--power))); }
  81% { transform: scale(1.12,.95); }
}`
    }
  ]);

  addFamily('Stationery', [
    {
      id:'stub', name:'Ticket Tear', label:'Admit one',
      tip:'Tap to tear the barcode stub away along the perforation.',
      duration:1130, easing:'Ease in-out', intensity:83, fill:'#FFB897', ink:'#46212A',
      icon:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 6v2m0 3v2m0 3v2',
      html:'<span class="mat-ticket">Admit one</span><i class="mat-stub"></i>',
      css:`
& .surface {
  background: transparent;
  box-shadow: none;
  overflow: visible;
  gap: 0;
  filter: drop-shadow(0 5px 5px #0003);
}
& .mat-ticket, & .mat-stub {
  background: var(--fill);
  height: 100%;
  box-sizing: border-box;
  display: grid;
  place-items: center;
}
& .mat-ticket {
  width: 164px;
  border-radius: 10px 0 0 10px;
  border-right: 2px dashed color-mix(in srgb, var(--ink) 45%, transparent);
  mask: radial-gradient(circle at left, transparent 6px, #000 7px);
}
& .mat-stub {
  width: 56px;
  border-radius: 0 10px 10px 0;
  transform-origin: left bottom;
  mask: radial-gradient(circle at right, transparent 6px, #000 7px);
}
& .mat-stub::after {
  content: "";
  width: 26px;
  height: 34px;
  background: repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 5px,
    var(--ink) 5px 6px, transparent 6px 7px, var(--ink) 7px 11px, transparent 11px 13px);
}
&.playing .mat-ticket { animation: ab-stub-brace var(--time) var(--ease); }
&.playing .mat-stub { animation: ab-stub-detach var(--time) var(--ease); }
@keyframes ab-stub-brace {
  25% { transform: rotate(calc(-2deg * var(--power))); }
  54%, 68% { transform: translateX(calc(-10px * var(--power))); }
}
@keyframes ab-stub-detach {
  28% { transform: rotate(calc(12deg * var(--power))); }
  55%, 68% { transform: translate(calc(8px * var(--power)),calc(5px * var(--power))) rotate(calc(21deg * var(--power))); }
}`
    },
    {
      id:'inkpad', name:'Rubber Stamp', label:'Approve',
      tip:'Tap to press the stamp down and leave a double ink outline.',
      duration:810, easing:'Ease out', intensity:80, fill:'#F8E8CE', ink:'#9B2E27',
      icon:'M5 13h4l-1-6a4 4 0 1 1 8 0l-1 6h4l2 5H3zM5 21h14',
      html:'<b class="mat-seal">'+art('seal-icon',21,21,path('tick','M3 11L8 16L18 5'))+'<span>Approve</span></b>',
      css:paper+`
& .mat-seal {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  border: 2px solid var(--ink);
  border-radius: 4px;
  padding: 6px 14px;
  transform: rotate(-4deg);
  font-weight: 750;
}
& .mat-seal::after {
  content: "";
  position: absolute;
  inset: -6px;
  border: 1.5px solid var(--ink);
  border-radius: 7px;
  opacity: .4;
}
&.playing .mat-seal { animation: ab-inkpad-strike var(--time) var(--ease); }
&.playing .mat-seal::after { animation: ab-inkpad-mark var(--time) var(--ease); }
@keyframes ab-inkpad-strike {
  26% { opacity: .35; transform: scale(calc(1 + .32 * var(--power))) rotate(2deg); }
  39% { opacity: 1; transform: scale(calc(1 - .16 * var(--power))) rotate(-5deg); }
  55% { transform: scale(1.045) rotate(-4deg); }
}
@keyframes ab-inkpad-mark {
  31% { opacity: 0; }
  41% { opacity: 1; transform: scale(1); }
  90% { opacity: 0; transform: scale(calc(1 + .21 * var(--power))); }
}`
    },
    {
      id:'printer', name:'Paper Feed', label:'Print',
      tip:'Tap to feed a page through the printer in short steps.',
      duration:1250, easing:'Ease in-out', intensity:90, fill:'#CEE7CA', ink:'#203D29',
      icon:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM16 11h2M9 17h6',
      html:art('printer',44,52,
        path('blank','M11 19V4H33V19Z','var(--fill)')+
        path('body','M5 15H39V33H5Z','currentColor')+
        path('lamp','M31 20H34')+
        path('sheet','M11 27H33V36H11Z','var(--fill)')+
        path('text','M15 31H29M15 36H29M15 41H24'))+'<span>Print</span>',
      css:paper+`
& .mat-lamp { stroke: var(--fill); }
& .mat-sheet { transform-origin: 22px 27px; }
& .mat-text { stroke-width: 1.6; clip-path: inset(0 0 18px); }
&.playing .mat-blank { animation: ab-printer-load var(--time) var(--ease); }
&.playing .mat-sheet { animation: ab-printer-output var(--time) var(--ease); }
&.playing .mat-text { animation: ab-printer-lines var(--time) var(--ease); }
&.playing .mat-lamp { animation: ab-printer-blink var(--time) var(--ease); }
@keyframes ab-printer-load {
  17% { transform: translateY(calc(6px * var(--power))); }
  41%, 74% { transform: translateY(calc(14px * var(--power))); }
}
@keyframes ab-printer-output {
  22% { transform: scaleY(1); }
  36% { transform: scaleY(calc(1 + .6 * var(--power))); }
  53% { transform: scaleY(calc(1 + 1.06 * var(--power))); }
  70%, 79% { transform: scaleY(calc(1 + 1.41 * var(--power))); }
}
@keyframes ab-printer-lines {
  22% { clip-path: inset(0 0 18px); }
  36% { clip-path: inset(0 0 calc(18px - 5.4px * var(--power))); }
  53% { clip-path: inset(0 0 calc(18px - 9.54px * var(--power))); }
  70%, 79% { clip-path: inset(0 0 calc(18px - 12.69px * var(--power))); }
}
@keyframes ab-printer-blink {
  16%, 44%, 70% { opacity: .15; }
  28%, 57% { opacity: 1; }
}`
    }
  ]);

  addFamily('Controls', [
    {
      id:'rocker', name:'Rocker Switch', label:'Switch',
      tip:'Tap to rock the switch across its pivot and back.',
      duration:820, easing:'Ease out', intensity:90, fill:'#E5DFF1', ink:'#28263D',
      icon:'M2 5h20v14H2zM8 9v6M14 12a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0',
      html:'<i class="mat-cutout"><i class="mat-rocker"></i></i><span>Switch</span>',
      css:panel+`
& .mat-cutout {
  width: 58px;
  height: 32px;
  background: color-mix(in srgb, var(--ink) 64%, black);
  border-radius: 8px;
  box-shadow: 0 1px 1px #fff9, inset 0 2px 4px #0006;
  display: grid;
  place-items: center;
}
& .mat-rocker {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 48px;
  height: 27px;
  border-radius: 5px;
  background: linear-gradient(90deg, #fff3, transparent 52%, #0003), var(--ink);
  transform: perspective(75px) rotateY(21deg);
  box-shadow: 4px 0 0 color-mix(in srgb, var(--ink) 80%, var(--fill));
}
& .mat-rocker::before, & .mat-rocker::after {
  content: "";
  box-sizing: border-box;
  border: 2px solid var(--fill);
  border-radius: 50%;
  width: 10px;
  height: 10px;
}
& .mat-rocker::before { border-radius: 2px; border-width: 1.5px; width: 3px; }
&.playing .mat-rocker { animation: ab-rocker-click var(--time) var(--ease); }
@keyframes ab-rocker-click {
  31%, 65% {
    transform: perspective(75px) rotateY(calc(21deg - 46deg * var(--power)));
    box-shadow: -4px 0 0 color-mix(in srgb, var(--ink) 80%, var(--fill));
  }
}`
    },
    {
      id:'vernier', name:'Rotary Dial', label:'Adjust',
      tip:'Tap to turn the dial through its stops and return to the starting mark.',
      duration:1190, easing:'Ease in-out', intensity:82, fill:'#26304B', ink:'#FFDE9A',
      icon:'M5 19A10 10 0 1 1 19 19M6 14a6 6 0 1 1 12 0 6 6 0 1 1-12 0M12 14l3-4',
      html:art('dial',50,50,
        path('ticks',Array.from({length:11},(_,i)=>{
          const rad = (i*27-135)*Math.PI/180;
          const at = r => [25+r*Math.sin(rad),25-r*Math.cos(rad)].map(n=>+n.toFixed(2)).join(' ');
          return 'M'+at(20)+'L'+at(23);
        }).join(''))+
        path('knob','M10 25A15 15 0 1 0 40 25A15 15 0 1 0 10 25','currentColor')+
        path('indicator','M25 14V21'))+'<span>Adjust</span>',
      css:panel+`
& .mat-ticks { opacity: .84; }
& .mat-knob { filter: drop-shadow(0 2px 1px #0006); }
& .mat-indicator {
  stroke: var(--fill);
  stroke-width: 4px;
  transform-origin: 25px 25px;
  transform: rotate(-108deg);
}
&.playing .mat-indicator { animation: ab-vernier-turn var(--time) var(--ease); }
@keyframes ab-vernier-turn {
  25%, 32% { transform: rotate(calc(-108deg + 99deg * var(--power))); }
  55%, 70% { transform: rotate(calc(-108deg + 231deg * var(--power))); }
}`
    },
    {
      id:'pullcord', name:'Pull Cord', label:'Pull',
      tip:'Tap to tug the cord and watch the handle swing back into place.',
      duration:1170, easing:'Ease in-out', intensity:82, fill:'#A6DDD1', ink:'#143B38',
      icon:'M5 3h14M12 3v9M9 12h6l2 8H7ZM10 16h4',
      html:'<span>Pull</span><i class="mat-socket"><i class="mat-wire"></i></i>',
      css:panel+`
& .surface { gap: 26px; }
& .mat-socket {
  align-self: flex-start;
  position: relative;
  width: 30px;
  height: 7px;
  border-radius: 0 0 5px 5px;
  background: var(--ink);
}
& .mat-wire {
  position: absolute;
  left: 13px;
  top: 6px;
  width: 4px;
  height: 24px;
  background: var(--ink);
  transform-origin: top center;
}
& .mat-wire::after {
  content: "";
  position: absolute;
  left: -8px;
  top: 100%;
  width: 20px;
  height: 17px;
  border-radius: 8px 8px 4px 4px;
  background: linear-gradient(90deg, transparent, #fff5 26%, transparent 55%), var(--ink);
  box-shadow: 0 3px 0 #0003;
}
&.playing .mat-wire { animation: ab-pullcord-sway var(--time) var(--ease); }
@keyframes ab-pullcord-sway {
  21% { height: calc(24px + 14px * var(--power)); transform: rotate(calc(-12deg * var(--power))); }
  38% { height: 21px; transform: rotate(calc(31deg * var(--power))); }
  57% { height: 24px; transform: rotate(calc(-19deg * var(--power))); }
  73% { transform: rotate(calc(11deg * var(--power))); }
  88% { transform: rotate(calc(-6deg * var(--power))); }
}`
    }
  ]);
}
