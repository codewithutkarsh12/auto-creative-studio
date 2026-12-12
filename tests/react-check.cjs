// Optional local test only. Takes the path of an existing React 19 node_modules.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=process.argv[2];
const files={react:'react/cjs/react.production.js',scheduler:'scheduler/cjs/scheduler.production.js','react-dom':'react-dom/cjs/react-dom.production.js','react-dom/client':'react-dom/cjs/react-dom-client.production.js'};
const context=vm.createContext({});
for(const name of ['effects','recipes','expansion','nature','material','graphic','stories','exports'])vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),context);
const tests=vm.runInContext('catalog.map((r,i)=>build(i,{...defaults(r),delay:100,layer:r[0]==="tilt"?"neon":"tilt",duration:310,easing:"Custom"},false).parts.React)',context);
const preamble='const modules={}; function require(k){return modules[k]}\n';
const runtime=Object.entries(files).map(([name,file])=>{
 const text=fs.readFileSync(path.join(root,file),'utf8');
 if(!text.includes('@license React')||!text.includes('MIT license'))throw Error('Unexpected React runtime');
 return '(function(exports){'+text+'})(modules['+JSON.stringify(name)+']={});';
}).join('\n');
const code=tests.map(s=>'(()=>{'+s.replace(/^import .*$/m,'const {createElement:h,Fragment,useEffect,useRef}=require("react");').replace('export default function ','return function ').replace(/return function ([A-Za-z]+)Button/,(_,name)=>'function '+name+'Button')+'\nreturn '+s.match(/export default function (\w+)/)[1]+';})()').join(',\n');
fs.writeFileSync('dist/react-check.js',preamble+runtime+'\nconst list=['+code+'];\n'+fs.readFileSync('tests/react-harness.js','utf8'));
fs.writeFileSync('dist/react-check.html','<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'unsafe-inline\'"><h1>Testing React mounts</h1><main style="display:grid;gap:16px;grid-template-columns:repeat(5,auto)"></main><script src="react-check.js"></script>');
