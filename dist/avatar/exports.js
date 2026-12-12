import {renderAvatarSvg} from './engine/index.js';
import {makePreset, validateConfig, validateDefinition} from './model.js';

// Keep the standalone runtime off the SVG and module export paths.
const license = `MIT License

Copyright (c) 2026 Dominik Scholz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

const backgrounds = {
  grid:'radial-gradient(#ffffff22 1px, transparent 1.2px) 0 0 / 18px 18px, #181820',
  ink:'#0c0c10',
  clear:'transparent',
  paper:'#eeeaf4',
  dusk:'radial-gradient(ellipse at 50% 100%, #725099, #292039 65%, #161523)'
};
const timing = 'The editor clock, playback speed and scrub position stay in the studio.';
const kit = 'Extract the engine kit beside this module. Keep engine/LICENSE with your project.';
const json = value => JSON.stringify(value, null, 2);
// Keep data inert in both a source file and a raw HTML script element.
const literal = value => json(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
  .replaceAll('&','\\u0026').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

function mountOptions(definition,c) {
  const {color,eyeColor,depth,state,mood,yaw,pitch,gazeX,gazeY,still,reducedMotion} = c;
  const followPointer = c.followPointer && !still && !reducedMotion;
  return {
    definition, color, eyeColor, depth, state, mood, still,
    view:{yaw:yaw*Math.PI/180, pitch:pitch*Math.PI/180},
    followPointer,
    lookAt:followPointer ? null : {x:gazeX,y:gazeY},
    reducedMotion:reducedMotion || 'system'
  };
}

function poster(options,size) {
  const {definition,view,color,eyeColor,depth,state,mood,lookAt} = options;
  return renderAvatarSvg(definition, {
    color,eyeColor,depth,state,mood,view,size,reducedMotion:true,gaze:lookAt ?? undefined
  });
}

// The host snippets load just the requested material. The engine handles missing WebGL.
function moduleText(format,options,{material,size}) {
  const react = format === 'react';
  const agent = format === 'agent';
  const lines = [];
  if (react) lines.push('"use client";', 'import {createElement, useEffect, useRef} from "react";',
    'import {isMood, isState} from "./engine/index.js";');
  if (agent) lines.push('import {connectAvatar} from "./adapter.js";',
    'import {validateAvatar} from "./engine/index.js";');
  lines.push('import {mountAvatar} from "./engine/dom/index.js";');
  if (material !== 'flat') lines.push(`import {${material}} from "./engine/dom/materials/${material}.js";`);
  lines.push('', 'const options = '+literal(options)+';',
    'const material = '+(material==='flat'?'"flat"':material)+';',
    'const style = {width:"min(100%, '+size+'px)", aspectRatio:"1", position:"relative"};','');
  if (react) lines.push(`export default function StudioAvatar({state = options.state, mood = options.mood}) {
  const host = useRef(null);
  const avatar = useRef(null);
  useEffect(() => {
    const instance = mountAvatar(host.current, {...options, material});
    avatar.current = instance;
    return () => {
      instance.destroy();
      avatar.current = null;
    };
  }, []);
  useEffect(() => {
    avatar.current.update({
      state:isState(state) ? state : options.state,
      mood:isMood(mood) ? mood : options.mood
    });
  }, [state, mood]);
  return createElement("div", {ref:host, style});
}`);
  else if (agent) lines.push(`// Provide an empty element and a separate visible status element.
// Call controller.setStatus(event) from your actual task handler.
// Valid events: idle, planning, running, queued, failed, succeeded.
// Call controller.destroy() on unmount.
export function connectStatus(host, status) {
  Object.assign(host.style, style);
  status.setAttribute("role","status");
  return connectAvatar(host, status, options.definition, {
    validateAvatar,
    mountAvatar(element, initial) {
      return mountAvatar(element, {
        ...options, material,
        // Only authoritative events may change the adapter's state or mood.
        state:initial.state, mood:initial.mood, label:initial.label,
        definition:initial.definition, followPointer:false
      });
    }
  });
}`);
  else lines.push(`// Pass an empty element. Use the returned controller's update() and destroy().
