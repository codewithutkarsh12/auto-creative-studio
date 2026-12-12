// Translate the studio's small, trusted markup vocabulary into React calls.
// Text and attributes are string literals, never executable user expressions.
function componentTree(html){
 const stack=[[]];
 const names={'class':'className','stroke-width':'strokeWidth','stroke-linejoin':'strokeLinejoin','stroke-linecap':'strokeLinecap','stroke-dasharray':'strokeDasharray','stroke-dashoffset':'strokeDashoffset','fill-rule':'fillRule','clip-rule':'clipRule','fill-opacity':'fillOpacity','stroke-opacity':'strokeOpacity'};
 for(const token of html.match(/<[^>]+>|[^<]+/g)){
   const list=stack.at(-1);
   if(!token.startsWith('<')){
     if(token.trim()) list.push(JSON.stringify(token.trim()));
   }else if(token.startsWith('</')){
     stack.pop();stack.at(-1).push('h('+list.join(', ')+')');
   }else{
     const tag=token.match(/^<(\w+)/)[1];
     const attrs={};
     for(const [,key,value] of token.slice(tag.length+1).matchAll(/([\w-]+)(?:="([^"]*)")?/g)){
       if(key==='style'){
         attrs.style={};
         for(const pair of value.split(';')){
           const [k,v]=pair.trim().split(':');
           if(k&&v)attrs.style[k.startsWith('--')?k:k.replace(/([a-z])-([a-z])/g,(_,a,b)=>a+b.toUpperCase())]=v.trim();
         }
       }else attrs[names[key]||key]=value??'';
     }
     const props=tag==='button'?'{ ref, onClick: onActivate, ...'+JSON.stringify(attrs)+' }':JSON.stringify(attrs);
     const child=[JSON.stringify(tag),props];
     if(token.endsWith('/>'))list.push('h('+child.join(', ')+')');
     else stack.push(child);
   }
 }
 return stack[0].join(',\n    ');
}
function formats(key,cls,parts,hook){
 Object.defineProperties(parts,{
   React:{enumerable:true,get:()=>`"use client";
import {createElement as h, Fragment, useEffect, useRef} from "react";

export default function ${key[0].toUpperCase()+key.slice(1)}Button({onActivate}) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    return connect(element, ${hook?hook.toString():'null'});
  }, []);
  return h(Fragment, null,
    h("style", null, css),
    ${componentTree(parts.HTML)}
  );
}

const css = ${JSON.stringify(parts.CSS)};

${connect.toString()}`},
   Tailwind:{enumerable:true,get:()=>{
     const html=parts.HTML.replace('class="'+cls+'"','class="'+cls+' relative grid w-[220px] h-[66px] place-items-center whitespace-nowrap rounded-[40px] cursor-pointer touch-manipulation border-0 bg-transparent p-0"');
     // Put just the layout defaults in a zero-specificity fallback. The
     // Tailwind utilities take precedence when the component is compiled.
     const utilities=[];
     const rest=parts.CSS.replace(/^(\.[a-z-]+ \{[^}]+)\}/,block=>block.replace(/^  (width|height|display|position|padding|border|background|cursor|touch-action|white-space|place-items|border-radius):[^;]+;\n/gm,line=>{
       utilities.push(line);
       return '';
     }));
     const css='@layer base {\n:where(.'+cls+') {\n'+utilities.join('')+'}\n}\n'+rest;
     return ['<!-- Include this HTML in your Tailwind build. Keep the motion CSS and JS. -->',html,'<style>',css,'</style>','<script>',parts.JS,'</script>'].join('\n');
   }}
 });
 return parts;
}
function registry(){
 return {
  schema:'auto.button-registry',version:2,language:'en',engine:'HTML + CSS + browser JavaScript',
  usage:'Each snippet is a self-contained button. Insert once in an HTML page. Demo state changes are local. Bind real actions separately.',
  source:'Original AUTO implementations. The first twelve interactions reinterpret the December 10 demo and the Faros Agency reference image.',
  formats:['HTML','CSS','JS','React','Tailwind'], easing:curves,
  settings:{durationMs:[100,2400],delayMs:[0,1500],intensity:[0,100],blend:[0,100],curve:'cubic-bezier(x1,y1,x2,y2)'},
  effects:catalog.map(([id,name,label,description],i)=>{
    const settings=defaults(catalog[i]);
    const category=groups[Math.floor(i/3)];
    return {id,name,label,description,category,source:i<12?'v1':i<originalCount?'v2':'v2-expansion',
      inputs:['pointer','touch','keyboard'],reducedMotion:true,settings,
      layers:Object.keys(layers).filter(k=>k!==id),snippet:build(i,settings,false).parts.All};
  })
 };
}
