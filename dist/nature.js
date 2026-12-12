// Each drawing is expanded into standalone SVG and CSS at registration.
{
  const paint = (d, fill, cls='', attrs='') =>
    '<path'+(cls?' class="nat-'+cls+'"':'')+' d="'+d+'" fill="'+fill+'"'+attrs+'/>';
  const stroke = (d, color, width, cls='') => paint(d,'none',cls,
    ' stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"');
  const dot = (x,y,r,fill,cls='') => paint(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,fill,cls);
  const spark = (x,y,r,fill,cls='') => paint(`M${x} ${y-r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}Z`,fill,cls);
  const series = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const draw = (label, body, wide=false) => {
    const [w,h] = wide ? [220,66] : [52,50];
    return `<svg class="nat-${wide?'scene':'art'}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg><span class="nat-text">${label}</span>`;
  };
  const power = v => 'calc('+v+' * var(--power))';
  const skin = (id,base,tracks,wide=false) => (wide ?
    '\n& .nat-scene { position:absolute; inset:0; width:100%; height:100%; }\n& .nat-text { position:relative; }' :
    '\n& .surface { gap:8px; }\n& .nat-art { flex:none; overflow:visible; }') + '\n' + base +
    Object.entries(tracks).map(([key,frames])=>`
&.playing .nat-${key} { animation: ab-${id}-${key} var(--time) var(--ease); }
@keyframes ab-${id}-${key} {
  ${frames}
}`).join('');

  const daisy = (x,y) => series(7,i=>paint(
    `M${x} ${y}c-9 -10 -4 -18 0 -18s9 8 0 18Z`,i%2?'#FFFEF0':'#FFF0CF','petal',
    ` style="--angle:${(i*360/7).toFixed(2)}deg;--pivot:${x}px ${y}px"`))+
    dot(x,y,6,'#EF8B24','disk')+dot(x-1,y-1,4,'#FFD455','disk');

  const seeds = [
    [22,22,-14,-13,32,-43],[29,19,-9,-18,57,-42],[37,18,0,-22,88,48],
    [46,20,6,-17,69,-33],[52,25,13,-10,105,-40],[54,33,17,-4,135,-37],
    [51,41,13,6,74,29],[42,46,7,10,84,34]
  ];
  addFamily('Botanicals', [
    {
      id:'seedling', name:'First Leaves', label:'Grow', tip:'Tap to stretch the stem and unfurl a fresh pair of leaves.',
      duration:1170, easing:'Ease in-out', intensity:82, fill:'#D2F3AE', ink:'#133B26',
      icon:'M12 21v-7M4 21h16M12 15C5 15 3 11 3 6c6 0 9 3 9 9Zm0-3c0-7 3-9 9-9 0 6-3 9-9 9Z',
      html:draw('Grow',
        paint('M5 43q4-5 11-4 8-7 17-1 9-1 13 5Q25 47 5 43Z','#67943B')+
        stroke('M25 42q4-10-1-22','#236940',3,'stem')+
        paint('M26 31Q8 34 5 16Q23 13 26 31Z','#288859','lo')+
        stroke('M14 22l11 9','#BDEB83',1.6,'lo')+
        paint('M24 23Q22 6 45 5 43 25 24 23Z','#1A6844','hi')+
        stroke('M24 23l13-12','#A9DE61',1.6,'hi')+
        paint('M26 39q3-10 13-8-2 10-13 8','#4C9C34','shoot')+
        spark(9,6,4,'#E69F15','sun')+spark(44,24,3,'#FFFFFF','sun')),
      css:skin('seedling',`
& .nat-stem { transform-origin:25px 42px; }
& .nat-shoot { transform-origin:26px 39px; transform:scale(0); }
& .nat-sun { transform-box:fill-box; transform-origin:center; }`,{
        stem:`17% { transform:scaleY(.76); } 53%,74% { transform:scaleY(calc(1 + .3 * var(--power))); }`,
        lo:`17% { transform:translateY(3px) rotate(32deg) scale(.7); transform-origin:26px 31px; }
  53%,74% { transform:translateY(${power('-3.3px')}) rotate(-19deg); transform-origin:26px 31px; }
  0%,100% { transform-origin:26px 31px; }`,
        hi:`0%,100% { transform-origin:24px 23px; }
  17% { transform:translateY(5px) rotate(-35deg) scale(.72); transform-origin:24px 23px; }
  53%,74% { transform:translateY(${power('-5.7px')}) rotate(13deg); transform-origin:24px 23px; }`,
        shoot:'20% { transform:scale(0) rotate(-55deg); } 56%,76% { transform:scale(1.12) rotate(-7deg); }',
        sun:'20% { transform:scale(0); } 56% { transform:scale(1.45) rotate(90deg); }'
      })
    },
    {
      id:'daisies', name:'Daisy Chain', label:'Bloom', tip:'Tap to fold two daisies into buds and open their petals.',
      duration:1080, easing:'Ease in-out', intensity:80, fill:'#F6B3C7', ink:'#541B36',
      icon:'M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0Zm-1-5a4 4 0 1 1 8 0c6-2 8 6 2 7 4 5-3 10-6 5-4 5-10-1-6-5-6-1-4-9 2-7Z',
      html:draw('Bloom',
        paint('M3 12q18 1 26 13Q9 29 3 12Zm43 29q23-1 24 18-18-2-24-18ZM217 54q-18-1-26-13 20-4 26 13Zm-43-29q-23 1-24-18 18 2 24 18Z','#48764C')+
        daisy(38,33)+daisy(182,33)+spark(63,13,5,'#FFFDF5','dust')+spark(157,53,5,'#FFFDF5','dust'),true),
      css:skin('daisies',`
& .nat-petal { transform-origin:var(--pivot); transform:rotate(var(--angle)); }
& .nat-disk, & .nat-dust { transform-origin:center; transform-box:fill-box; }`,{
        petal:`30% { transform:rotate(calc(var(--angle) - 26deg)) scale(.55,calc(1 - .68 * var(--power))); }
  69% { transform:rotate(calc(var(--angle) + 18deg)) scale(1.16); }`,
        disk:'30% { transform:scale(.64); } 74% { transform:scale(1.18); }',
        dust:'35% { transform:scale(0); } 70% { transform:rotate(90deg) scale(1.8); }'
      },true)
    },
    {
      id:'wishseed', name:'Dandelion', label:'Make a wish', tip:'Tap to blow the tiny parachutes off a dandelion.',
      duration:1480, easing:'Ease out', intensity:84, fill:'#265950', ink:'#FFFFE0',
      icon:'M6 22q5-5 4-12M10 10 4 6m-1 3 2-5m5 6V3M7 3h6m-3 7 6-3m-2-2 3 4M10 10l-7 3m0-2v4m7-5 5 5m2-2-4 4m5-14 3 1-1 3',
      html:draw('Make a wish',
        stroke('M22 69Q39 54 37 32','#A9D2A4',2.5,'stalk')+
        stroke('M37 32 21 31m16 1-15 8m15-8-6 14m6-14 3-7m-3 7-8 1m8-1 5 5','#D4EACE',1.2)+
        stroke('M21 27q-4 4 0 8m-1 1q-2 5 5 7m2 2q2 4 8 3','#FFFEDE',2)+
        dot(37,32,3.6,'#E6BA71')+
        seeds.map(([x,y,dx,dy,bx,by],i)=>{
          const a=Math.atan2(y-32,x-37),u=Math.round(4*Math.sin(a)),v=Math.round(4*Math.cos(a));
          return paint(`M${37+Math.round(3*Math.cos(a))} ${32+Math.round(3*Math.sin(a))}L${x} ${y}m${u} ${-v}Q${x+Math.round(4*Math.cos(a))} ${y+Math.round(4*Math.sin(a))} ${x-u} ${y+v}`,
            'none','seed',` stroke="#FFFDE3" stroke-linecap="round" stroke-width="1.7" style="--dx:${dx}px;--dy:${dy}px;--bx:${bx}px;--by:${by}px;--twist:${i%2?75:-55}deg"`);
        }).join(''),true),
      css:skin('wishseed',`
& .nat-text { margin-left:38px; }
& .nat-seed { transform-box:fill-box; transform-origin:center; }
& .nat-stalk { transform-origin:37px 32px; }`,{
        seed:`22% { transform:translate(var(--dx),var(--dy)) rotate(var(--twist)) scale(.74); }
  32% { opacity:1; }
  76% { opacity:0; transform:translate(${power('var(--bx)')},var(--by)) rotate(150deg) scale(.45); }
  82% { opacity:0; transform:scale(.35); }`,
        stalk:'25% { transform:skewX(-13deg); } 53% { transform:skewX(6deg); }'
      },true)
    }
  ]);

  addFamily('Weather', [
    {
      id:'downpour', name:'Downpour', label:'Rain check', tip:'Tap to send a shower from the cloud into a puddle.',
      duration:1220, easing:'Ease in-out', intensity:88, fill:'#A8DDF8', ink:'#103556',
      icon:'M7 14H6a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 1 1 1 7H7Zm1 3-2 4m7-4-2 4m7-4-2 4',
      html:draw('Rain check',
        paint('M6 46a19 2 0 1 0 38 0 19 2 0 1 0-38 0','#63B9E4','pool')+
        stroke('M12 45l-4-3m9 2 2-5m13 5-3-4m9 4 4-3','#F9FFFF',2,'splash')+
        stroke('M17 31l-2 5m18-5-2 5','#0D77CA',3.4,'drops')+
        stroke('M24 34l-2 5','#075499',3.4,'late')+
        paint('M13 26a8 8 0 0 1 0-16 12 12 0 0 1 23 1c12-2 14 15 3 15Z','#FFFFFF','cloud')+
        paint('M5 18q5 8 13 3 8 5 15-1 8 3 13-4 2 11-9 11H14q-8 0-9-9Z','#DFEFFB','cloud')),
      css:skin('downpour',`
& .nat-pool { transform-origin:25px 46px; }
& .nat-splash { opacity:0; }`,{
        cloud:`30% { transform:translate(2px,${power('-6px')}); } 60% { transform:translate(-2px,1px); }`,
        drops:'21%,64% { transform:translate(-5px,11px); opacity:1; } 24%,67% { transform:translate(-5px,11px); opacity:0; } 25%,68% { transform:translate(5px,-14px); opacity:0; } 36%,77% { opacity:1; }',
        late:'39%,81% { transform:translate(-2px,6px); opacity:1; } 41%,83% { opacity:0; transform:translate(-2px,6px); } 43%,85% { opacity:0; transform:translate(4px,-12px); } 53%,95% { opacity:1; }',
        pool:'19%,62% { transform:scaleX(.53); } 34%,79% { transform:scale(1.26,1.4); }',
        splash:'20%,63% { opacity:0; transform:translateY(2px); } 30%,72% { opacity:1; } 46%,89% { opacity:0; transform:translateY(-7px); }'
      })
    },
    {
      id:'sunbow', name:'Rainbow Arch', label:'Brighten', tip:'Tap to paint a rainbow from one cloud to the next.',
      duration:1260, easing:'Ease in-out', intensity:83, fill:'#BDEDE8', ink:'#11403E',
      icon:'M2 16a10 10 0 0 1 20 0m-17 0a7 7 0 0 1 14 0M8 16a4 4 0 0 1 8 0M2 19h5m10 0h5',
      html:draw('Brighten',
        dot(36,12,9,'#FFBE33','sun')+
        stroke('M36-1v-3m10 7 3-3m0 13h3m-27-9-2-2','#EC8A25',2,'sun')+
        ['#F46377','#FFB436','#FFF8D6','#21AF89','#5671D9'].map((color,i)=>{
          const r=23-i*4;
          return stroke(`M${26-r} 34a${r} ${r} 0 0 1 ${r*2} 0`,color,4.35,'band');
        }).join('')+
        paint('M1 42a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9Z','#FFFFFF','west')+
        paint('M38 42a5.5 5.5 0 0 1 0-11 7 7 0 0 1 13 0 5.5 5.5 0 1 1 0 11Z','#FFFFFF','east')),
      css:skin('sunbow',`
& .nat-band { stroke-dasharray:80; }`,{
        band:'0%,100% { stroke-dashoffset:0; } 22%,29% { stroke-dashoffset:80; } 89% { stroke-dashoffset:0; }',
        sun:`24% { transform:translate(${power('-13px')},${power('18px')}); } 80% { transform:translate(5px,-1px); }`,
        west:'27% { transform:translateX(8px); } 60% { transform:translateX(-3px); }',
        east:'27% { transform:translateX(-8px); } 84% { transform:translateX(3px); }'
      })
    },
    {
      id:'snowday', name:'Snow Drift', label:'Chill', tip:'Tap to send flurries swirling between snowy pines.',
      duration:1450, easing:'Linear', intensity:76, fill:'#234773', ink:'#F6FCFF',
      icon:'M3 19h10L9 13h3L8 7l-4 6h3l-4 6Zm5 0v3m10-19v10m-4-7 8 4m0-4-8 4m5 8h.1',
      html:draw('Chill',
        paint('M0 44Q40 31 80 53T220 39V66H0Z','#779AC4')+
        [[25,26],[54,37],[170,39],[197,21]].map(([x,y])=>
          paint(`M${x} ${y}l11 17h-5l9 13h-30l9-13h-5Z`,'#102F46','pine')+
          paint(`M${x} ${y-3}l9 15-9-4-9 4Z`,'#EDF8FF','pine')).join('')+
        paint('M0 50Q39 44 89 59T220 48V66H0Z','#CEE8F8','bank')+
        [[60,11],[156,20],[20,14],[195,9]].map(([x,y])=>stroke(`M${x} ${y-6}v12m-5-9 10 6m-10 0 10-6`,'#FFFFFF',1.8,'flake')).join('')+
        [[32,7],[42,20],[36,38],[62,28],[77,7],[83,40],[135,14],[143,35],[171,8],[181,27],[205,10],[150,2],[186,43]].map(([x,y],i)=>dot(x,y,1+i%3*.4,'#F6FEFF','snow')).join(''),true),
      css:skin('snowday',`
& .nat-pine { transform-box:fill-box; transform-origin:bottom center; }
& .nat-flake { transform-box:fill-box; transform-origin:center; }`,{
        pine:`32% { transform:skewX(${power('-13deg')}); } 70% { transform:skewX(5deg); }`,
        bank:'75% { transform:translateY(-5px); }',
        flake:`38% { transform:translate(${power('16px')},18px) rotate(80deg); }
  74% { opacity:1; } 86% { transform:translate(-4px,49px) rotate(170deg); opacity:0; } 87% { transform:translateY(-11px); opacity:0; }`,
        snow:'32% { transform:translate(7px,15px); opacity:1; } 59% { transform:translate(16px,34px); opacity:0; } 60% { transform:translate(-12px,-25px); opacity:0; } 78% { opacity:1; }'
      },true)
    }
  ]);

  addFamily('Cosmos', [
    {
      id:'eclipse', name:'Solar Eclipse', label:'Eclipse', tip:'Tap to glide the moon across the sun and expose the corona.',
      duration:1480, easing:'Ease in-out', intensity:88, fill:'#282345', ink:'#FFF3CC',
      icon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
      html:draw('Eclipse',
        series(16,i=>paint('M24.4 11 26 1 27.6 11Z',i%2?'#FFA143':'#FFE89E','ray',` style="--spin:${22.5*i}deg"`))+
        dot(26,25,17,'#FF7F39','glow')+dot(26,25,15,'#FFD55F')+dot(26,25,13,'#FFF4BC')+
        dot(37,23,13.6,'#171630','moon')+
        spark(39,31,7,'#FFFFFF','glint')),
      css:skin('eclipse',`
& .nat-ray { transform-origin:26px 25px; transform:rotate(var(--spin)); scale:.77; }
& .nat-glow { filter:blur(4px); }
& .nat-glint { opacity:0; transform-origin:39px 31px; }`,{
        moon:'38%,62% { transform:translate(-11px,2px); } 82% { transform:translate(-23px,4px); opacity:1; } 89% { transform:translate(-31px,5px); opacity:0; } 90% { transform:translate(11px,-2px); opacity:0; }',
        glow:'49% { filter:blur(8px); }',
        ray:`34%,64% { scale:calc(1 + .17 * var(--power)); rotate:${power('40deg')}; }`,
        glint:'26% { opacity:0; transform:scale(.15); } 40% { opacity:1; transform:scale(1.225) rotate(45deg); } 59% { opacity:0; transform:scale(.2) rotate(95deg); }'
      })
    },
    {
      id:'meteorfall', name:'Meteor Shower', label:'Stargaze', tip:'Tap to send two waves of shooting stars across the sky.',
      duration:1320, easing:'Linear', intensity:84, fill:'#241846', ink:'#FCF7FF',
      icon:'M21 3 11 13m4-10-4 4m10 2-4 4M7 10l1.5 4.5L13 16l-4.5 1.5L7 22l-1.5-4.5L1 16l4.5-1.5Z',
      html:draw('Stargaze',
        [[26,38],[8,15],[56,39],[40,53],[77,53],[88,11],[142,16],[186,34],[209,46],[161,43],[196,56],[153,54]].map(([x,y],i)=>dot(x,y,1+.38*(i%3),'#C0ABF9','stars')).join('')+
        [[42,29,33],[174,50,31],[61,10,16],[198,15,15],[126,58,14]].map(([x,y,l],i)=>{
          const cls=i<2?'comet':'streak';
          return paint(`M${x-1} ${y-2}l${l+1} ${2-l*.67}L${x+2} ${y+2}Z`,i%2?'#FFAA99':'#A390FF',cls)+spark(x,y,i<2?6:3.5,'#FFFCDD',cls);
        }).join(''),true),
      css:skin('meteorfall',`
& .surface { background:radial-gradient(ellipse at 12% 110%,#6242C888,transparent 56%),linear-gradient(155deg,#0002,transparent 61%,#8B386D66),var(--fill); }`,{
        comet:`36% { opacity:1; transform:translate(${power('-48px')},27px); }
  40% { opacity:0; transform:translate(-54px,33px); } 41% { opacity:0; transform:translate(73px,-45px); }
  62% { opacity:1; }`,
        streak:'18% { transform:translate(0,0); } 55% { transform:translate(-50px,34px); opacity:0; } 56% { transform:translate(48px,-31px); opacity:0; } 72% { opacity:1; }',
        stars:'20%,70% { opacity:.28; } 41%,84% { opacity:1; }'
      },true)
    },
    {
      id:'saturn', name:'Saturn Tilt', label:'Explore', tip:'Tap to tip the rings edge-on and watch the cloud bands turn.',
      duration:1370, easing:'Ease in-out', intensity:86, fill:'#252F60', ink:'#FCF4FF',
      icon:'M5 14A7.5 7.5 0 0 1 18 7m1 4a7.5 7.5 0 0 1-13 6M5 12c-9 8 2 7 10 2S24 4 17 6',
      html:draw('Explore',
        stroke('M1 25a25 8 0 0 1 50 0','#BAB6FA',4,'hoop')+
        dot(26,25,16,'#FEBA76')+
        paint('M16 13Q25 17 38 15L41 19Q26 22 13 17ZM11 21Q22 26 41.8 24L41 30Q25 32 10.6 26ZM12 31Q20 36 39 33L36 37Q27 39 15 36Z','#E98565','bands')+
        paint('M15 13a16 16 0 1 1 3 26q22-3 16-20-6-11-19-6','#84285845')+
        stroke('M1 25a25 8 0 0 0 50 0','#FFEBD2',4,'hoop')+
        stroke('M-2 25a28 11 0 0 0 56 0','#C7B8F9',1.5,'hoop')+
        spark(7,5,4,'#FFFCBE','dust')+spark(45,44,4,'#FFF6FF','dust')),
      css:skin('saturn',`
& .nat-hoop { transform-origin:26px 25px; transform:rotate(-21deg); }
& .nat-bands { transform-origin:26px 25px; transform:rotate(-21deg); }
& .nat-dust { transform-box:fill-box; transform-origin:center; }`,{
        hoop:`31% { transform:rotate(1deg) scaleY(.18); }
  64% { transform:rotate(${power('36deg')}) scaleY(1.32); }`,
        bands:`31% { transform:rotate(1deg); } 64% { transform:rotate(${power('36deg')}); }`,
        dust:'30% { transform:scale(.33); } 68% { transform:scale(1.45) rotate(48deg); }'
      })
    }
  ]);

  addFamily('Wildlife', [
    {
      id:'peekcat', name:'Cat Peek', label:'Say hello', tip:'Tap to coax the cat up for a blink and a paw wave.',
      duration:1430, easing:'Ease in-out', intensity:90, fill:'#FFCC91', ink:'#442344',
      icon:'M4 12 3 4l6 3q3-1 6 0l6-3-1 8c4 13-20 13-16 0Zm4 1v1m8-1v1m-5 2 1 1 1-1m-9 0-2 1m18-1 2 1',
      html:draw('Say hello',
        paint('M7 32 5 12q1-3 4-1l10 8q6-2 12 0l10-8q4-1 4 3l-2 18q11 28-18 28T7 32Z','#3C2943','face')+
        paint('M10 17l7 6-7 3Zm30 0-7 6 7 3Z','#FF9DAB','face')+
        dot(16,33,4.7,'#FFF8C3','eyes')+dot(34,33,4.7,'#FFF8C3','eyes')+
        dot(17,33,2.6,'#291A36','eyes')+dot(35,33,2.6,'#291A36','eyes')+
        paint('M22 37q3-2 6 0l-3 3Z','#FDA0B1','face')+
        stroke('M25 40q-2 4-5 1m5-1q2 4 5 1M12 39 1 37m11 5L1 44m37-5 11-2m-11 5 11 2','#FFEDD9',1.4,'face')+
        paint('M0 61V50a8 8 0 0 1 16 0v11Z','#FFF5DD','paw')+
        paint('M34 61V50a8 8 0 0 1 16 0v11Z','#FFF5DD','wave')+
        dot(42,52,3.8,'#EA8792','wave')+dot(39,47,1.5,'#EA8792','wave')+dot(45,47,1.5,'#EA8792','wave')),
      css:skin('peekcat',`
& .nat-eyes { transform-origin:25px 33px; }
& .nat-wave { transform-origin:42px 57px; }`,{
        face:`27%,76% { transform:translateY(${power('-12px')}); }`,
        eyes:`27%,35%,49%,76% { transform:translateY(${power('-12px')}) scaleY(1); }
  42% { transform:translateY(${power('-12px')}) scaleY(.1); }`,
        wave:`32% { transform:translateY(0); }
  51%,72% { transform:translateY(${power('-18px')}) rotate(19deg); }
  61% { transform:translateY(${power('-16px')}) rotate(-12deg); }`,
        paw:'34%,73% { transform:translateY(-4px); }'
      })
    },
    {
      id:'flutter', name:'Butterfly', label:'Flutter', tip:'Tap for a butterfly to beat its wings and lift off.',
      duration:1230, easing:'Ease in-out', intensity:83, fill:'#E5D7FF', ink:'#39224F',
      icon:'M12 12Q1-3 2 9q0 5 5 5c-7 7 3 11 5 1 2 10 12 6 5-1 5 0 5-5 5-5Q23-3 12 12Zm0 0V8L9 5m3 3 3-3',
      html:draw('Flutter',
        stroke('M26 21Q26 12 20 10m6 11q1-9 6-11','#382249',1.8)+
        paint('M25 27C-5-2 3 4 2 12-1 23 5 31 13 30 2 42 19 52 25 32Z','#582E79','left')+
        paint('M25 27Q3 2 6 17 7 27 25 27M23 30Q9 31 13 38T23 30','#EE82C6','left')+
        dot(11,20,3,'#FFCD6F','left')+
        paint('M27 27C57-2 49 4 50 12 53 23 47 31 39 30 50 42 33 52 27 32Z','#582E79','right')+
        paint('M27 27Q49 2 46 17 45 27 27 27M29 30Q43 31 39 38T29 30','#EE82C6','right')+
        dot(41,20,3,'#FFCD6F','right')+
        stroke('M26 21v14','#362048',4)+
        dot(26,20,3,'#362048')+spark(-3,33,4,'#FFFFFF','pollen')+spark(50,40,3,'#AC74E2','pollen')),
      css:skin('flutter',`
& .nat-left, & .nat-right { transform-origin:26px 27px; }`,{
        left:'14%,43%,73% { transform:skewY(18deg) scaleX(.24); } 29%,58%,88% { transform:skewY(-5deg) scaleX(1.05); }',
        right:'14%,43%,73% { transform:skewY(-18deg) scaleX(.24); } 29%,58%,88% { transform:skewY(5deg) scaleX(1.05); }',
        art:`32% { transform:translate(-5px,${power('-10px')}) rotate(-9deg); }
  71% { transform:translate(5px,${power('-6px')}) rotate(8deg); }`,
        pollen:'50% { transform:translateY(14px); opacity:0; } 60% { transform:translateY(-10px); opacity:0; }'
      })
    },
    {
      id:'frogcatch', name:'Frog Catch', label:'Catch', tip:'Tap to flick the frog’s tongue at the little fly.',
      duration:1120, easing:'Ease in-out', intensity:85, fill:'#F1F4AE', ink:'#214827',
      icon:'M6 10a4 4 0 1 1 6-4 4 4 0 1 1 6 4q5 4 2 8c-3 4-13 4-16 0q-3-4 2-8Zm2-4h.1m7.9 0h.1M8 14q4 5 8 0',
      html:draw('Catch',
        paint('M1 44q18-7 39-1l9-1-4 4q-16 6-44-2Z','#73B747','pad')+
        paint('M1 34q1-9 8-11 12-9 25 0 9 2 9 12 0 9-22 9Q0 44 1 34Z','#369348')+
        paint('M5 35q20-9 35 0-4 8-18 8Q7 43 5 35','#D2EB74')+
        [11,32].map(x=>dot(x,22,9,'#369348')+dot(x,22,6.6,'#FFFFF4')+dot(x+2,20,3,'#1C3030','pupil')).join('')+
        dot(8,31,2.8,'#F5B46A')+dot(35,31,2.8,'#F5B46A')+
        stroke('M13 33q9 7 18 0','#244622',2.1,'mouth')+
        stroke('M24 36Q36 24 46 6','#E9627C',3.9,'tongue')+
        paint('M46 6Q36 0 42-1q3 0 4 7 1-8 5-7t-5 7Z','#84BDBC','fly')+dot(46,6,2.7,'#2E2243','fly')),
      css:skin('frogcatch',`
& .nat-tongue { transform-origin:24px 36px; transform:scale(0); }
& .nat-fly { transform-origin:46px 6px; }
& .nat-mouth { transform-origin:22px 35px; }
& .nat-pad { transform-origin:22px 44px; }`,{
        tongue:'31%,62% { transform:scale(0); } 43%,48% { transform:scale(1); }',
        fly:`16% { transform:translate(${power('-13px')},2px) rotate(-27deg); }
  31% { transform:translate(2px,6px); } 42%,48% { transform:translate(0,0); opacity:1; }
  62% { transform:translate(-22px,30px) scale(.22); opacity:0; } 70% { transform:translate(16px,-8px); opacity:0; }`,
        pupil:'15% { transform:translateX(-2px); } 41% { transform:translateX(1px); } 62% { transform:translate(-3px,3px); }',
        mouth:'35%,64% { transform:scale(.49,1.5); }',
        pad:'35% { transform:scale(.91,1.4); } 66% { transform:scale(1.1,.7); }'
      })
    }
  ]);

  addFamily('Undersea', [
    {
      id:'oyster', name:'Pearl Shell', label:'Reveal', tip:'Tap to open the shell and lift a pearl into the light.',
      duration:1380, easing:'Ease in-out', intensity:86, fill:'#613B72', ink:'#FFF1E8',
      icon:'M12 17Q2 16 2 11a4 4 0 0 1 4-4q0-5 6-3 6-2 6 3 4 0 4 4 0 5-10 6ZM6 7l4 7m8-7-4 7m-7 3-1 3q6 2 12 0l-1-3',
      html:draw('Reveal',
        paint('M3 33q2-13 23-13t23 13q-3 11-23 11T3 33Z','#8B3264')+
        paint('M4 32Q2 14 8 14q-1-7 7-6 4-7 11-3 8-4 11 3 9-1 8 6 7 0 3 18Q26 43 4 32Z','#FFB1AD','lid')+
        stroke('M8 17l13 16M15 10l8 21m3-24v23m11-20-8 21m15-14L31 33','#DD7298',2,'lid')+
        dot(26,32,9.5,'#C6C9FD','pearl')+dot(25,30,8.5,'#FFF5E1','pearl')+dot(21,28,2.8,'#FFFFFF','pearl')+
        paint('M2 30Q25 40 50 30 46 48 26 47T2 30Z','#EF8296')+
        stroke('M2 30Q25 40 50 30','#FFD7B7',3)+
        stroke('M12 37l4 5m5-4 1 6m8-6-1 6m10-7-4 5','#BE5587',1.8)+
        spark(36,10,7,'#FFFFFF','spark')+spark(11,20,4,'#FFF6BD','spark')),
      css:skin('oyster',`
& .nat-lid { transform-origin:26px 34px; transform:scaleY(.61); }
& .nat-pearl { transform-origin:26px 32px; transform:scale(.64); }
& .nat-spark { transform-box:fill-box; transform-origin:center; opacity:0; }`,{
        lid:'14% { transform:scaleY(.33); } 39%,82% { transform:scaleY(1.04); }',
        pearl:`20% { transform:scale(.38); }
  54%,70% { transform:translateY(${power('-20px')}) scale(1.1); }`,
        spark:'36%,84% { opacity:0; transform:scale(.06); } 58% { opacity:1; transform:scale(1.22) rotate(90deg); }'
      })
    },
    {
      id:'whalespout', name:'Whale Spout', label:'Splash', tip:'Tap to watch a blue whale send a fountain over its head.',
      duration:1320, easing:'Ease in-out', intensity:82, fill:'#B2E9FF', ink:'#102E51',
      icon:'M2 14a6 6 0 0 1 11-3q3 4 6 2l-2-4 3 1 2-2q0 12-12 12-8 0-8-6Zm5-1h.1M8 5Q7 2 4 3m4 2q1-3 4-2',
      html:draw('Splash',
        paint('M42 31Q42 20 36 17q6-2 10 4 1-6 8-6-1 8-5 10l-2 9Z','#1F73BF','tail')+
        stroke('M17 20Q15 4 2 9m15 11Q18-2 30 4m-13 16q-2-8-8-5','#229CD9',2.5,'spray')+
        dot(2,9,2.6,'#229CD9','drop')+dot(30,4,2.8,'#229CD9','mist')+dot(8,4,1.8,'#FFFFFF','drop')+dot(24,9,2,'#FFFFFF','mist')+
        paint('M1 31C1 15 19 12 28 22Q40 37 49 25q-2 19-26 19Q1 44 1 31Z','#1F73BF','body')+
        paint('M1 31q5 7 15 2 9 7 25 4-8 9-23 7T1 31Z','#FFFCEB','body')+
        dot(11,28,2.3,'#092C57','body')+
        paint('M21 31q12 0 13 9-8 2-13-9Z','#115088','body')+
        stroke('M1 44q6 5 12 0 6 5 12 0 6 5 12 0 6 5 12 0','#5DC6E0',2.8,'waves')),
      css:skin('whalespout',`
& .nat-tail { transform-origin:43px 32px; }
& .nat-spray { transform-origin:17px 18px; transform:scale(.55); }
& .nat-drop, & .nat-mist { opacity:0; }`,{
        body:'19% { transform:translateY(3px); } 48%,67% { transform:translateY(-2px); }',
        tail:'21%,80% { transform:rotate(20deg); } 50% { transform:rotate(-19deg); }',
        spray:`19% { transform:scale(.15); } 44%,54% { transform:scale(1,calc(.72 + .56 * var(--power))); }
  72% { transform:scale(.12); }`,
        drop:'38% { opacity:0; } 54% { transform:translate(-2px,-6px); opacity:1; } 84% { transform:translate(-9px,18px); opacity:0; }',
        mist:'43% { opacity:0; } 54% { transform:translate(1px,-4px); opacity:1; } 84% { transform:translate(12px,18px); opacity:0; }',
        waves:'43% { transform:translateX(-6px); } 74% { transform:translateX(5px); }'
      })
    },
    {
      id:'jellydrift', name:'Jelly Drift', label:'Drift', tip:'Tap to watch a jellyfish pulse upward through the bubbles.',
      duration:1470, easing:'Ease in-out', intensity:78, fill:'#125267', ink:'#DCFFFC',
      icon:'M3 12a9 9 0 1 1 18 0q-2 3-5 0-4 3-8 0-3 3-5 0ZM7 16q-2 2 0 5m5-5q2 2 0 5m5-5q-2 2 0 5',
      html:draw('Drift',
        stroke('M12 23q7 5 1 10t1 10m15-20q-5 7 1 12t0 11','#DB91E0',2.6,'silk')+
        stroke('M20 24q-4 6 1 12t0 12m17-25q-5 4 0 9t-1 9','#FFBFB6',3,'arms')+
        paint('M7 24C7-2 45-2 45 24q-5 9-12 1-7 9-14 0-7 8-12-1Z','#FD9FC0','bell')+
        paint('M7 24q15-7 38 0-5 9-12 1-7 9-14 0-7 8-12-1Z','#CF75BF','bell')+
        stroke('M13 17q3-7 10-8','#FFE4D4',3,'bell')+
        stroke('M47 33a3 3 0 1 0 6 0 3 3 0 1 0-6 0M0 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0','#93EAF1',1.6,'bubble')),
      css:skin('jellydrift',`
& .nat-bell, & .nat-silk, & .nat-arms { transform-origin:26px 24px; }`,{
        bell:'22%,69% { transform:scale(1.2,.71); } 40%,84% { transform:scale(.75,1.09); }',
        art:`22% { transform:translateY(5px); } 47% { transform:translate(2px,${power('-8px')}); } 69% { transform:translateY(-3px); } 87% { transform:translateY(${power('-9px')}); }`,
        silk:'22%,69% { transform:skewX(27deg) scale(1.1,.78); } 47%,86% { transform:skewX(-15deg) scale(.73,1.2); }',
        arms:'22%,69% { transform:skewX(-22deg) scale(1.2,.79); } 47%,86% { transform:skewX(18deg) scale(.74,1.13); }',
        bubble:'55% { opacity:1; } 69% { opacity:0; transform:translateY(-22px); } 70% { opacity:0; transform:translateY(22px); }'
      })
    }
  ]);
}
