// Self-contained illustrations. These helpers run once when the catalog loads.
{
  const art = (width, height, paths, cls='story-art') =>
    `<svg class="${cls}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${paths}</svg>`;
  const area = (d, fill='currentColor', cls='') =>
    `<path${cls?' class="'+cls+'"':''} fill="${fill}" d="${d}"/>`;
  const stroke = (d, color='currentColor', width=2, cls='') =>
    `<path${cls?' class="'+cls+'"':''} fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const dot = (x, y, r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0Z`;
  const move = (selector, name, frames) => `
&.playing ${selector} { animation: ab-${name} var(--time) var(--ease); }
@keyframes ab-${name} {
  ${frames}
}`;
  const face = (radius, extra='') => `
& .surface { border-radius:${radius}px; background:var(--fill); color:var(--ink); ${extra} }
& .story-art { flex:none; overflow:visible; }`;

  const eq = '<i class="beat-bands">'+[10,18,8,22,30,15,9].map((height, i) =>
    `<i style="--h:${height}px;--n:${[2,5,1,4,0,3,6][i]}"></i>`).join('')+'</i>';
  const note = 'M7 22V6l17-4v16h-3V8L10 10.5V22Z'+dot(5,22,5)+dot(19,18,5);
  addFamily('Playback', [
    {
      id:'beatmeter', name:'Beat Meter', label:'Go live',
      tip:'Tap to bounce two banks of bars to the beat.',
      duration:1150, easing:'Ease in-out', intensity:88, fill:'#1B2222', ink:'#C9FF6A',
      icon:'M2 10v4m4-8v12M10 3v18m4-14v10m4-12v14m4-10v6',
      html:eq+'<span>Go live</span>'+eq,
      css:face(40,'gap:15px;')+`
& .beat-bands { display:flex; gap:3px; align-items:center; }
& .beat-bands:last-child { transform:scaleX(-1); }
& .beat-bands i {
  background:currentColor; width:3px; height:var(--h); border-radius:3px;
  opacity:calc(1 - var(--n) * .075);
}
&.playing .beat-bands i {
  animation:ab-beatmeter-hop calc(var(--time) * .84) var(--ease) calc(var(--time) * .024 * var(--n));
}
@keyframes ab-beatmeter-hop {
  16%,66% { height:calc(15px + 30px * var(--power)); opacity:1; }
  32%,83% { height:6px; opacity:.6; }
  47% { height:calc(13px + 16px * var(--power)); }
  55% { height:9px; }
}`
    },
    {
      id:'vinylcue', name:'Vinyl Cue', label:'Play album',
      tip:'Tap to slide a spinning record out of its sleeve.',
      duration:1260, easing:'Ease in-out', intensity:82, fill:'#FFC18A', ink:'#2B161D',
      icon:'M2 4h12v16H2zM14 5a7 7 0 1 1 0 14M14 9a3 3 0 0 1 0 6M5 15l3-4 3 4',
      html:art(49,38,
        area(dot(31,19,17),'#1E1726','disc-base')+
        stroke('M18 16a13.4 13.4 0 0 1 10-10m6 26a13.4 13.4 0 0 0 10-10M21 16a10.4 10.4 0 0 1 7-7m6 20a10.4 10.4 0 0 0 7-7','#867987',1.5,'disc-grooves')+
        area(dot(31,19,7),'#F85236','disc-center')+
        area(dot(31,19,2),'#FFF6E4','disc-hole')+
        area('M1 1h35v36H1z','#59399A','disc-art')+
        area('M1 23L23 1h13v5L5 37H1Z','#FF6545','disc-art')+
        area('M12 37L36 13v9L21 37Z'+dot(10,10,5),'#FFF0BC','disc-art'))+
        '<span>Play album</span>',
      css:face(17)+`
& .disc-grooves { transform-origin:31px 19px; }`+
        move('.story-art','vinylcue-slide',`35%,68% { transform:translateX(calc(11px * var(--power))); }`)+
        move('.disc-art','vinylcue-sleeve',`35%,68% { transform:translateX(calc(-23px * var(--power))); }`)+
        move('.disc-grooves','vinylcue-spin','100% { transform:rotate(540deg); }')
    },
    {
      id:'soundtrack', name:'Melody Lift', label:'Add music',
      tip:'Tap to send a pair of notes up the staff.',
      duration:1280, easing:'Ease in-out', intensity:76, fill:'#463284', ink:'#FFF2FF',
      icon:'M9 17V6l12-3v11m-12-4 12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm12-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Z',
      html:art(220,66,[12,19,26,33,40].map(y=>stroke(`M-4 ${y}c75-22 134 53 228 1`,'currentColor',1.15)).join(''),'music-lines')+
        art(26,27, area(note,'#FFBBE1','music-lead')+
          area(note,'#FFE476','music-high')+area(note,'#9FFAFF','music-low'))+
        '<span>Add music</span>',
      css:face(40)+`
& .music-lines { position:absolute; inset:0; opacity:.1; z-index:-1; }
& .music-high, & .music-low { opacity:0; transform-origin:12px 14px; }`+
        move('.music-lead','soundtrack-bop',`18%,52% { transform:translateY(calc(-8px * var(--power))) rotate(-8deg); }
  37%,68% { transform:translateY(3px) rotate(5deg); }`)+
        move('.music-high','soundtrack-high',`10% { transform:scale(.36); opacity:0; }
  29% { opacity:1; }
  65% { transform:translate(23px,calc(-22px * var(--power))) scale(.68) rotate(18deg); opacity:1; }
  86%,100% { transform:translate(32px,-35px) scale(.42) rotate(34deg); opacity:0; }`)+
        move('.music-low','soundtrack-low',`36% { transform:scale(.35); opacity:0; }
  55% { opacity:1; }
  80% { transform:translate(-17px,calc(-17px * var(--power))) scale(.57) rotate(-23deg); opacity:1; }
  100% { transform:translate(-22px,-32px) scale(.35) rotate(-42deg); opacity:0; }`)
    }
  ]);

  const route = 'M29 43H62L73 53H147L158 43H191';
  const stops = [[29,43],[90,53],[130,53],[191,43]];
  addFamily('Wayfinding', [
    {
      id:'metroline', name:'Metro Line', label:'Plan trip',
      tip:'Tap to visit four stations along a subway line.',
      duration:1470, easing:'Linear', intensity:76, fill:'#183C52', ink:'#E4FBFF',
      icon:'M7 7h2l6 10h2M7 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm15 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
      html:'<span class="metro-label">Plan trip</span>'+art(220,66,
        stroke(route,'#7198AE',3)+stroke(route,'#3CE3C0',3,'metro-path')+
        stops.map(([x,y],i)=>area(dot(x,y,i===0||i===3?6:4.5),'currentColor')+area(dot(x,y,i===0||i===3?3.6:2.3),'var(--fill)')).join('')+
        area(dot(29,43,4),'#FFBF49','metro-train')+stroke(dot(191,43,7),'#FFBF49',2,'metro-arrival'),'metro-map'),
      css:`
& .surface { background:var(--fill); color:var(--ink); border-radius:20px; }
& .metro-map { position:absolute; inset:0; }
& .metro-label { transform:translateY(-7px); }
& .metro-path { stroke-dasharray:171; stroke-dashoffset:171; }
& .metro-arrival { transform-origin:191px 43px; opacity:0; }`+
        move('.metro-path','metroline-trace',`78%,88% { stroke-dashoffset:0; opacity:1; }
  100% { stroke-dashoffset:0; opacity:0; }`)+
        move('.metro-train','metroline-trip',`15.4% { transform:translate(33px,0); }
  22.3% { transform:translate(44px,10px); }
  56.8% { transform:translate(118px,10px); }
  63.7% { transform:translate(129px,0); }
  78%,88% { transform:translate(162px,0); opacity:1; }
  93% { transform:translate(162px,0); opacity:0; }
  94% { transform:translate(0); opacity:0; }`)+
        move('.metro-arrival','metroline-arrive',`75% { opacity:0; }
  78% { opacity:1; }
  99%,100% { opacity:0; transform:scale(calc(1 + 1.8 * var(--power))); }`)
    },
    {
      id:'mapmarker', name:'Map Marker', label:'Check in',
      tip:'Tap to drop a pin onto the street map.',
      duration:1010, easing:'Ease in-out', intensity:80, fill:'#BCEBD7', ink:'#0B3534',
      icon:'M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 0 1 14 0ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 22h12',
      html:art(220,66,stroke('M4 5l70 69M-8 61L70-5M67 74l38-87M41 37l-7 39M57 23l30 7M31 28l8-34M195 75l32-52M187-3l44 37M164 71l63-34','currentColor',3),'pin-map')+
        art(35,42,area('M7 37a10 3 0 1 0 20 0a10 3 0 1 0-20 0','currentColor','pin-shadow')+
          stroke('M7 37a10 3 0 1 0 20 0a10 3 0 1 0-20 0','currentColor',1.4,'pin-halo')+
          area('M17 36Q3 22 3 15a14 14 0 1 1 28 0Q31 22 17 36','#E54141','pin-main')+
          area(dot(17,15,6),'#FFF8EB','pin-main'))+'<span>Check in</span>',
      css:face(40)+`
& .pin-map { position:absolute; inset:0; z-index:-1; opacity:.11; transform-origin:60px 45px; }
& .pin-main { transform-origin:17px 36px; }
& .pin-shadow, & .pin-halo { transform-origin:17px 37px; opacity:.24; }
& .pin-halo { opacity:0; }`+
        move('.pin-main','mapmarker-land',`24% { transform:translateY(calc(-68px * var(--power))) scale(.88,1.15); }
  48% { transform:scale(1.2,.72); }
  67% { transform:translateY(-8px) scale(.94,1.1); }
  81% { transform:scale(1.05,.92); }`)+
        move('.pin-shadow','mapmarker-shadow','24% { opacity:.08; transform:scale(.45); } 48% { transform:scale(1.25); }')+
        move('.pin-halo','mapmarker-ping','47% { opacity:0; } 51% { opacity:.54; } 85%,100% { transform:scale(2.25); opacity:0; }')+
        move('.pin-map','mapmarker-zoom','32% { transform:scale(1.26); } 53% { transform:scale(.96); }')
    },
    {
      id:'truenorth', name:'True North', label:'Navigate',
      tip:'Tap to watch the compass needle find north, then settle.',
      duration:1340, easing:'Ease in-out', intensity:74, fill:'#243456', ink:'#FFEDBA',
      icon:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM17 7l-3 7-7 3 3-7 7-3Zm-7 3 4 4',
      html:art(42,42,stroke(dot(21,21,19),'currentColor',1.5)+
        stroke('M21 2v3m0 32v3M2 21h3m32 0h3M7.5 7.5l2 2m23 23 2 2m0-27-2 2m-23 23-2 2','currentColor',2,'north-ticks')+
        area('M21 6l5 15H16Z','#FF7665','north-arrow')+
        area('M16 21h10l-5 15Z','currentColor','north-arrow')+
        area(dot(21,21,3),'#FFF3D0')+area(dot(21,21,1.5),'var(--fill)'))+
        '<span>Navigate</span>',
      css:face(40)+`
& .north-ticks, & .north-arrow { transform-origin:21px 21px; }
& .north-arrow { transform:rotate(32deg); }`+
        move('.north-arrow','truenorth-seek',`18% { transform:rotate(calc(32deg - 125deg * var(--power))); }
  53% { transform:rotate(386deg); }
  66% { transform:rotate(352deg); }
  78%,84% { transform:rotate(360deg); }
  100% { transform:rotate(392deg); }`)+
        move('.north-ticks','truenorth-dial','52% { transform:rotate(-90deg); } 100% { transform:rotate(-90deg); }')
    }
  ]);

  const pin = x => area(`M${x-4} 12a4 4 0 0 1 8 0c0 6-3 8 0 13q6 10 1 16h-10q-5-6 1-16c3-5 0-7 0-13Z`,'#FFF6DA','bowl-'+x)+
    area(`M${x-3.5} 16h7l-.5 3h-6ZM${x-3} 20h6v2h-6Z`,'#E34651','bowl-'+x);
  addFamily('Sports', [
    {
      id:'netrally', name:'Net Rally', label:'Rally',
      tip:'Tap to volley the ball from paddle to paddle.',
      duration:1190, easing:'Linear', intensity:84, fill:'#0E584E', ink:'#EBFFBD',
      icon:'M4 5v14M20 5v14M10 9a2 2 0 1 0-4 0 2 2 0 1 0 4 0Zm3 2 4 2m-5 4v4',
      html:art(220,66,
        stroke('M14 55H206M110 46v20','#80B9A4',1.6)+
        stroke('M26 26v21','#FF8D73',7,'rally-left')+stroke('M194 26v21','#9DE6FF',7,'rally-right')+
        area(dot(36,36,4.5),'#FCFFAA','rally-ball'),'rally-field')+'<span>Rally</span>',
      css:`
& .surface { background:var(--fill); border-radius:14px; color:var(--ink); font-style:italic; font-weight:800; }
& .rally-field { position:absolute; inset:0; }
& .rally-left { transform-origin:26px 36px; }
& .rally-right { transform-origin:194px 36px; }`+
        move('.rally-ball','netrally-arc',`12.5%,87.5% { transform:translate(37px,calc(-17px - 4px * var(--power))); }
  25%,75% { transform:translate(74px,calc(-21px - 5px * var(--power))); }
  37.5%,62.5% { transform:translate(111px,calc(-17px - 4px * var(--power))); }
  50% { transform:translate(148px,0); }`)+
        move('.rally-left','netrally-serve','7% { transform:translateX(7px) rotate(-18deg); } 22%,80% { transform:none; } 95% { transform:translateX(-3px) rotate(10deg); }')+
        move('.rally-right','netrally-return','36%,69% { transform:none; } 46% { transform:translateX(3px) rotate(-10deg); } 55% { transform:translateX(-6px) rotate(20deg); }')
    },
    {
      id:'swish', name:'Swish', label:'Shoot',
      tip:'Tap to arc the basketball over the label and through the hoop.',
      duration:1250, easing:'Linear', intensity:85, fill:'#30244F', ink:'#FFF4DC',
      icon:'M9 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM9 13h13m-12 0 2 8h7l2-8m-8 0 5 8m0-8-5 8',
      html:art(220,66,stroke('M199 15v25h-4','#C4BCF0',3)+
        area(dot(38,35,10),'#FF9E47','hoop-ball')+
        stroke('M28 35h20M38 25v20M31 28q8 7 0 14M45 28q-8 7 0 14','#46203D',1.35,'hoop-ball')+
        stroke('M166 35l5 17h17l5-17m-22 0 9 17 9-17m-22 8 7 9 12-17m-13 0 12 17 6-9','#FAE6CD',1.55,'hoop-net')+
        stroke('M164 35h34','#FF804D',4),'hoop-court')+'<span class="hoop-label">Shoot</span>',
      css:`
& .surface { border-radius:23px; background:var(--fill); color:var(--ink); }
& .hoop-court { position:absolute; inset:0; }
& .hoop-label { transform:translateY(6px); }
& .hoop-ball { transform-origin:38px 35px; }
& .hoop-net { transform-origin:180px 35px; }`+
        move('.hoop-ball','swish-shot',`9% { transform:translate(-4px,6px) rotate(-26deg); }
  22% { transform:translate(29px,-14px) rotate(90deg); }
  36% { transform:translate(67px,calc(-18px - 6px * var(--power))) rotate(213deg); }
  47% { transform:translate(98px,-21px) rotate(309deg); }
  57% { transform:translate(125px,-14px) rotate(383deg); }
  66% { transform:translate(141px,0) rotate(430deg); }
  79% { transform:translate(143px,43px) rotate(510deg); opacity:1; }
  80% { transform:translate(143px,43px); opacity:0; }
  81% { transform:translateY(28px) scale(.6); opacity:0; }
  94% { transform:translateY(-4px); opacity:1; }`)+
        move('.hoop-net','swish-net','63% { transform:none; } 71% { transform:scale(.83,1.49) skewX(9deg); } 82% { transform:scale(1.12,.87); }')
    },
    {
      id:'bowling', name:'Bowling Strike', label:'Strike',
      tip:'Tap to roll a ball into the pins and scatter them.',
      duration:1240, easing:'Ease in-out', intensity:82, fill:'#FDD16B', ink:'#382039',
      icon:'M7 15c-4-5 1-6 0-10a2 2 0 1 1 4 0c-1 4 4 5 0 10Zm6-6c1-2 0-3 0-4a2 2 0 1 1 4 0c-1 5 3 6 0 10h-2M10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
      html:art(65,50,area('M1 42h61l-12 5H13Z','#E99C44')+pin(16)+pin(48)+pin(32)+
        area(dot(24,38,11),'#582D85','bowl-ball')+
        area(dot(21,32,1.5)+dot(26,33,1.5)+dot(22,36.5,1.5),'#D3ADEA','bowl-ball'))+'<span>Strike</span>',
      css:face(22,'gap:8px; font-style:italic; font-weight:800;')+`
& .bowl-ball { transform-origin:24px 38px; }
& .bowl-16 { transform-origin:16px 26px; }
& .bowl-32 { transform-origin:32px 26px; }
& .bowl-48 { transform-origin:48px 26px; }`+
        move('.bowl-ball','bowling-roll',`21% { transform:translate(-6px,6px) scale(1.3) rotate(-40deg); }
  44% { transform:translate(8px,-9px) scale(.9) rotate(240deg); }
  67%,80% { transform:translate(12px,-18px) scale(.48) rotate(410deg); opacity:0; }
  81% { transform:translateY(18px); opacity:0; }`)+
        [16,32,48].map((x,i)=>move('.bowl-'+x,'bowling-hit'+i,`41% { transform:none; }
  65%,71% { transform:translate(calc(${(i-1)*34}px * var(--power)),${i===1?-48:-32}px) rotate(${[-116,156,118][i]}deg); opacity:0; }
  72% { transform:translateY(-28px); opacity:0; }
  ${89+i*3}% { transform:translateY(2px); opacity:1; }`)).join('')
    }
  ]);

  addFamily('Snack Bar', [
    {
      id:'burgerstack', name:'Burger Stack', label:'Build burger',
      tip:'Tap to toss the layers up and stack them in order.',
      duration:1330, easing:'Ease in-out', intensity:76, fill:'#6A2535', ink:'#FFF1C8',
      icon:'M3 10C3 1 21 1 21 10ZM3 13q2-2 5 0t5 0 5 0 3 0M3 16h18q0 4-4 4H7q-4 0-4-4ZM9 7h.1m4.9 0h.1',
      html:art(44,40,
        area('M3 30h38q0 8-8 8H11q-8 0-8-8Z','#E8913F','bun-base')+
        stroke('M6 27h32','#421A16',8,'bun-meat')+
        area('M2 23v-3h40v3H32l-6 5-7-5Z','#FFCF41','bun-cheese')+
        stroke('M6 19h32','#FF5539',5,'bun-cheese')+
        stroke('M3 16q3-3 6 0t6 0 6 0 6 0 6 0 7 0','#9BDE5E',4,'bun-salad')+
        area('M3 14C3-3 41-3 41 14Z','#FFB250','bun-cap')+
        stroke('M12 9l2-1M19 6h2m4 4 2-1m3-2 1 1','#FFF8C4',2,'bun-cap'))+
        '<span>Build burger</span>',
      css:face(24,'gap:9px;')+
        ['base','meat','cheese','salad','cap'].map((part,i)=>move('.bun-'+part,'burgerstack-'+part,
          `12% { transform:translateY(${i}px); }
  36% { transform:translateY(calc(${12-i*9}px * var(--power))) rotate(${[0,-7,6,-4,8][i]}deg); }
  ${52+i*9}% { transform:translateY(2px); }
  ${62+i*9}% { transform:none; }`)).join('')
    },
    {
      id:'coffeebreak', name:'Coffee Break', label:'Brew',
      tip:'Tap to fill the cup and send curls of steam upward.',
      duration:1460, easing:'Ease in-out', intensity:84, fill:'#FFE5B5', ink:'#45281F',
      icon:'M3 10h14v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 11h2a3 3 0 1 1 0 6h-2M7 7c2-2-2-3 0-5m5 5c2-2-2-3 0-5',
      html:art(48,50,stroke('M34 22h5c10 0 8 13-4 13','#15675B',4)+
        area('M3 17h34v12q0 13-13 13h-8Q3 42 3 29Z','#15675B')+
        area('M7 21h26v8q0 9-9 9h-8q-9 0-9-9Z','#FFF4D9')+
        area('M7 24q6-3 13 0t13 0v5q0 9-9 9h-8q-9 0-9-9Z','#804224','brew-level')+
        stroke('M2 45H39','currentColor',3)+
        [12,20,28].map((x,i)=>stroke(`M${x} 13q3-3 0-6t0-6`,'currentColor',2,'brew-steam brew-s'+i)).join(''))+'<span>Brew</span>',
      css:face(40,'gap:15px;')+`
& .brew-steam { opacity:.52; stroke-dasharray:16; }
& .brew-level { transform-origin:20px 38px; transform:scaleY(.34); }`+
        move('.brew-level','coffeebreak-pour','46%,78% { transform:scaleY(1); }')+
        [0,1,2].map(i=>move('.brew-s'+i,'coffeebreak-wisp'+i,
          `12% { opacity:0; }
  ${16+6*i}% { stroke-dashoffset:16; opacity:0; }
  ${44+6*i}% { stroke-dashoffset:0; opacity:.84; transform:translateY(-1px); }
  ${70+6*i}% { stroke-dashoffset:-16; transform:translateY(calc(-9px * var(--power))); opacity:0; }
  86% { stroke-dashoffset:0; transform:none; opacity:0; }`)).join('')
    },
    {
      id:'donutbite', name:'Donut Bite', label:'Taste',
      tip:'Tap to take a bite and scatter the sprinkles.',
      duration:1140, easing:'Ease in-out', intensity:84, fill:'#FFE0E8', ink:'#521F3B',
      icon:'M21 12a9 9 0 1 1-9-9q-1 4 3 4-1 4 6 5ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 3l1 1m2 3h.1',
      html:'<i class="bite-pastry">'+art(44,44,
        stroke(dot(22,23,13.5),'#C77330',13)+stroke(dot(22,21,13),'#DB3970',12)+
        stroke('M9 21l2 2m0-11 3 1m6-6 1 3m8 1 3-1m2 7 2 2M23 34l3 1m-14-6 2-2','#FFF7C0',2.2)+
        stroke('M15 33l1 2m16-8 2 1M16 15l1-2m11 1 1 2','#70ECD4',2.2))+
        '<i></i><i></i><i></i></i><span>Taste</span>',
      css:face(40)+`
& .bite-pastry { position:relative; display:flex; }
& .bite-pastry i { position:absolute; width:4px; height:6px; border-radius:3px; left:31px; top:12px; background:#CF6336; opacity:0; }
& .bite-pastry i:nth-child(3) { background:#D81766; }
& .bite-pastry i:nth-child(4) { background:#088994; }`+
        move('.story-art','donutbite-nibble',`22% { transform:rotate(-22deg) scale(1.16); clip-path:none; }
  23%,72% { clip-path:polygon(0 0,49% 0,48% 14%,54% 23%,65% 24%,65% 35%,74% 41%,75% 51%,88% 56%,100% 52%,100% 100%,0 100%); }
  32% { transform:rotate(8deg) scale(.89); }
  53% { transform:none; }
  72%,77% { transform:rotate(84deg) scale(0); }
  78% { clip-path:none; transform:rotate(-70deg) scale(0); }
  94% { transform:scale(1.07); }`)+
        [0,1,2].map(i=>move(`.bite-pastry i:nth-child(${i+2})`,'donutbite-crumb'+i,
          `23% { transform:none; opacity:0; }
  29% { opacity:1; }
  46% { transform:translate(calc(${12+i*8}px * var(--power)),${-19+i*6}px) rotate(110deg); opacity:1; }
  71%,100% { transform:translate(calc(${15+i*9}px * var(--power)),${-10+i*10}px) rotate(270deg); opacity:0; }`)).join('')
    }
  ]);

  addFamily('Art Studio', [
    {
      id:'inkloop', name:'Ink Loop', label:'Sketch',
      tip:'Tap to draw a looping underline with the pencil.',
      duration:1420, easing:'Linear', intensity:84, fill:'#D6C8FF', ink:'#291749',
      icon:'M3 17 16 4l4 4L7 21H3ZM13 7l4 4M3 17l4 4M12 20q2-4 5-1t5-2',
      html:art(220,66,stroke('M46 45Q67 50 90 48C121 44 111 63 99 56S150 45 169 49','#7342C9',3.2,'ink-line')+
        area('M46 45l2-10 20-20q3-3 8 2t2 8L58 45Z','currentColor','ink-tool')+
        area('M48 44l2-8 6 6Z','#FBA955','ink-tool')+
        stroke('M55 36l16-16','#F4D97C',3,'ink-tool')+
        stroke('M65 20l8 8','#F7F2FF',2,'ink-tool'),'ink-pad')+
        '<span class="ink-label">Sketch</span>',
      css:`
& .surface { background:var(--fill); color:var(--ink); border-radius:18px; }
& .ink-pad { position:absolute; inset:0; }
& .ink-label { transform:translate(17px,-3px); }
& .ink-line { stroke-dasharray:155; stroke-dashoffset:155; }
& .ink-tool { transform-origin:46px 45px; }`+
        move('.ink-line','inkloop-line',`8% { stroke-dashoffset:155; }
  75%,88% { stroke-dashoffset:0; opacity:1; }
  100% { stroke-dashoffset:0; opacity:0; }`)+
        move('.ink-tool','inkloop-write',`8% { transform:rotate(48deg); }
  27% { transform:translate(44px,3px) rotate(49deg); }
  36% { transform:translate(63px,6px) rotate(46deg); }
  40% { transform:translate(59px,12px) rotate(39deg); }
  44% { transform:translate(52px,11px) rotate(36deg); }
  49% { transform:translate(61px,6px) rotate(45deg); }
  65% { transform:translate(99px,2px) rotate(46deg); }
  75% { transform:translate(123px,4px) rotate(4deg); }
  84% { transform:translate(130px,calc(-14px * var(--power))) rotate(-18deg); opacity:0; }
  85% { transform:translate(-11px,-9px); opacity:0; }`)
    },
    {
      id:'colormixer', name:'Color Mixer', label:'Mix colors',
      tip:'Tap to spin three pigments into a single color and back.',
      duration:1380, easing:'Ease in-out', intensity:78, fill:'#FFF5DA', ink:'#192545',
      icon:'M18 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM13 15a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0Zm9 0a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0Z',
      html:art(44,44,area(dot(22,13,12),'#FFD022','mix-yellow')+
        area(dot(13,29,12),'#16CCFA','mix-cyan')+
        area(dot(31,29,12),'#FF4A97','mix-pink'))+'<span>Mix colors</span>',
      css:face(40)+`
& .story-art { isolation:isolate; }
& .story-art path { mix-blend-mode:multiply; transform-box:fill-box; transform-origin:center; }`+
        move('.story-art','colormixer-spin','65%,100% { transform:rotate(360deg); }')+
        [['yellow',0,9],['cyan',9,-7],['pink',-9,-7]].map(([name,x,y])=>
          move('.mix-'+name,'colormixer-'+name,`19% { transform:translate(calc(${-x}px * var(--power)),calc(${-y}px * var(--power))) scale(.72); }
  52%,67% { transform:translate(${x}px,${y}px) scale(1.34); }
  87% { transform:translate(${-x/3}px,${-y/3}px) scale(.94); }`)).join('')
    },
    {
      id:'bezier', name:'Bézier Handle', label:'Edit curve',
      tip:'Tap to drag the control point and bend the curve.',
      duration:1360, easing:'Ease in-out', intensity:88, fill:'#223367', ink:'#EFFBFF',
      icon:'M3 17C12 17 12 7 21 7M3 14v6H1m20-10h2V4h-2M3 7h9v10h9M10 10h4v4h-4Z',
      html:'<span class="curve-label">Edit curve</span>'+art(220,66,
        stroke('M22 46Q66 62 110 46T198 46','#7EDCFF',2.4,'curve-flex')+
        stroke('M66 62L154 30','#FFAC67',1.25,'curve-flex')+
        area('M19 43h6v6h-6ZM107 43h6v6h-6ZM195 43h6v6h-6Z')+
        area(dot(66,62,3),'#FFAC67','curve-left')+
        area(dot(154,30,3),'#FFAC67','curve-right')+
        area('M155 31l5 18 3-7 8-2Z','#FFFFFF','curve-right')+
        stroke('M155 31l5 18 3-7 8-2Z','#10192B',1.2,'curve-right'),'curve-pad'),
      css:`
& .surface { color:var(--ink); background:var(--fill); border-radius:16px; }
& .curve-pad { position:absolute; inset:0; }
& .curve-label { transform:translateY(-12px); }
& .curve-flex { transform-origin:110px 46px; }`+
        move('.curve-flex','bezier-curve',`43%,58% { transform:scaleY(calc(1 - 1.82 * var(--power))); }
  80% { transform:scaleY(.64); }`)+
        move('.curve-right','bezier-drag',`43%,58% { transform:translateY(calc(29.12px * var(--power))); }
  80% { transform:translateY(5.76px); }`)+
        move('.curve-left','bezier-follow',`43%,58% { transform:translateY(calc(-29.12px * var(--power))); }
  80% { transform:translateY(-5.76px); }`)
    }
  ]);
}
