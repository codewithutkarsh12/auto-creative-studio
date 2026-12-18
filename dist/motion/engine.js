/* AUTO Motion Lab. Browser and CommonJS entry, no external runtime. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AutoMotion = factory();
})(typeof window === 'object' ? window : null, function createMotion() {
  'use strict';
  const studies = [
    ['editorial-entrance','Editorial entrance','Typography','Lift','px',8,80,36,1.8,1,0],
    ['architectural-hinge','Architectural hinge','Paper / CSS 3D','Fold angle','°',0,85,57,4,1,2],
    ['contour-field','Contour field','Topography','Amplitude','%',0,100,65,7,.36,1],
    ['exploded-assembly','Exploded assembly','Product / CSS 3D','Separation',' px',0,90,76,3.6,1,3],
    ['three-part-narrative','Three-part narrative','Scroll story','Symbol size','%',30,100,68,6,0,0],
    ['light-through-time','Light through time','Atmosphere','Sun size','%',20,100,67,8,1,0],
    ['orbit-weave','Orbit weave','Geometric print','Loops','',5,35,21,5,.27,3],
    ['signal-grid','Signal grid','Halftone','Density','',12,50,32,5,.31,1],
    ['ribbon-relay','Ribbon relay','Kinetic sculpture','Twist','°',90,720,430,6,.48,2],
    ['driftlab-hero','Driftlab','Interactive type','Drift range','%',0,100,74,10,0,4]
  ].map(([id,name,kind,label,unit,min,max,amount,duration,progress,grade],i)=>
    Object.freeze({id,name,kind,label,unit,min,max,amount,duration,progress,grade,phase:i<6?2:3}));
  // Far shadow, body, midtone, glow and paper.
  const palettes=Object.freeze({
    Ember:['#161732','#503269','#c45470','#ff9450','#fff0b2'],
    Lagoon:['#081f31','#125164','#16a7a1','#90edc6','#fff3c1'],
    Saffron:['#281522','#853846','#e86636','#ffbb41','#fff1ca'],
    Iris:['#171439','#433790','#7660e7','#e4a0ef','#fff2dc'],
    Bloom:['#24163e','#942678','#fa5798','#ffb8d3','#ffeaff']
  });
  Object.freeze(studies);
  Object.values(palettes).forEach(Object.freeze);
  const eases=Object.freeze(['Linear','Smooth','Ease out']);
  const registry={schema:'auto.motion',version:1,studies,palettes,eases};
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const study=id=>studies.find(s=>s.id===id);
  function normalize(input={}) {
    if(!input||typeof input!=='object'||Array.isArray(input)) throw Error('Expected a settings object');
    const allowed=['id','palette','ease','amount','duration','progress','reduced','loop'];
    for(const key of Object.keys(input)) if(!allowed.includes(key)) throw Error('Unsupported setting: '+key);
    const s=study(input.id===undefined?'driftlab-hero':input.id);
    if(!s) throw Error('Unknown study');
    const {palette=Object.keys(palettes)[s.grade],ease='Smooth',amount=s.amount,duration=s.duration,progress=s.progress,loop=false,reduced=false}=input;
    if(!Object.keys(palettes).includes(palette)||!eases.includes(ease)) throw Error('Invalid grade or easing');
    if(![amount,duration,progress].every(Number.isFinite)||typeof loop!=='boolean'||typeof reduced!=='boolean') throw Error('Invalid parameter type');
    return {id:s.id,palette,ease,amount:Math.round(clamp(amount,s.min,s.max)),duration:clamp(duration,1,12),progress:clamp(progress),loop,reduced};
  }
  const {sin,cos,PI,abs,pow}=Math, tau=2*PI;
  const ease=(t,e)=>e==='Linear'?t:e==='Smooth'?t*t*(3-2*t):1-pow(1-t,3);
  function mix(a,b,t){
    const n=(s,i)=>parseInt(s.slice(i,i+2),16);
    return '#'+[1,3,5].map(i=>Math.round(n(a,i)*(1-t)+n(b,i)*t).toString(16).padStart(2,'0')).join('');
  }
  function ramp(g,...colors){
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function circle(g,x,y,r,fill){
    g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  }
  // Fixed seeds keep terrain and reflections stationary during a seek.
  function landscape(g,w,h,t,a,p){
    const [ink,shadow,rose,fire,cream]=p;
    const noon=sin(PI*t),dawn=(1-t)*(1-noon);
    const sky=mix(mix(shadow,rose,dawn*.78),'#58b6d8',noon);
    const sunX=w*(.31+.38*t),sunY=h*(.425-.26*noon),sea=h*.681;
    const radius=Math.min(w,h)*(.065+a*.00083);
    let seed=193;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    g.fillStyle=ramp(g.createLinearGradient(0,0,0,sea),sky,mix(rose,'#badde4',noon),mix(fire,cream,noon*.78),cream);
    g.fillRect(0,0,w,h);
    const glow=g.createRadialGradient(sunX,sunY,0,sunX,sunY,radius*2.45);
    g.fillStyle=ramp(glow,cream+'bd',fire+'59',fire+'00');g.fillRect(0,0,w,sea);
    // Long cloud wisps, cut through the disc at the horizon.
    for(let i=0;i<42;i++){
      let x=rand()*1.36*w-.3*w+(t-.5)*w*.065,y=h*(.11+.41*rand()),l=w*(.028+rand()*.26);
      g.fillStyle=cream+'31';g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+l*.53,y-h*.009*rand(),x+l,y);g.fill();
    }
    circle(g,sunX,sunY,radius,cream);
    g.save();g.clip();g.fillStyle=mix(fire,cream,noon);
    for(let i=0;i<6;i++) g.fillRect(sunX-radius,sunY+radius*(.18+i*.135),radius*2, radius*(.011+i*.009));
    g.restore();
    function ridge(f,layer){
      const k=f*tau;
      return h*(.427+layer*.041+(.087+.023*layer)*cos(k*.83-2.52)+.036*sin(k*(1.65+layer*.21)+layer*3.44)+.024*sin(k*4+layer*3.3)+.011*cos(k*10+layer*.9)+.005*sin(k*22)+.003*cos(k*41));
    }
    for(let layer=0;layer<5;layer++){
      const color=[mix(rose,fire,.59),mix(rose,shadow,.18),mix(rose,shadow,.57),shadow,mix(ink,shadow,.42)][layer];
      g.fillStyle=mix(color,layer<3?'#80b2bb':'#1b6568',noon*.61);g.beginPath();g.moveTo(0,sea+1);
      for(let j=0;j<=284;j++){
        const f=j/284;g.lineTo(f*w,Math.min(sea,ridge(f,layer)+(.5-rand())*h*.008));
      }
      g.lineTo(w,sea+1);g.closePath();g.fill();
    }
    g.fillStyle=ramp(g.createLinearGradient(0,sea,0,h),mix(fire,cream,.33),mix(rose,'#4f9aa0',noon),ink);g.fillRect(0,sea,w,h-sea);
    for(let i=0;i<260;i++){
      const f=rand(),x=rand()*w,y=sea+(h-sea)*f;
      g.fillStyle=i%2?ink+'30':cream+'35';g.fillRect(x,y,w*(.01+.18*rand()),.55+f*1.1);
    }
    for(let i=0;i<92;i++){
      const f=rand(),y=sea+f*(h-sea),span=radius*(.4+.95*f);
      g.fillStyle=cream+(i%3?'a4':'5e');
      g.fillRect(sunX+span*(rand()-.6)+sin(i+t*7)*span*.19,y,span*(.16+rand()*.44),.7+rand()*h*.005);
    }
    function cape(side,base,len,height,count,color){
      g.save();if(side){g.translate(w,0);g.scale(-1,1)}
      const edge=f=>h*(base-height*(1-f)**1.6+.007*sin(19*f));
      g.fillStyle=color;g.beginPath();g.moveTo(0,base*h);
      for(let j=0;j<=80;j++)g.lineTo(w*len*j/80,edge(j/80));
      g.lineTo(0,(base+.018)*h);g.fill();
      for(let i=0;i<count;i++){
        const f=rand()*.96,x=f*w*len,y=edge(f)+h*.008;
        const v=h*(.018+rand()*height*.7)*(1-f);
        g.beginPath();g.moveTo(x,y-v);
        for(let s of [1,-1]){
          g.moveTo(x,y-v);
          for(let j=1;j<6;j++){
            g.lineTo(x+s*v*(.05+j*.021),y-v+j*v/5);
            g.lineTo(x+s*v*.025,y-v+(j-.75)*v/5);
          }
          g.lineTo(x,y);g.closePath();
        }
        g.fill();
      }
      g.restore();
    }
    cape(1,.72,.31,.125,78,mix(ink,shadow,.34));
    cape(0,.785,.47,.178,116,ink);
    cape(1,.91,.44,.17,100,ink);
    cape(0,1.06,.72,.184,110,ink);
    // A single boat provides scale.
    g.save();g.translate(w*(.46+.08*t),h*.81);
    const l=Math.min(w,h)*.085;g.fillStyle=ink;g.beginPath();g.moveTo(-l*.52,0);g.lineTo(l*.52,0);g.lineTo(l*.28,l*.114);g.lineTo(-l*.36,l*.114);g.fill();
    g.beginPath();g.moveTo(0,-l*1.14);g.lineTo(0,-2);g.lineTo(-l*.45,-2);g.fill();
    g.fillStyle=cream;g.beginPath();g.moveTo(2,-l*.92);g.lineTo(2,-2);g.lineTo(l*.46,-2);g.fill();g.restore();
    g.strokeStyle=ink;g.lineWidth=Math.max(1,h*.003);g.lineCap='round';
    for(let i=0;i<5;i++){
      const x=w*(.11+i*.039+t*.135),y=h*(.24+.033*sin(i*1.7)+i*.009),l=h*(.019-i*.0015);
      g.beginPath();g.moveTo(x-l,y-l*.46);g.quadraticCurveTo(x-l*.28,y-l*.51,x,y);
      g.quadraticCurveTo(x+l*.37,y-l*.74,x+l,y-l*.78);g.stroke();
    }
  }
  function print(g,w,h,t,a,p,id){
    const r=Math.min(w,h);g.fillStyle=p[0];g.fillRect(0,0,w,h);g.save();
    g.translate(w/2,h/2);
    if(id==='orbit-weave'){
      g.rotate(tau*t);g.lineWidth=Math.max(1,r*.004);
      for(let i=0;i<a;i++){
        const f=i/a;g.rotate(tau/a);
        g.strokeStyle=ramp(g.createLinearGradient(-r*.3,0,r*.3,0),p[1],p[3],p[4],p[2]);
        g.beginPath();g.ellipse(r*(.15+.024*sin(t*tau)),0,r*.267,r*(.115+.07*cos(t*tau+f*tau*3)),.55*sin(t*tau+f*tau*2),0,tau);g.stroke();
      }
    }else if(id==='signal-grid'){
      const d=Math.max(w,h)/a;
      g.fillStyle=ramp(g.createLinearGradient(-w/2,h*.2,w/2,-h*.2),p[2],p[3],p[4],p[2]);
      for(let i=-Math.ceil(w/2/d);i<=w/2/d;i++)
        for(let j=-Math.ceil(h/2/d);j<=h/2/d;j++){
          const x=i*d,y=j*d;
          const k=.5+.5*sin(Math.hypot(x+.2*w*cos(t*tau),y+.18*h*sin(t*tau))/r*16-t*tau*2+1.5*cos(x/r*7+t*tau));
          g.save();g.translate(x,y);g.rotate(k*2+t*tau);g.beginPath();
          g.ellipse(0,0,d*(.08+.423*k),d*(.065+.22*k),0,0,tau);g.fill();g.restore();
        }
    }else{
      // Rotating foil vanes, shaded independently across their thickness.
      g.rotate(-.36);const length=Math.min(w*.78,r*1.27);
      for(let i=0;i<74;i++){
        const f=i/73,angle=tau*t+f*a/180*PI, v=sin(angle),b=cos(angle);
        const x=length*(f-.5),y=r*.145*sin(tau*(f+t)),height=r*(.065+.22*abs(v));
        const width=length/92;
        g.save();g.translate(x,y);g.rotate(b*.32);g.fillStyle=ramp(g.createLinearGradient(0,-height,0,height),p[2],p[4],p[3],p[1],p[2]);
        g.fillRect(-width/2,-height,width,height*2);g.restore();
      }
    }g.restore();
  }

  // An original procedural study. Noise texture is cached per viewport and grade.
  function driftRenderer(){
    let backdrop,gradeCache;
    function sky(w,h,p){
      const tile=document.createElement('canvas');tile.width=clamp(Math.round(w*.7),60,560);tile.height=clamp(Math.round(h*.7),40,480);
      const ctx=tile.getContext('2d'),W=tile.width,H=tile.height,data=ctx.createImageData(W,H);
      let seed=734;
      const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
      const lut=Array.from({length:65536},random);
      function noise(x,y){
        const i=Math.floor(x),j=Math.floor(y),u=ease(x-i,'Smooth'),v=ease(y-j,'Smooth');
        const at=(a,b)=>lut[((j+b)*256+i+a)&65535];
        return ((1-u)*at(0,0)+u*at(1,0))*(1-v)+((1-u)*at(0,1)+u*at(1,1))*v;
      }
      const channels=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
      const top=channels(p===palettes.Bloom?'#9eabed':mix(p[1],'#ffffff',.53));
      const low=channels(p===palettes.Bloom?'#fed5e9':mix(p[3],p[4],.41));
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const u=x/W,v=y/H,offset=(y*W+x)*4;
        let f=0,k=.5;
        for(let l=0;l<7;l++,k*=.5)f+=k*noise((u*1.8+.31)/k,(v*2.8+1.4)/k);
        const clouds=clamp((f-.48+.18*abs(u-.5)+.09*v)*4)*.9;
        const grain=(random()-.5)*9;
        for(let n=0;n<3;n++) data.data[offset+n]=(top[n]*(1-v)+low[n]*v)*(1-clouds)+clouds*(n===1?246:255)+grain;
        data.data[offset+3]=255;
      }
      ctx.putImageData(data,0,0);return tile;
    }
    function medusa(g,t,p){
      const wave=t*tau*4, pulse=sin(wave),coral=p[2],pink=p[3],violet=p[1];
      const ink=mix(violet,'#8f1439',.3);
      g.lineCap='round';
      const tent=(i,y)=>i*3.7+sin(y*.088+wave+i)*y*.045+sin(y*.029-wave*.5+i*.5)*y*.112+sin(y*.015+wave*.5)*y*.12+y*.108;
      // Hairline filaments trail the bell with a phase delay.
      const strand=ramp(g.createLinearGradient(0,0,0,241),ink+'dd',coral+'bc',pink+'38');
      for(let i=-19;i<=19;i++){
        const length=108+98*(.5+.5*sin(i*23.4))+(19-abs(i))*2.7;
        g.beginPath();
        for(let y=0;y<length;y+=4)g.lineTo(tent(i,y),y);
        g.lineWidth=.42+(i+20)%4*.18;
        g.strokeStyle=strand;g.stroke();
      }
      // Scalloped oral arms, each a two-sided ribbon.
      for(let i=-3;i<=3;i++){
        const len=142+36*cos(i*2.8)+21*sin(i*12.51);
        const edge=(y,d)=>{
          const bend=sin(y*.18+wave+i*3.78);
          const radius=(9+4*sin(y*.51+i)+2*sin(y*1.51))*(1-y/len);
          return tent(i*3.13,y)+bend*6+d*radius*(1+.29*sin(y*.44+wave));
        };
        g.beginPath();
        for(let j=0;j<=len;j+=1.5)g.lineTo(edge(j,1),j);
        for(let j=len;j>=0;j-=1.5)g.lineTo(edge(j,-1),j);
        g.closePath();g.fillStyle=ramp(g.createLinearGradient(0,0,0,len),ink+'cb',coral+'bc',pink+'a8',coral+'24');g.fill();
        g.strokeStyle='#fff3ee99';g.lineWidth=.68;g.stroke();
        for(let j=5;j<len-4;j+=5){
          g.beginPath();g.moveTo(edge(j,-1),j);g.quadraticCurveTo(edge(j,0),j+sin(j*.14+wave)*8,edge(j,1),j-2);
          g.strokeStyle=j%2?ink+'66':'#fff6efac';g.lineWidth=.9;g.stroke();
        }
      }
      g.scale(1+.052*pulse,1-.075*pulse);
      // Cache the fine bell texture while leaving the pulse and filaments live.
      if(!cap||capGrade!==p){
        cap=document.createElement('canvas');cap.width=540;cap.height=360;
        const ctx=cap.getContext('2d');
        ctx.scale(3,3);ctx.translate(90,96);
        bellArt(ctx,ink,pink,coral);capGrade=p;
      }
      g.drawImage(cap,-90,-96,180,120);
    }
    let cap,capGrade;
    function bellArt(g,ink,pink,coral){
      g.beginPath();g.ellipse(0,0,82,16,0,0,tau);g.fillStyle=ramp(g.createLinearGradient(-76,0,76,0),pink,ink,coral,pink);g.fill();
      const bell=new Path2D('M-83 0 C-84 -54 -52 -85 -8 -88 C38 -93 82 -67 84 -3 Q79 5 73 0 Q64 -3 56 2 Q49 8 41 1 Q34 -3 23 3 Q10 8 2 1 Q-8 -3 -18 4 Q-32 8 -42 1 Q-48 -4 -57 2 Q-66 8 -74 0 Q-79 -4 -83 0 Z');
      const bloom=g.createRadialGradient(-25,-70,2,-6,-43,95);
      g.fillStyle=ramp(bloom,'#fff8fe',pink+'f8',coral+'ef',ink+'e9',pink+'ee');g.fill(bell);
      g.save();g.clip(bell);
      for(let j=-21;j<=21;j++){
        const u=j/21;
        g.beginPath();g.moveTo(-14,-91);g.bezierCurveTo(u*63,-75,u*91,-38,u*85,6);
        g.strokeStyle=j%3===0?'#fff4fba6':ink+'42';g.lineWidth=j%3===0?1.3:.67;g.stroke();
      }
      for(let k=0;k<410;k++){
        const x=83*sin(k*37.11),y=-85*(.5+.5*cos(k*11.8));
        circle(g,x,y,.2+.7*abs(sin(k*12)),k%3===0?ink+'48':'#ffffffab');
      }
      for(let i=0;i<9;i++){
        g.beginPath();g.ellipse(-2,-3+i*.95,80-i*.4,14+i*.8,0,PI,tau);
        g.strokeStyle=i%2===0?'#fff7ff91':ink+'7e';g.lineWidth=1.25;g.stroke();
      }
      g.beginPath();g.moveTo(-69,-34);g.quadraticCurveTo(-55,-76,-14,-83);g.strokeStyle='#fff7f9ac';g.lineWidth=4;g.stroke();
      g.restore();g.strokeStyle='#fff6fcbc';g.lineWidth=1.3;g.stroke(bell);
    }
    return (g,w,h,t,a,p)=>{
      const key=[w,h,p[1]].join('/');
      if(key!==gradeCache){backdrop=sky(w,h,p);gradeCache=key;}
      g.drawImage(backdrop,0,0,w,h);
      for(let i=0;i<64;i++)circle(g,w*(.5+.5*sin(12.14*i+t*.095)),h*((.5+.5*cos(i*8.26)+1-t*.14)%1),.55+i%3*.5,'#ffffffc9');
      const r=Math.min(w,h),ink='#10101b',words=['DRIFT','FORM','FLOW','LIGHT','BLOOM'];
      const k=t*5,slot=Math.floor(k),step=clamp((k-slot-.16)*1.35);
      const head=slot+step**3*(10+step*(6*step-15));
      g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      g.font='900 100px Inter,Arial,sans-serif';g.lineJoin='round';
      // Typeset each glyph on an arc to keep text crisp at every size.
      for(let i=slot;i<=slot+1;i++){
        const word=words[i%5],pos=i-head;
        const widths=[...word].map(c=>g.measureText(c).width+1);
        const total=widths.reduce((a,b)=>a+b,0);
        let x=-total/2;
        for(let j=0;j<word.length;j++){
          const u=(x+widths[j]*.5)/total+pos*1.16;
          const curve=u*u;
          g.save();g.translate(w*(.5+.885*u),h*(.445+.22*curve+.32*Math.max(0,pos)**2));
          g.rotate(.34*u);g.scale(w*.885/total,Math.min(w*.65,h*.475)/100*(1+.24*curve));
          g.strokeStyle=ink;g.lineWidth=3.3;g.fillText(word[j],0,0);g.strokeText(word[j],0,0);g.restore();
          x+=widths[j];
        }
      }
      const strength=a/100;
      g.save();g.translate(w*(.51+.145*strength*sin(t*tau)),h*(.371+.054*strength*cos(t*tau*3)));
      g.rotate(.235+.19*sin(t*tau*2)*strength);g.scale(r*.00244,r*.00244);medusa(g,t,p);g.restore();
      if(w<160||h<150)return;
      const sz=clamp(r*.029,10,18);
      g.textAlign='left';g.font='bold '+sz*1.19+'px Inter,Arial,sans-serif';g.fillText('Driftlab',w*.048,h*.084);
      g.textAlign='right';g.font=sz*.89+'px monospace';g.fillText('0'+((Math.round(head)%5)+1)+'    /    05',w*.952,h*.084);
      g.textAlign='left';g.fillText('AUTO   /   MOTION',w*.048,h*.916);
      g.textAlign='right';g.fillText('↓  SCROLL',w*.952,h*.916);
    };
  }

  function node(tag,parent,css,text) {
    const el=document.createElement(tag);
    el.style.cssText=css;
    if(text!==undefined)el.textContent=text;
    parent.appendChild(el);return el;
  }
  const full='position:absolute;inset:0;width:100%;height:100%;';
  const center='display:grid;place-items:center;';
  // Build the static scene once. Only the active renderer receives frame updates.
  function scene(host,id,onScroll) {
    const root=node('div',host,full+center+'overflow:hidden;isolation:isolate;');
    const s=study(id);
    root.setAttribute('role',id==='three-part-narrative'||id==='driftlab-hero'?'group':'img');
    root.setAttribute('aria-label',s.name+' motion study');
    if(id==='editorial-entrance'){
      const art=node('div',root,full);
      const disc=node('div',art,'position:absolute;top:12%;right:11%;border-radius:50%');
      const lines=['Form follows','feeling.'].map((txt,i)=>{
        const frame=node('div',art,'position:absolute;overflow:hidden;left:8%;'+(i?'top:49%':'bottom:51%'));
        return node('div',frame,'font-family:Georgia,serif;letter-spacing:-.067em;line-height:1.06;white-space:nowrap;'+(i?'font-style:italic':''),txt);
      });
      return (w,h,t,a,p)=>{
        root.style.background=p[4]; const size=Math.min(w*.15,h*.31);
        Object.assign(disc.style,{width:size*1.91+'px',height:size*1.91+'px',background:p[3],transform:'scale('+(.36+.64*t)+')'});
        lines.forEach((el,i)=>{
          const k=clamp((t-.19*i)*1.26);
          el.style.fontSize=size+'px';el.style.color=p[0];
          el.style.transform='translateY('+((1-k)*(size+a))+'px)';el.style.opacity=k;
        });
      };
    }
    if(id==='architectural-hinge'||id==='exploded-assembly'){
      const hinge=id==='architectural-hinge';
      const box=node('div',root,'position:relative;transform-style:preserve-3d;');
      const faces=Array.from({length:3},(_,i)=>node('div',box,full+center+'box-sizing:border-box;border:1px solid #ffffff57;'+(hinge?'transform-origin:left bottom;':'border-radius:18%;'),!hinge&&i===2?'A / 02':''));
      const stripes='repeating-linear-gradient(90deg,transparent 0 8%,#ffffff42 8% 9%)';
      return (w,h,t,a,p)=>{
        const v=Math.min(w,h),side=v*(hinge?.35:.375),depth=a*t* Math.min(v/335,1.55);
        root.style.background='radial-gradient(ellipse at 60% 18%,'+p[4]+','+mix(p[3],p[4],.38)+')';
        box.style.width=box.style.height=side+'px';
        box.style.transform='translateY('+(hinge?v*.1:depth*.72)+'px) rotateX('+(hinge?57:49)+'deg) rotateZ(-34deg)';
        faces.forEach((el,i)=>{
          el.style.background=(i===1?stripes+',':'')+'linear-gradient(135deg,'+p[[2,3,1][i]]+','+p[[1,2,0][i]]+')';
          el.style.color=p[4];el.style.font='bold '+side*.15+'px monospace';
          el.style.boxShadow='0 5px 0 '+p[0]+'60,0 13px 16px '+p[0]+'2c';
          el.style.transform=hinge?['none','translateY(-100%) rotateX('+a*t+'deg)','rotateY('+a*t+'deg) translateX(-100%)'][i]:'translateZ('+i*depth+'px) scale('+(i===1?.88:i===2?.97:1)+')';
        });
      };
    }
    if(id==='contour-field'){
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');root.append(svg);svg.style.cssText=full;
      svg.setAttribute('viewBox','0 0 500 290');svg.setAttribute('preserveAspectRatio','none');
      const lines=Array.from({length:28},()=>svg.appendChild(document.createElementNS(ns,'path')));
      svg.setAttribute('fill','none');svg.setAttribute('stroke-width','1.35');
      return (w,h,t,a,p)=>{
        root.style.background=p[0];
        lines.forEach((l,i)=>{
          let d='';
          for(let x=-10;x<=510;x+=6){
            const y=-12+i*12+a*.54*sin(x/76+i*.21+tau*t)+a*.22*cos(x/36-i*.36-t*tau);
            d+=(x===-10?'M':'L')+x+' '+y.toFixed(2)+' ';
          }
          l.setAttribute('d',d);l.setAttribute('stroke',mix(p[2],p[4],.5+.5*sin(i*.28+tau*t)));
        });
      };
    }
    if(id==='three-part-narrative'){
      const scroll=node('div',root,full+'overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;');
      scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Three chapters. Scroll or use Page Up and Page Down.');
      const panels=['Origin.','Material.','Arrival.'].map((label,i)=>{
        const panel=node('section',scroll,'height:100%;display:grid;place-content:center;text-align:center;');
        const mark=node('div',panel,'line-height:1.08;',['◯','◇','✳'][i]);mark.setAttribute('aria-hidden','true');
        const title=node('div',panel,'font-family:Georgia,serif;letter-spacing:-.05em',label);
        const chapter=node('div',panel,'font-family:monospace;letter-spacing:.12em;line-height:2.4','CHAPTER 0'+(i+1));
        return {panel,mark,title,chapter};
      });
      let wanted=0;
      scroll.addEventListener('scroll',()=>{
        if(abs(scroll.scrollTop-wanted)>1.2 && scroll.clientHeight) onScroll(clamp(scroll.scrollTop/(scroll.clientHeight*2)));
      },{passive:true});
      return (w,h,t,a,p)=>{
        panels.forEach(({panel,mark,title,chapter},i)=>{
          const size=Math.min(w*.083,h*.125);
          panel.style.background=[p[4],p[3],p[0]][i];panel.style.color=i===2?p[4]:p[0];
          title.style.fontSize=size+'px';mark.style.fontSize=size*a*.027+'px';
          chapter.style.fontSize=Math.min(14,size*.32)+'px';
        });
        wanted=Math.round(scroll.clientHeight*2*t);
        if(abs(wanted-scroll.scrollTop)>1)scroll.scrollTop=wanted;
      };
    }
    let drift,track,wanted=0;
    const canvas=node('canvas',root,full),g=canvas.getContext('2d',{alpha:false});
    if(!g) {root.textContent='This study needs a Canvas 2D browser.';return ()=>{};}
    if(id==='driftlab-hero'){
      drift=driftRenderer();
      track=node('div',root,full+'overflow-y:auto;scrollbar-width:none;touch-action:pan-y pinch-zoom;');
      track.tabIndex=0;track.setAttribute('role','region');track.setAttribute('aria-label','Driftlab. Scroll or use Page Down and Page Up to move between five words.');
      node('div',track,'height:600%');
      track.addEventListener('scroll',()=>{
        if(abs(track.scrollTop-wanted)>1.2&&track.clientHeight)onScroll(clamp(track.scrollTop/(track.clientHeight*5)));
      },{passive:true});
    }
    return (w,h,t,a,p)=>{
      const scale=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1550000/(w*h)),4096/w,4096/h);
      const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      g.setTransform(width/w,0,0,height/h,0,0);
      if(drift){
        wanted=Math.round(track.clientHeight*5*t);
        if(abs(wanted-track.scrollTop)>1)track.scrollTop=wanted;
        drift(g,w,h,t,a,p);
      }else if(id==='light-through-time')landscape(g,w,h,t,a,p);
      else print(g,w,h,t,a,p,id);
    };
  }
  const attached=new WeakMap();
  function mount(host,input={},notify=()=>{}){
    let cfg=normalize(input);
    if(!host||typeof host.replaceChildren!=='function')throw Error('Expected an element');
    attached.get(host)?.destroy();
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,dead=false,render,w=1,h=1,start=0,from=0,to=1,span=0,keepLoop=false;
    const reduce=()=>mq.matches||cfg.reduced;
    const state=()=>({...cfg,playing:!!frame,limited:reduce()});
    const send=()=>{if(!dead)notify(state())};
    const paint=()=>{
      if(!dead&&w>0&&h>0)render(w,h,cfg.progress,cfg.amount,palettes[cfg.palette]);
    };
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
    function seek(v){
      if(dead)return;
      const next=normalize({...cfg,progress:v});
      stop();cfg=next;paint();send();
    }
    function resize(){
      w=host.clientWidth;h=host.clientHeight;paint();
    }
    function build(){
      host.replaceChildren();
      const wrap=node('div',host,'width:100%;height:100%;position:relative;overflow:hidden;');
      render=scene(wrap,cfg.id,seek);resize();
    }
    function update(settings){
      if(dead)return;
      const next=normalize(settings.id!==undefined&&settings.id!==cfg.id?settings:{...cfg,...settings});
      const change=next.id!==cfg.id;
      stop();cfg=next;
      if(change)build();else paint();send();
    }
    function tick(now) {
      if(dead)return;
      const t=clamp((now-start)/span);
      cfg.progress=from+(to-from)*ease(t,cfg.ease);
      if(t===1&&keepLoop&&cfg.loop){start=now;from=to;to=1-to;span=cfg.duration*1000;}
      else if(t===1){frame=0;paint();send();return;}
      frame=requestAnimationFrame(tick);paint();send();
    }
    function animate(target,ms,loop=false) {
      if(dead)return;
      if(!Number.isFinite(target)||!Number.isFinite(ms))throw Error('Invalid time');
      stop();from=cfg.progress;to=clamp(target);span=clamp(ms,80,12000);keepLoop=loop;
      if(reduce()||document.hidden||to===from){seek(to);return;}
      start=performance.now();frame=requestAnimationFrame(tick);send();
    }
    function play(replay=false){
      if(dead||reduce()||frame)return;
      if(replay||cfg.progress>=.9999)cfg.progress=0;
      animate(1,cfg.duration*(1-cfg.progress)*1000,true);
    }
    function pause(){stop();send();}
    function preference(){if(reduce())stop();send();}
    function hidden(){if(document.hidden)pause();}
    function destroy(){
      if(dead)return;
      dead=true;stop();ro.disconnect();mq.removeEventListener('change',preference);
      document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pause);
      host.replaceChildren();attached.delete(host);
    }
    const ro=new ResizeObserver(resize);
    const controller={seek,play,pause,animate,update,destroy,state};
    build();ro.observe(host);attached.set(host,controller);
    mq.addEventListener('change',preference);document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pause);
    send();return controller;
  }
  function poster(host,id){
    const cfg=normalize({id});
    host.replaceChildren();
    const draw=scene(host,id,()=>{});
    draw(host.clientWidth||62,host.clientHeight||44,cfg.progress,cfg.amount,palettes[cfg.palette]);
    host.inert=true;
  }
  function html(input){
    const cfg=normalize(input);
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+study(cfg.id).name+' · AUTO</title>'+
    '<style>body{margin:0;background:#101019;color:white;font:16px system-ui}main{height:calc(100dvh - 72px);min-height:200px}footer{display:flex;align-items:center;gap:12px;padding:12px}button,input{height:46px;font:inherit}input{flex:1;min-width:40px}button{min-width:84px;border:0;border-radius:8px;background:#d1beff;color:#181324}#status{font-size:13px}</style>'+
    '<main></main><footer><button>Play</button><input aria-label="Timeline" type="range" min="0" max="1000"><span id="status"></span></footer><script>'+
    'const engine=('+createMotion.toString()+')(),btn=document.querySelector("button"),slider=document.querySelector("input");'+
    'const player=engine.mount(document.querySelector("main"),'+JSON.stringify(cfg)+',s=>{btn.textContent=s.playing?"Pause":"Play";btn.disabled=s.limited;slider.value=s.progress*1000;document.getElementById("status").textContent=s.limited?"Reduced motion":""});btn.onclick=()=>player.state().playing?player.pause():player.play();slider.oninput=()=>player.seek(slider.value/1000);'+
    '<\/script></html>';
  }
  return Object.freeze({registry,studies,palettes,normalize,mount,poster,html});
});
