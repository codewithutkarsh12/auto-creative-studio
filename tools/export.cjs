'use strict';
// Load the same trusted local scripts as the editor. User input stays data.
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({});
for (const name of ['effects','recipes','expansion','nature','material','graphic','stories','exports']) {
  const path = join(__dirname, '..', 'dist', name+'.js');
  vm.runInContext(readFileSync(path, 'utf8'), ctx, {filename:path});
}
const {catalog, groups, build, defaults, layers} = vm.runInContext('({catalog, groups, build, defaults, layers})',ctx);
const formats = new Map(['All','HTML','CSS','JS','React','Tailwind'].map(name=>[name.toLowerCase(),name]));

function render(id, format='all', layer='') {
  const index = catalog.findIndex(row=>row[0]===id);
  if (index < 0) throw Error('Unknown ID. Run node tools/export.cjs list to see available buttons.');
  const key = formats.get(format.toLowerCase());
  if (!key) throw Error('Choose a format from '+[...formats.keys()].join(', ')+'.');
  if (layer && (layer===id || !Object.hasOwn(layers,layer))) {
    throw Error('Available layers for '+id+' include '+Object.keys(layers).filter(k=>k!==id).join(', ')+'.');
  }
  const options = {...defaults(catalog[index]), layer};
  return build(index, options, false).parts[key];
}
module.exports = {render};

if (require.main === module) {
  const [id,format,layer,...rest] = process.argv.slice(2);
  const help = 'Usage\n  node tools/export.cjs list\n  node tools/export.cjs ID [all|html|css|js|react|tailwind] [LAYER]';
  try {
    if (rest.length || (id==='list' && format!==undefined)) throw Error(help);
    if (!id || id==='--help' || id==='-h') console.log(help);
    else if (id==='list') catalog.forEach(([key,name],i)=>console.log([key,name,groups[Math.floor(i/3)]].join('\t')));
    else process.stdout.write(render(id,format,layer)+'\n');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
