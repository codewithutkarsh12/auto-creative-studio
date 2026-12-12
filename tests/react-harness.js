const h=require('react').createElement;
const root=require('react-dom/client').createRoot(document.querySelector('main'));
let clicked=0,failures=[];
function verify(test,label){if(!test) failures.push(label)}
root.render(h('div',{style:{display:'contents'}},list.map((component,key)=>h(component,{key,onActivate:()=>clicked++}))));
setTimeout(()=>{
 const buttons=Array.from(document.querySelectorAll('button'));
 verify(buttons.length===96,'count');
 buttons.forEach((b,i)=>{
   verify(b.querySelector('.surface')?.offsetWidth===220,'width '+i);
   verify(b.style.getPropertyValue('--delay')==='100ms','delay '+i);
   verify(b.style.getPropertyValue('--ease').startsWith('cubic-bezier('),'curve '+i);
   verify(b.getAttribute('aria-label')&&b.tabIndex===0,'name '+i);
   verify(b.getAnimations({subtree:true}).length===0,'idle '+i);
   b.click();
   verify(b.classList.contains('playing'),'activate '+i);
   const tracks=b.getAnimations({subtree:true});
   verify(tracks.length>=3,'motion '+i);
   verify(tracks.some(t=>t.animationName?.startsWith('ab-layer-')),'mix '+i);
   verify(tracks.some(t=>t.effect.target!==b||t.animationName&&!t.animationName.startsWith('ab-layer-')),'base '+i);
 });
 verify(clicked===96,'callback '+clicked);
 setTimeout(()=>{
   verify(buttons[10]?.textContent.includes('Downloaded'),'progress');
   verify(buttons[28]?.textContent.includes('1'),'cart');
   root.unmount();
   verify(document.querySelectorAll('button').length===0,'cleanup');
   document.querySelector('h1').textContent='React '+require('react').version+' · '+clicked+' activated · '+failures.length+' failures '+failures.join(', ');
 },1250);
},650);
