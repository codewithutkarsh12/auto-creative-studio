// Apply after compiling the pinned engine with tsc, before generating runtime packages.
// Keep upstream TypeScript unchanged. Fail on compiler drift instead of silently losing cleanup.
import {readFileSync, writeFileSync} from 'node:fs';
const dom = new URL('../dist/avatar/engine/dom/', import.meta.url);
const mark = '// AUTO Studio lifecycle bindings for open-bot-avatar 0.5.2';
const files = [];
for (const name of ['mount.js', 'glass/renderer.js', 'fluffy/renderer.js']) {
  const file = new URL(name,dom);
  let code = readFileSync(file,'utf8');
  if (code.includes(mark)) continue;
  const replace = (from,to) => {
    const next = code.replace(from,to);
    if (next === code) throw new Error(name+' does not match the pinned output. Check compiler and version.');
    code = next;
  };
  if (name === 'mount.js') {
    // The studio supplies a seekable clock. Reuse the same scene painter as mountAvatar.
    code += '\n'+mark+'\nexport { mountScene, apply as applyScene };\n';
  } else {
    // The original closure keeps the canvas, GPU objects and an occasional eviction timer
    // for the whole page. Give the last preview consumer a way to drop those references.
    replace(/    canvas\.addEventListener\('webglcontextlost'.*\n    canvas\.addEventListener\('webglcontextrestored', onContextRestored\);/, `
    let sweepTimer;
    const preventLoss = (event) => event.preventDefault();
    canvas.addEventListener('webglcontextlost', preventLoss);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    disposeContext = () => {
        clearTimeout(sweepTimer);
        canvas.removeEventListener('webglcontextlost', preventLoss);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
        canvas.width = canvas.height = 1;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    };`);
    replace('setTimeout(() =>', 'sweepTimer = setTimeout(() =>');
    replace('renderer = undefined;\n                invalidateMaterialCache();','releaseRenderer();');
    code += '\n'+mark+`
let disposeContext;
export function releaseRenderer() {
    const release = disposeContext;
    disposeContext = undefined;
    renderer = undefined;
    release?.();
    invalidateMaterialCache();
}
`;
  }
  files.push([file,code]);
}
for(const [file,code] of files)writeFileSync(file,code);
console.log('Patched '+files.length+' compiled files for the studio clock and WebGL lifecycle.');
