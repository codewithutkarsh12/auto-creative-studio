{
  // Build the repeated artwork once. Exported buttons need no drawing code.
  const marks = (n, describe) => Array.from({length:n}, (_, n) =>
    '<i style="' + describe(n) + '"></i>').join('');
  const teeth = Array.from({length:21}, (_, i) =>
    (i * 5) + '% ' + (i % 2 ? '100%' : '53%')).join(', ');
  const flatFace = `
& .surface {
  background: var(--fill);
  box-shadow: 0 7px 16px #07021333;
  font-weight: 800;
}`;
  addFamily('Cutouts', [
    {
      id:'biascut', name:'Bias Cut', label:'Invert',
      tip:'Tap to pull a diagonal cut across the face and invert the colors.',
      duration:970, easing:'Ease in-out', intensity:82,
      fill:'#E4FA52', ink:'#131610',
      icon:'M3 5h18l-5 14H3zM8 5 3 19M15 5l-5 14M18 19h3',
      html:'<span class="art-cut" data-copy="Invert">Invert</span><i class="art-notch"></i>',
      css:flatFace+`
& .surface {
  border-radius: 5px;
  clip-path: polygon(10% 0,100% 0,90% 100%,0 100%);
  font-size: 21px;
}
& .art-cut::after {
  content: attr(data-copy);
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: var(--ink);
  color: var(--fill);
  clip-path: polygon(0 0,28% 0,18% 100%,0 100%);
}
& .art-notch {
  position: absolute;
  right: 18%;
  height: 110%;
  width: 5px;
  background: var(--ink);
  box-shadow: 9px 0 var(--ink);
  transform: skewX(-18.5deg);
}
&.playing .art-cut::after { animation: ab-biascut-slice var(--time) var(--ease); }
&.playing .art-notch { animation: ab-biascut-trim var(--time) var(--ease); }
@keyframes ab-biascut-slice {
  40%, 58% { clip-path: polygon(0 0,110% 0,100% 100%,0 100%); }
}
@keyframes ab-biascut-trim {
  37%, 62% { transform: skewX(-18.5deg) translateX(calc(-17px * var(--power))); color: var(--fill); background: currentColor; box-shadow: 9px 0 currentColor; }
}`
    },
    {
      id:'ovoid', name:'Oval Cut', label:'Focus',
      tip:'Tap to stretch the round cutouts, one side at a time.',
      duration:1120, easing:'Ease in-out', intensity:78,
      fill:'#D0B3FF', ink:'#27133F',
      icon:'M3 4h18v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6zM10 12h4',
      html:'<i class="art-bite"></i><span>Focus</span><i class="art-bite"></i>',
      css:flatFace+`
& .surface {
  --reach: calc(1 + var(--power) * 2.1);
  border-radius: 13px;
  mask-image: radial-gradient(ellipse 8% 27% at left, transparent 97%, #000 100%),
              radial-gradient(ellipse 8% 27% at right, transparent 97%, #000 100%);
  mask-position: left center, right center;
  mask-size: 100% 100%, 100% 100%;
  mask-composite: intersect;
}
& .art-bite {
  position: absolute;
  left: 0;
  width: 23px;
  height: 46px;
  border-radius: 0 100% 100% 0 / 50%;
  transform-origin: left;
  background: var(--ink);
}
& .art-bite:last-child { left: auto; right: 0; rotate: 180deg; transform-origin: center; }
&.playing .surface { animation: ab-ovoid-mask var(--time) var(--ease); }
&.playing .art-bite:first-child { animation: ab-ovoid-left var(--time) var(--ease); }
&.playing .art-bite:last-child { animation: ab-ovoid-right var(--time) var(--ease); }
@keyframes ab-ovoid-mask {
  28% { mask-size: calc(100% * var(--reach)) 130%, 100% 100%; }
  68% { mask-size: 100% 100%, calc(100% * var(--reach)) 130%; }
}
@keyframes ab-ovoid-left {
  28% { transform: scale(var(--reach), 1.3); }
  68% { transform: scale(1); }
}
@keyframes ab-ovoid-right {
  28% { transform: scale(1); }
  68% { transform: translateX(calc(11.5px * (var(--reach) - 1))) scale(var(--reach), 1.3); }
}`
    },
    {
      id:'sawtooth', name:'Zigzag Snap', label:'Snap',
      tip:'Tap to bring two jagged edges together, then slide them apart.',
      duration:830, easing:'Ease in-out', intensity:85,
      fill:'#A11238', ink:'#FFF3DA',
      icon:'M2 4h20v4l-5 4-5-4-5 4-5-4zM2 16l5 4 5-4 5 4 5-4',
      html:'<i class="art-teeth"></i><span class="art-core">Snap</span><i class="art-teeth"></i>',
      css:flatFace+`
& .surface { border-radius: 18px 3px; }
& .art-teeth {
  position: absolute;
  width: 132%;
  height: 34px;
  top: 0;
  background: var(--ink);
  clip-path: polygon(0 0, 100% 0, ${teeth.split(', ').reverse().join(', ')});
  transform: translateY(-21px);
}
& .art-teeth:last-child { top: auto; bottom: 0; rotate: 180deg; }
& .art-core { z-index: 1; padding: 5px 17px 6px; background: var(--fill); border-radius: 50px; }
&.playing .art-teeth { animation: ab-sawtooth-close var(--time) var(--ease); }
@keyframes ab-sawtooth-close {
  20% { transform: translate(-14.52px, -24px); }
  46%, 56% { transform: translate(0, calc(13px * var(--power))); }
  83% { transform: translate(14.52px, -18px); }
}`
    }
  ]);

  addFamily('Patterns', [
    {
      id:'moire', name:'Moiré Drift', label:'Offset',
      tip:'Tap to slide two sets of fine rings out of alignment.',
      duration:1280, easing:'Ease in-out', intensity:84,
      fill:'#F3EEDA', ink:'#151F46',
      icon:'M2 12a10 10 0 0 1 20 0M5 12a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0M2 15q10 11 20 0M7 15q5 5 10 0',
      html:'<i class="art-lines"></i><i class="art-lines"></i><span class="art-lozenge">Offset</span>',
      css:flatFace+`
& .surface { border: 2px solid var(--ink); }
& .art-lines {
  position: absolute;
  inset: -160% -55%;
  background: repeating-radial-gradient(circle, var(--ink) 0 1.4px, transparent 1.9px 5.7px, var(--ink) 6.2px);
}
& .art-lines:first-child { transform: translateX(-7px); }
& .art-lines:nth-child(2) { transform: translateX(7px); }
& .art-lozenge {
  position: relative;
  background: var(--fill);
  border: 2px solid var(--ink);
  border-radius: 25px;
  padding: 7px 17px;
}
&.playing .art-lines:first-child { animation: ab-moire-west var(--time) var(--ease); }
&.playing .art-lines:nth-child(2) { animation: ab-moire-east var(--time) var(--ease); }
@keyframes ab-moire-west {
  40% { transform: translate(calc(-94px * var(--power)), -9px); }
  70% { transform: translate(0, 22px); }
}
@keyframes ab-moire-east {
  40% { transform: translate(calc(94px * var(--power)), 9px); }
  70% { transform: translate(0, -22px); }
}`
    },
    {
      id:'harlequin', name:'Harlequin', label:'Reorder',
      tip:'Tap to turn a field of diamonds into a shifting checkerboard.',
      duration:1040, easing:'Ease in-out', intensity:80,
      fill:'#FFACCE', ink:'#501133',
      icon:'M7 2l5 5-5 5-5-5zM17 2l5 5-5 5-5-5zM7 12l5 5-5 5-5-5zM17 12l5 5-5 5-5-5z',
      html:'<b class="art-tiles">' + marks(21, n =>
        '--i:' + (n % 7) + ';--turn:' + ((n + Math.floor(n / 7)) % 2 ? -1 : 1) +
        ';--size:' + (n % 2 ? 0.13 : 0.99)) + '</b><span class="art-plaque">Reorder</span>',
      css:flatFace+`
& .surface { border-radius: 8px; }
& .art-tiles {
  position: absolute;
  display: grid;
  grid-template-columns: repeat(7,32px);
  grid-template-rows: repeat(3,32px);
}
& .art-tiles i { background: var(--ink); transform: rotate(45deg) scale(.686); }
& .art-plaque {
  position: relative;
  padding: 6px 14px;
  background: var(--fill);
  border: 2px solid var(--ink);
  box-shadow: 0 0 0 2px var(--fill);
}
&.playing .art-tiles i {
  animation: ab-harlequin-turn calc(.70 * var(--time)) var(--ease) calc(.05 * var(--i) * var(--time));
}
@keyframes ab-harlequin-turn {
  41%, 60% { transform: rotate(calc(45deg + 45deg * var(--turn) * var(--power))) scale(var(--size)); }
}`
    },
    {
      id:'chevrons', name:'Chevron Run', label:'Repeat',
      tip:'Tap to send a run of nested chevrons across the button.',
      duration:970, easing:'Ease in-out', intensity:75,
      fill:'#13596A', ink:'#DAFFDE',
      icon:'M2 5l6 7-6 7M9 5l6 7-6 7M16 5l6 7-6 7',
      html:'<i class="art-rank"></i><span class="art-banner">Repeat</span>',
      css:flatFace+`
& .surface {
  border-radius: 0;
  clip-path: polygon(0 0,91% 0,100% 50%,91% 100%,0 100%,9% 50%);
}
& .art-rank {
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(60deg, var(--ink) 0 4px, transparent 4.5px 17px, var(--ink) 17.32px) top left / 20px 50.1% repeat-x,
    repeating-linear-gradient(-60deg, var(--ink) 0 4px, transparent 4.5px 17px, var(--ink) 17.32px) bottom left / 20px 50.1% repeat-x;
}
& .art-banner {
  position: relative;
  background: var(--fill);
  padding: 10px 26px;
  clip-path: polygon(0 0,90% 0,100% 50%,90% 100%,0 100%,10% 50%);
}
&.playing .art-rank { animation: ab-chevrons-run var(--time) var(--ease); }
@keyframes ab-chevrons-run {
  20% { background-position: -12px top, -12px bottom; }
  60% { transform: scaleX(calc(1 + .8 * var(--power))); }
  100% { background-position: 80px top, 80px bottom; }
}`
    }
  ]);

  const comicFace = flatFace + `
& .surface {
  border: 3px solid var(--ink);
  box-shadow: 3px 4px 0 var(--ink);
  font: italic 900 22px/1.1 system-ui, sans-serif;
}`;
  addFamily('Pop Art', [
    {
      id:'benday', name:'Ben Day Dots', label:'Remix',
      tip:'Tap to roll a wave of oversized halftone dots through the frame.',
      duration:1050, easing:'Ease in-out', intensity:84,
      fill:'#62E5DF', ink:'#101835',
      icon:'M3 5h.2M10 5h.2M17 5h.2M7 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0M15 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0M21 11h.1M6 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
      html:'<b class="art-screen">' + marks(19, i =>
        '--i:' + i + ';--y:' + (i % 2 ? -6 : 0) + 'px;--r:' +
        (1 + Math.abs(i - 9) * .31).toFixed(2)) + '</b><span class="art-bubble">Remix</span>',
      css:comicFace+`
& .surface { border-radius: 16px; }
& .art-screen {
  display: flex;
  position: absolute;
  transform: skewX(-9deg);
}
& .art-screen i {
  width: 12px;
  height: 84px;
  background: radial-gradient(circle closest-side, var(--ink) 93%, transparent 100%) center var(--y) / 12px 12px repeat-y;
  background-size: calc(var(--r) * 2.25px) 12px;
}
& .art-bubble {
  position: relative;
  padding: 7px 17px 9px;
  border-radius: 55%;
  border: 2px solid var(--ink);
  background: var(--fill);
  box-shadow: 2px 3px var(--ink);
  transform: rotate(-5deg);
}
&.playing .art-screen i {
  animation: ab-benday-swell calc(var(--time) * .46) var(--ease) calc(var(--time) * .03 * var(--i));
}
@keyframes ab-benday-swell {
  45% { transform: translateY(-4px); background-size: calc(8px + 4px * var(--power)) 12px; }
  75% { transform: translateY(2px); background-size: 3px 12px; }
}`
    },
    {
      id:'kaboom', name:'Comic Burst', label:'Pop!',
      tip:'Tap to throw a jagged comic burst over a fan of rays.',
      duration:840, easing:'Ease out', intensity:83,
      fill:'#FFCB36', ink:'#30132B',
      icon:'M10 2l4 5 6-3-2 7 5 2-7 3 1 6-6-4-7 3 2-6-5-4 6-1zM12 9v4m0 2v.2',
      html:'<i class="art-ray"></i><i class="art-boom"></i><span class="art-word">Pop!</span>',
      css:comicFace+`
& .surface { border-radius: 32px 8px; font-size: 23px; }
& .art-ray {
  position: absolute;
  width: 280px;
  height: 280px;
  background: repeating-conic-gradient(from 4deg, #F45046 0deg 6deg, transparent 6.4deg 14.6deg, #F45046 15deg);
}
& .art-boom {
  position: absolute;
  width: 155px;
  height: 57px;
  background: var(--ink);
  clip-path: polygon(0 40%,19% 36%,8% 7%,33% 21%,38% 0,52% 16%,65% 1%,66% 18%,91% 7%,80% 36%,100% 56%,76% 64%,90% 95%,62% 81%,50% 100%,43% 83%,21% 99%,25% 77%,5% 87%,17% 60%);
}
& .art-word { position: relative; color: var(--fill); transform: rotate(-6deg); }
&.playing .art-ray { animation: ab-kaboom-rays var(--time) var(--ease); }
&.playing .art-boom { animation: ab-kaboom-burst var(--time) var(--ease); }
@keyframes ab-kaboom-rays {
  19% { transform: rotate(-6deg); }
  100% { transform: rotate(30deg); }
}
@keyframes ab-kaboom-burst {
  16% { transform: scale(.91) rotate(3deg); }
  39% { transform: scale(calc(1 + 1.24 * var(--power))) rotate(-9deg); }
  60% { transform: scale(1.23) rotate(5deg); }
  82% { transform: scale(1.04) rotate(-2deg); }
}`
    },
    {
      id:'streaks', name:'Speed Lines', label:'Go faster',
      tip:'Tap to fire tapered speed lines past the center panel.',
      duration:860, easing:'Ease in-out', intensity:88,
      fill:'#F95643', ink:'#220E19',
      icon:'M2 5h12l-5 2H2zM7 11h15l-6 2H7zM2 17h14l-8 2H2z',
      html:'<b class="art-trails">' + marks(9, i =>
        '--i:' + ((i * 5) % 9) + ';--w:' + (39 + ((i * 13) % 30)) + 'px') +
        '</b><span class="art-flash">Go faster</span>',
      css:comicFace+`
& .surface { border-radius: 3px 19px; }
& .art-trails {
  position: absolute;
  inset: 0;
  display: grid;
  align-items: center;
}
& .art-trails i {
  width: var(--w);
  height: 5px;
  background: var(--ink);
  clip-path: polygon(0 0, 100% 30%, 0 100%);
}
& .art-trails i:nth-child(even) { justify-self: end; rotate: 180deg; background: #FFF1C7; }
& .art-flash {
  position: relative;
  background: var(--fill);
  padding: 7px 14px;
  transform: skewX(-8deg);
  border-block: 2px solid var(--ink);
  box-shadow: 0 4px #FFF1C7;
}
&.playing .art-trails i {
  animation: ab-streaks-dash calc(.6 * var(--time)) var(--ease) calc(.05 * var(--time) * var(--i));
}
&.playing .art-trails i:nth-child(even) { animation-name: ab-streaks-return; }
@keyframes ab-streaks-dash {
  24% { transform: translateX(-105%); }
  25% { transform: translateX(226px); }
  58% { transform: translateX(32px) scaleX(calc(1 + 1.7 * var(--power))); }
}
@keyframes ab-streaks-return {
  45% { transform: translateX(110px) scaleX(calc(1 + var(--power))); }
  72% { transform: translateX(226px); }
  73% { transform: translateX(-105%); }
}`
    }
  ]);

  const digitalFace = flatFace + `
& .surface {
  border-radius: 4px;
  font: 700 18px/1.2 ui-monospace, monospace;
  letter-spacing: -.05em;
}`;
  addFamily('Glitch', [
    {
      id:'rowtear', name:'Row Tear', label:'Break out',
      tip:'Tap to send two thin slices of the face sideways and back into sync.',
      duration:720, easing:'Linear', intensity:86,
      fill:'#192034', ink:'#C4FFF3',
      icon:'M4 4h15v4H4zM2 10h15v4H2zM6 16h15v4H6z',
      html:'<span class="art-row" data-copy="Break out">Break out</span>',
      css:digitalFace+`
& .surface {
  --bars: linear-gradient(90deg, #FF557D 6%, transparent 6% 9%, #FF557D 9% 10%, transparent 10% 90%, #25DCC8 90% 91%, transparent 91% 94%, #25DCC8 94%);
  background: var(--bars), var(--fill);
  clip-path: polygon(0 0,100% 0,100% 76%,93% 100%,0 100%,0 55%,3% 55%,3% 43%,0 43%);
}
& .art-row::before, & .art-row::after {
  color: var(--ink);
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  content: attr(data-copy);
  background: var(--bars), var(--fill);
  clip-path: inset(31% 0 54%);
}
& .art-row::after { clip-path: inset(53% 0 34%); }
&.playing .art-row::before { animation: ab-rowtear-high var(--time) var(--ease); }
&.playing .art-row::after { animation: ab-rowtear-low var(--time) var(--ease); }
@keyframes ab-rowtear-high {
  9%, 20% { transform: translateX(calc(-19px * var(--power))); color: #FF557D; }
  22%, 47% { transform: translateX(0); }
  50%, 59% { transform: translateX(calc(28px * var(--power))); color: #25DCC8; }
  62%, 84% { transform: translateX(-5px); }
}
@keyframes ab-rowtear-low {
  9%, 20% { transform: translateX(calc(24px * var(--power))); color: #25DCC8; }
  23%, 39% { transform: translateX(0); }
  42%, 63% { transform: translateX(calc(-31px * var(--power))); color: #FF557D; }
  68%, 79% { transform: translateX(9px); }
}`
    },
    {
      id:'pixelfall', name:'Pixel Drop', label:'Decode',
      tip:'Tap to drop staggered columns of pixels through the frame.',
      duration:1200, easing:'Ease in', intensity:77,
      fill:'#251442', ink:'#EBCEFF',
      icon:'M3 3h4v4H3zM10 7h4v4h-4zM17 3h4v4h-4zM3 12h4v4H3zM10 17h4v4h-4zM17 11h4v4h-4z',
      html:'<b class="art-chunks">' + marks(22, i =>
        '--i:' + ((i * 7) % 13) + ';--y:' + (((i * 11) % 7) * 10 - 30) + 'px') +
        '</b><span class="art-code">Decode</span>',
      css:digitalFace+`
& .surface {
  clip-path: polygon(0 10px,10px 10px,10px 0,calc(100% - 10px) 0,calc(100% - 10px) 10px,100% 10px,100% calc(100% - 10px),calc(100% - 10px) calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,10px calc(100% - 10px),0 calc(100% - 10px));
}
& .art-chunks {
  display: flex;
  gap: 2px;
  position: absolute;
  align-items: center;
}
& .art-chunks i {
  width: 8px;
  height: 8px;
  background: #9C68F0;
  transform: translateY(var(--y));
  box-shadow: 0 -20px #6A3AA0, 0 -30px #492374;
}
& .art-chunks i:nth-child(4n) { background: #5CEACD; }
& .art-code {
  position: relative;
  background: var(--fill);
  padding: 6px 13px;
  border-inline: 2px solid var(--ink);
}
&.playing .art-chunks i {
  animation: ab-pixelfall-drop calc(.52 * var(--time)) var(--ease) calc(.04 * var(--time) * var(--i));
}
@keyframes ab-pixelfall-drop {
  45% { transform: translateY(75px); opacity: var(--power); }
  46% { transform: translateY(-48px); opacity: var(--power); }
  75% { background: var(--ink); }
}`
    },
    {
      id:'bitcrush', name:'Bit Crush', label:'Compress',
      tip:'Tap to squeeze the barcode into a narrow stack before it springs back.',
      duration:920, easing:'Ease in-out', intensity:82,
      fill:'#C4FA55', ink:'#192306',
      icon:'M3 5v14M6 5v14M11 5v14M13 5v14M18 5v14M21 5v14',
      html:'<i class="art-bars"></i><span class="art-id">Compress</span>',
      css:digitalFace+`
& .surface {
  border-radius: 0;
  border: 1px solid var(--ink);
}
& .art-bars {
  position: absolute;
  inset: 6px 8px;
  background: repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 5px, var(--ink) 5px 6px, transparent 6px 10px, var(--ink) 10px 15px, transparent 15px 17px, var(--ink) 17px 19px, transparent 19px 20px);
}
& .art-id {
  position: relative;
  background: var(--fill);
  padding: 4px 11px;
  border: 2px solid var(--ink);
}
&.playing .art-bars { animation: ab-bitcrush-pack var(--time) var(--ease); }
@keyframes ab-bitcrush-pack {
  21% { transform: scaleY(.4); }
  49%, 60% { transform: scale(calc(1 - .78 * var(--power)), 1.55); }
  83% { transform: scale(1.16, .76); }
}`
    }
  ]);

  const modernFace = flatFace + `
& .surface {
  border-radius: 0;
  letter-spacing: -.045em;
  font-size: 20px;
}`;
  addFamily('Bauhaus', [
    {
      id:'halfturn', name:'Half Turn', label:'Rotate',
      tip:'Tap to trade the colored halves of two counter-rotating discs.',
      duration:1170, easing:'Ease in-out', intensity:78,
      fill:'#F6E6C9', ink:'#202020',
      icon:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18v18M7 5v14M17 10h4',
      html:'<i class="art-disc"></i><span>Rotate</span><i class="art-disc"></i>',
      css:modernFace+`
& .surface { border-radius: 38px; }
& .art-disc {
  position: absolute;
  left: 6px;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: linear-gradient(90deg, #F84D34 50%, var(--ink) 50%);
  --spin: 1;
}
& .art-disc:last-child {
  left: auto;
  right: 6px;
  background: linear-gradient(90deg, var(--ink) 50%, #295CDB 50%);
  --spin: -1;
}
&.playing .art-disc { animation: ab-halfturn-duet var(--time) var(--ease); }
@keyframes ab-halfturn-duet {
  40%, 58% { transform: translateX(calc(4px * var(--spin) * var(--power))) rotate(calc(180deg * var(--spin))) scale(calc(1 + .12 * var(--power))); }
  100% { transform: rotate(calc(360deg * var(--spin))); }
}`
    },
    {
      id:'tangram', name:'Tangram', label:'Compose',
      tip:'Tap to rearrange three triangles into a single square.',
      duration:1190, easing:'Ease in-out', intensity:88,
      fill:'#F6C041', ink:'#151D33',
      icon:'M3 3h18v18H3zM3 3l18 18M12 12l9-9M3 12h9v9',
      html:'<span>Compose</span><b class="art-tris"><i></i><i></i><i></i></b>',
      css:modernFace+`
& .surface { justify-content: flex-start; border-radius: 3px 32px 3px 3px; }
& .surface span { padding-left: 19px; }
& .art-tris { position: absolute; width: 48px; height: 48px; right: 23px; }
& .art-tris i { position: absolute; inset: 0; }
& .art-tris i:first-child {
  background: var(--ink);
  clip-path: polygon(0 0,100% 100%,0 100%);
  transform: translate(-17px,9px) rotate(90deg);
}
& .art-tris i:nth-child(2) {
  background: #EE4429;
  clip-path: polygon(0 0,100% 0,50% 50%);
  transform: translate(0,-9px);
}
& .art-tris i:last-child {
  background: #2456BE;
  clip-path: polygon(100% 0,100% 100%,50% 50%);
  transform: translate(16px,10px) rotate(90deg);
}
&.playing .art-tris i { animation: ab-tangram-fit var(--time) var(--ease); }
&.playing .art-tris { animation: ab-tangram-spin var(--time) var(--ease); }
@keyframes ab-tangram-fit {
  33%, 67% { transform: translate(0,0) rotate(0); }
}
@keyframes ab-tangram-spin {
  32%, 68% { transform: rotate(0); }
  50% { transform: rotate(calc(90deg * var(--power))); }
}`
    },
    {
      id:'colorblocks', name:'Color Blocks', label:'Arrange',
      tip:'Tap to shift the dividing lines and resize four blocks of color.',
      duration:1320, easing:'Ease in-out', intensity:82,
      fill:'#F6F5EA', ink:'#171719',
      icon:'M3 3h18v18H3zM10 3v18M3 14h7M10 9h11M16 9v12',
      html:'<b class="art-axis"><i></i></b><span>Arrange</span><b class="art-axis"><i></i></b>',
      css:modernFace+`
& .surface { border: 3px solid var(--ink); }
& .art-axis {
  position: absolute;
  left: 0;
  top: 0;
  width: 40px;
  height: 100%;
  background: #F7C833;
  border-right: 4px solid var(--ink);
}
& .art-axis:last-child {
  left: auto;
  right: 0;
  rotate: 180deg;
  width: 24px;
  background: var(--fill);
}
& .art-axis i {
  display: block;
  width: 100%;
  height: 68%;
  background: #F4402C;
  border-bottom: 4px solid var(--ink);
}
& .art-axis:last-child i { background: #2451AB; height: 42%; }
&.playing .art-axis:first-child { animation: ab-colorblocks-left var(--time) var(--ease); }
&.playing .art-axis:last-child { animation: ab-colorblocks-right var(--time) var(--ease); }
&.playing .art-axis i { animation: ab-colorblocks-seam var(--time) var(--ease); }
@keyframes ab-colorblocks-left {
  34% { width: calc(40px - 30px * var(--power)); }
  65% { width: 51px; }
}
@keyframes ab-colorblocks-right {
  34% { width: calc(24px + 29px * var(--power)); }
  65% { width: 14px; }
}
@keyframes ab-colorblocks-seam {
  22% { height: 14%; }
  58% { height: 82%; }
}`
    }
  ]);
}