export function mount(host) {
  Object.assign(host.style, style);
  return mountAvatar(host, {...options, material});
}`);
  lines.push('', '/*',license,'*/');
  return lines.join('\n');
}

function standalone(options,c,{runtime}) {
  const label = escape(options.definition.name);
  const material = c.material==='flat' ? '"flat"' : 'AvatarRuntime.'+c.material;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${label} · AUTO Avatar</title>
<style>
body{margin:0;display:grid;min-height:100vh;min-height:100dvh;place-items:center;background:${backgrounds[c.background]}}
main{position:relative;width:min(88vw,75vh,${c.size}px);aspect-ratio:1}
#avatar,#poster{position:absolute;inset:0}
#avatar:not(:empty)+#poster{display:none}
#poster svg{display:block;width:100%;height:100%}
button{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);min-height:44px;padding:0 16px;border:1px solid #a698cc;border-radius:24px;background:#17131e;color:white;font:500 14px system-ui}
button:focus-visible{outline:3px solid #ae91ff;outline-offset:3px}
</style>
</head>
<body>
<main>
<div id="avatar"></div>
<div id="poster">${poster(options,c.size)}</div>
</main>
<button type="button" hidden>Turn motion off</button>
<script>
/*
${license}
*/
${runtime}
(() => {
  const options = ${literal(options)};
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('button');
  const host = document.getElementById('avatar');
  let instance;
  let paused = false;
  function sync() {
    const quiet = options.still || options.reducedMotion === true || media.matches;
    const still = quiet || paused;
    const changes = {still, followPointer:!still && options.followPointer};
    if (instance) instance.update(changes);
    else instance = AvatarRuntime.mountAvatar(host, {...options, material:${material}, ...changes});
    button.hidden = quiet;
    button.textContent = paused ? 'Turn motion on' : 'Turn motion off';
  }
  button.addEventListener('click', () => { paused = !paused; sync(); });
  media.addEventListener('change', sync);
  window.addEventListener('pagehide', () => {
    media.removeEventListener('change', sync);
    instance?.destroy();
    instance = null;
  });
  window.addEventListener('pageshow', () => {
    media.addEventListener('change', sync);
    if (!instance) sync();
  });
  sync();
})();
</script>
</body>
</html>`;
}

/** The caller handles clipboard permissions and URL creation or revocation. */
export async function exportArtifact(format, definition, config, presetName) {
  const def = validateDefinition(definition);
  const c = validateConfig(config);
  const artifact = (text,ext,mime,note) => ({
    text:text+'\n',filename:def.id+ext,mime:mime+';charset=utf-8',note
  });
  const data = (obj,ext,note) => artifact(json(obj),ext,'application/json',note);
  if (format==='definition') return data(def,'.json','Geometry only. Reimport through the builder.');
  if (format==='config') return data(c,'.config.json','Editor settings only. Choose Preset for geometry and settings together.');
  if (format==='preset') return data(makePreset(presetName || def.name,def,c),'.preset.json','Import this file in Presets to restore the character and settings.');
  // Keep the embedded engine and licensed prompt out of the normal page load.
  const bundle = format==='html' || format==='prompt' ? await import('./export-runtime.js') : null;
  if (format==='prompt') return artifact(
    'Source: Open Bot Avatar 0.5.2 · generate-avatar\n\n'+
    license+'\n\n'+bundle.prompt+'\n\nClose every silhouette contour with Z.\nAvatar description: [Describe one object, role or hobby here.]\n',
    '.prompt.txt','text/plain','Replace the last line with your description. No prompt is sent or executed here.');
  const options = mountOptions(def,c);
  if (format==='svg') return artifact('<!--\n'+license+'\n-->\n'+poster(options,c.size),
    '.svg','image/svg+xml','Static flat SVG at rest. Material shaders and timeline position are excluded.');
  if (format==='html') return artifact(standalone(options,c,bundle),'.html','text/html',
    'Self-contained HTML with a static SVG fallback. '+timing);
  if (format==='react' || format==='js' || format==='agent') {
    const info = format==='react' ? 'React client component with state and mood props.'
      : format==='agent' ? 'Call connectStatus(host, status). It starts idle and only follows real events.'
      : 'Import mount(host) and destroy its controller on unmount.';
    return artifact(moduleText(format,options,c), format==='react'?'.jsx':format==='agent'?'.agent.js':'.js',
      'text/javascript',info+' '+kit+' '+timing);
  }
  throw Error('Unknown export format.');
}
