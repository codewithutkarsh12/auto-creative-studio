// Read-only provenance check. Ignores platform-dependent executable bits on ZIP extraction.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../vendor/open-bot-avatar/',import.meta.url));
const dist=fileURLToPath(new URL('../../dist/avatar/',import.meta.url));
const expectedTree='78afc305751f04e2e6eae095c11cab5fbdac48ce';
const pin='e10afe49d46da8ffcc6545f5d6e8ba1de4ea8c5d';
const expectedZip='4c3f9ef9631604fae7aded5cd84fe70a08adde689905ceec3e7ccf00e1708c5d';
const executable='skills/generate-avatar/scripts/validate.sh';
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const oid=(kind,bytes)=>createHash('sha1').update(kind+' '+bytes.length+'\0').update(bytes).digest();
const sortKey = entry => Buffer.from(entry.name+(entry.isDirectory()?'/':''));
let files=0,bytes=0;
function tree(subdir) {
  const chunks=[];
  const entries=readdirSync(resolve(root,subdir),{withFileTypes:true})
    .sort((a,b)=>Buffer.compare(sortKey(a),sortKey(b)));
  for(const entry of entries) {
    const path=subdir+entry.name;
    const isDir=entry.isDirectory();
    assert.ok(isDir||entry.isFile(),'Unexpected non-file: '+path);
    const mode=isDir?'40000':path===executable?'100755':'100644';
    chunks.push(Buffer.from(mode+' '+entry.name+'\0'));
    if(isDir) chunks.push(tree(path+'/'));
    else {
      const data=readFileSync(resolve(root,path));
      files++;
      bytes+=data.length;
      chunks.push(oid('blob',data));
    }
  }
  return oid('tree',Buffer.concat(chunks));
}
const treeId=tree('').toString('hex');
assert.equal(treeId,expectedTree,'Unexpected files or changes under vendor/open-bot-avatar');
assert.equal(files,161);
assert.equal(bytes,1868053);
const metadata=JSON.parse(readFileSync(resolve(root,'packages/core/package.json')));
assert.equal(metadata.version,'0.5.2');
assert.equal(metadata.license,'MIT');
const license=readFileSync(resolve(root,'LICENSE'));
assert.match(license.toString(),/Copyright \(c\) 2026 Dominik Scholz/);
for(const copy of [resolve(root,'packages/core/LICENSE'),resolve(dist,'engine/LICENSE')]) {
  assert.deepEqual(readFileSync(copy),license);
}
const gallery = readdirSync(resolve(root,'gallery')).filter(n=>n.endsWith('.json'));
assert.equal(gallery.length,17);
for(const name of gallery) {
  assert.deepEqual(readFileSync(resolve(dist,'gallery',name)),readFileSync(resolve(root,'gallery',name)));
}
let archives;
if(process.argv[2]) {
  const dir=resolve(process.argv[2]);
  const manifest=readFileSync(resolve(dir,'SHA256SUMS'),'utf8');
  assert.equal(sha256(manifest),'73f3e6757ae1f6c8ca02007101a2061b6717dd05f6a297e4871532c55d8977ed');
  const hashes=manifest.trim().split('\n');
  assert.equal(hashes.length,174);
  for (const line of hashes) {
    const m=/^([a-f0-9]{64})  ([A-Za-z0-9_.\/-]+)$/.exec(line);
    assert.ok(m&&!m[2].includes('..')&&!m[2].startsWith('/'));
    assert.equal(sha256(readFileSync(resolve(dir,m[2]))),m[1],m[2]);
  }
  const upstreamSha256 = sha256(readFileSync(resolve(dir,'open-bot-avatar-'+pin+'.zip')));
  assert.equal(upstreamSha256,expectedZip);
  const autoSha256 = sha256(readFileSync(resolve(dir,'AUTO_Avatar_Verified_v1_1.zip')));
  assert.equal(autoSha256,'eeadb61e4efa63de24785e2eae10ade0fc4e9ccec5a70a87d9ddf9600636aad7');
  archives={upstreamSha256,autoSha256,verifiedChecksumEntries:hashes.length};
}
console.log(JSON.stringify({result:'PASS',package:metadata.name,version:metadata.version,commit:pin,
  treeId,files,bytes,logicalExecutable:executable,license:metadata.license,licenseSha256:sha256(license),
  galleryFilesWithColorMap:gallery.length,archives},null,2));
