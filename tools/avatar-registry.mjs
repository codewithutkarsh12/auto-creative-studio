// Regenerate static thumbnails and normalized, portable definitions without a browser.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {examples,STATES,MOODS,renderAvatarSvg} from '../dist/avatar/engine/index.js';
import {validateDefinition} from '../dist/avatar/model.js';
const root='dist/avatar/';
const read=name=>JSON.parse(readFileSync(root+'gallery/'+name+'.json','utf8'));
const colors=read('colors');
const categories={
  'Objects':['controller','mug','camera','lightbulb','barbell','book','magnifier'],
  'Nature':['sprout','cloud','egg','watering-can'],
  'Animals':['cat','bull','bunny'],
  'Creative':['paint-brush','palette','chat','brain'],
  'Fantasy':['rocket','ghost','star','witch-hat','shield']
};
const order=['controller','sprout','cat','ghost','chat','star','bunny','cloud','rocket','lightbulb','mug','brain',...Object.keys(colors)];
mkdirSync(root+'thumbs',{recursive:true});
const characters=Array.from(new Set(order),id=>{
 const base=examples.find(x=>x.id===id);
 const category=Object.keys(categories).find(k=>categories[k].includes(id));
 const definition=validateDefinition(base||read(id));
 const thumbnail='thumbs/'+id+'.svg', color=colors[id];
 if(!color||!category||definition.id!==id) throw Error('Unclassified avatar '+id);
 writeFileSync(root+thumbnail,renderAvatarSvg(definition,{color,size:96,reducedMotion:true}));
 return {id,name:definition.name,category,source:base?'starter':'community',color,thumbnail,definition};
});
const manifest={schema:'auto.avatar-registry',version:1,engine:{name:'open-bot-avatar',version:'0.5.2',
 commit:'e10afe49d46da8ffcc6545f5d6e8ba1de4ea8c5d',license:'MIT',notice:'engine/LICENSE'},
 states:STATES,moods:MOODS,materials:['flat','glass','fluffy'],characters};
writeFileSync(root+'registry.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Registry built for',characters.length,'characters');
