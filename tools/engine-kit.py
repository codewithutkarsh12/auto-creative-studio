"""Package the exact local browser runtime and generated sample modules. No installs."""
from pathlib import Path
import io
import json
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
app = root / 'dist/avatar'
example = root / 'examples/avatar'
out = app / 'engine-kit.zip'
assets = {p.relative_to(app).as_posix(): p.read_bytes() for p in (app/'engine').rglob('*.js')}
for name in ['engine/LICENSE', 'adapter.js']:
    assets[name] = (app/name).read_bytes()
assert assets['engine/LICENSE'] == (root/'vendor/open-bot-avatar/LICENSE').read_bytes()
assets['README.md'] = (example/'README.md').read_bytes()
for name in ['index.html', 'demo.js']:
    assets['examples/'+name] = (example/name).read_bytes()

generate = """
import {readFileSync} from 'node:fs';
import {exportArtifact} from './exports.js';
import {defaultConfig} from './model.js';
const {characters} = JSON.parse(readFileSync('registry.json','utf8'));
const {definition,color} = characters.find(c=>c.id==='controller');
const files = [];
for(const format of ['js','react','agent','preset']) {
  const {filename,text} = await exportArtifact(format,definition,defaultConfig(color),'Controller demo');
  files.push([filename,text.replaceAll('from "./engine/','from "../engine/').replaceAll('from "./adapter.js"','from "../adapter.js"')]);
}
console.log(JSON.stringify(files));
"""
for name, text in json.loads(subprocess.check_output(['node','--input-type=module','-e',generate],cwd=app)):
    assert name in ['controller.js','controller.jsx','controller.agent.js','controller.preset.json']
    assets['examples/'+name] = text.encode('utf-8')

buf = io.BytesIO()
with zipfile.ZipFile(buf, 'w') as z:
    for name, data in sorted(assets.items()):
        info = zipfile.ZipInfo(name)
        info.external_attr = 0o100644 << 16
        info.create_system = 3
        z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
if '--check' in sys.argv:
    with zipfile.ZipFile(out) as z:
        if sorted(z.namelist())!=sorted(assets) or any(z.read(k)!=v for k,v in assets.items()):
            raise SystemExit('Engine kit mismatch')
else:
    out.write_bytes(buf.getvalue())
print('Engine kit verified' if '--check' in sys.argv else 'Engine kit built',len(assets),'entries')
