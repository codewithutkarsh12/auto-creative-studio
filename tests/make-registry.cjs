const vm=require('node:vm'),fs=require('node:fs');
const context=vm.createContext({});
for(const name of ['effects','recipes','expansion','nature','material','graphic','stories','exports'])vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),context);
const out=JSON.stringify(vm.runInContext('registry()',context),null,2)+'\n';
if(process.argv.includes('--check')){
 if(out!==fs.readFileSync('dist/registry.json','utf8'))throw Error('Registry needs rebuilding');
}else fs.writeFileSync('dist/registry.json',out);
console.log('registry.json',JSON.parse(out).effects.length,'entries',Buffer.byteLength(out),'bytes');
