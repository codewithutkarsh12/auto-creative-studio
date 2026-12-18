'use strict';
(async()=>{
 const f=document.querySelector('iframe'), log=document.querySelector('pre');
 const result={checks:[],errors:[],standalones:[]};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const ok=(yes,label)=>{if(!yes)throw Error(label);result.checks.push(label);};
 const until=async(fn,label,ms=4800)=>{
   const start=performance.now();
   while(!fn()){if(performance.now()-start>ms) throw Error('Timed out: '+label);await wait(40);}
 };
 function load(url){
   return new Promise(resolve=>{f.onload=resolve;f.src=url;});
 }
 try{
   await load('../../dist/motion/');
   const w=f.contentWindow,d=f.contentDocument,q=s=>d.querySelector(s);
   w.addEventListener('error',e=>result.errors.push(e.message));
   w.addEventListener('unhandledrejection',e=>result.errors.push(String(e.reason)));
   const click=s=>q(s).click(), input=(s,v,type='input')=>{q(s).value=v;q(s).dispatchEvent(new w.Event(type,{bubbles:true}));};
   const choose=id=>input('#jump',id,'change');
   const frame=()=>q('#art canvas')?.toDataURL()||q('#art [role=region]')?.scrollTop||q('#art').innerHTML;
   const pressed=s=>q(s).getAttribute('aria-pressed')==='true';
   await until(()=>q('#play').ariaLabel==='Play','opening scene');
   const engine=w.AutoMotion;
   ok(q('#jump').value==='driftlab-hero'&&q('#art canvas'),'Driftlab first');
   ok(d.querySelectorAll('#collection button').length===10,'10 studies');
   ok(d.querySelectorAll('nav a').length>=3,'workspace routes');
   ok(!w.performance.getEntriesByType('resource').some(e=>/\/avatar\/|\/visual-effects\/|\/effects\.js/.test(e.name)),'no other lab engines');
   for(const mode of ['square','portrait','wide']){
     click('[data-view="'+mode+'"]');
     await wait(130);
     const r=q('#art').getBoundingClientRect();
     ok(Math.abs(r.width/r.height-({wide:1.6,portrait:9/16,square:1})[mode])<.02,mode+' ratio');
   }
   const track=q('#art [role=region]');
   track.scrollTop=track.clientHeight*2;
   await until(()=>q('#seek').value==='400','native scroll drives the third word');
   ok(pressed('#steps button:nth-child(3)'),'Flow selected');
   track.scrollTop=0;
   await until(()=>q('#seek').value==='0','reverse scroll');
   ok(pressed('#steps button'),'Drift selected');
   click('#steps button:nth-child(5)');
   await until(()=>q('#seek').value==='800','Bloom selection');
   ok(pressed('#steps button:last-child'),'fifth word');
   click('#restart');await wait(180);click('#play');
   const t=q('#seek').value;
   await wait(130);ok(q('#seek').value===t&&q('#play').ariaLabel==='Play','pause holds');
   input('#duration','1');input('#ease','Linear','change');click('#loop');click('#restart');
   await until(()=>Number(q('#seek').value)>650,'forward playback');
   await until(()=>Number(q('#seek').value)<430,'reverse playback');
   ok(q('#play').ariaLabel==='Pause','ping pong repeat');
   click('#reduce');ok(q('#play').disabled&&q('#restart').disabled&&q('#loop').disabled,'manual reduced motion cancels animation');
   click('#steps button:nth-child(2)');ok(q('#seek').value==='200','reduced motion instant word selection');
   click('#reduce');click('#reset');
   ok(q('#duration').value==='10'&&!pressed('#loop')&&q('#ease').value==='Smooth','reset defaults');
   const exports=[];
   for(const s of engine.studies){
     choose(s.id);
     ok(q('#title').textContent===s.name&&q('#art').childElementCount===1,s.name+' selection and isolation');
     input('#seek',213);const a=frame();input('#seek',654);const b=frame();input('#seek',213);
     ok(a!==b&&a===frame(),s.name+' reversible frame');
     input('#amount',s.max);
     ok(q('#value').value===s.max+s.unit,s.name+' parameter');
     click('#colors button[value=Lagoon]');
     ok(pressed('#colors button[value=Lagoon]'),s.name+' palette');
     input('#duration',4.2);
     click('#export');ok(q('#panel').open&&q('#panel').contains(d.activeElement),s.name+' export focus');
     input('#format','json','change');
     const cfg=JSON.parse(q('#source').value);
     ok(cfg.id===s.id&&cfg.duration===4.2&&cfg.palette==='Lagoon',s.name+' JSON');
     input('#format','script','change');ok(q('#source').value.includes('AutoMotion.mount')&&q('#source').value.includes('engine.js'),s.name+' embed');
     input('#format','html','change');exports.push([s.id,q('#source').value]);click('#close');
   }
   choose('light-through-time');click('#steps button:first-child');
   await until(()=>q('#seek').value==='0','Dawn');
   ok(pressed('#steps button:first-child'),'Dawn on timeline');
   choose('three-part-narrative');click('#steps button:last-child');
   await until(()=>q('#seek').value==='1000','Arrival');
   click('#steps button:nth-child(2)');await until(()=>q('#seek').value==='500','Material');
   ok(pressed('#steps button:nth-child(2)'),'native chapters reverse and advance');
   ok([...d.querySelectorAll('input,select,textarea')].every(n=>n.labels?.length||n.getAttribute('aria-label')),'form controls named');
   ok([...d.querySelectorAll('button')].every(n=>n.textContent.trim()||n.getAttribute('aria-label')),'buttons named');
   ok(!d.querySelector('a[href^="http"]'),'no remote anchors');
   const node=d.createElement('div');node.style.cssText='width:400px;height:252px';d.body.append(node);
   let count=0;
   const first=engine.mount(node,{id:'ribbon-relay'},()=>count++);
   first.play();first.play();await wait(160);
   const second=engine.mount(node,{id:'light-through-time'});
   const before=count;first.play();await wait(120);
   ok(count===before&&!first.state().playing&&node.querySelectorAll('canvas').length===1,'remount releases previous renderer');
   second.play();second.destroy();second.destroy();second.play();await wait(100);
   ok(!node.children.length&&!second.state().playing,'idempotent destroy stops playback');
   node.remove();
   for(const [id,html] of exports){
     const test=document.createElement('iframe');test.setAttribute('title',id);
     test.srcdoc=html;document.body.append(test);
     await until(()=>test.contentDocument?.querySelector('main>div'),id+' exported mount');
     const doc=test.contentDocument,slider=doc.querySelector('input');
     slider.value='578';slider.dispatchEvent(new w.Event('input'));
     const play=doc.querySelector('button');play.click();
     ok(play.innerText==='Pause',id+' standalone play');
     play.click();ok(play.innerText==='Play',id+' standalone pause');
     result.standalones.push(id);test.remove();
   }
   ok(result.errors.length===0,'no observed script errors');
   result.status='PASS';
 }catch(e){result.status='FAIL';result.errors.push(String(e)+' '+e.stack);}
 log.textContent=result.status+' · '+result.checks.length+' checks · '+result.standalones.length+' HTML exports\n'+result.errors.join('\n');
 window.motionResult=result;
})();
