const fs=require('node:fs'), assert=require('node:assert/strict');
const page=fs.readFileSync('dist/index.html','utf8');
for (const id of ['seek','mix','curveEditor','controlTabs','presets','device','report','registry','play','star','savePreset','gallerySearch','galleryGroup','galleryNew','galleryCount'])assert(page.includes('id="'+id+'"'),id);
const ids=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
console.log('Control markup and unique IDs pass');
