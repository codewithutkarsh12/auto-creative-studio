# Reuse an Avatar Lab export

Choose your character and appearance, then choose a format in the export panel. Copy the code or download the full artifact. Use a fresh folder for files to avoid replacing existing work.

| Format | What you get | What the host needs |
| --- | --- | --- |
| HTML | An offline page with inline engine, accessible static fallback and a motion toggle when motion is allowed | A modern browser. Open the downloaded file directly. |
| SVG | The engine's resting frame on a transparent background, with geometry, state, mood, eye color, body color, volume and view | An image viewer or a web page. Glass and fluffy are canvas effects and render as flat vector paint here. |
| Definition | Geometry-only v1 JSON, including ID, name, path and eye layout | Import through the geometry builder. |
| Configuration | Editor settings, including the chosen background and playback speed | Pair with a definition in application code. To restore both in the studio, use a preset instead. |
| Preset | Version, name, definition and configuration in one JSON file | Import through the preset controls. Favorites are separate. |
| Prompt | A copy of the upstream geometry design prompt with a description placeholder and MIT attribution | Replace the placeholder manually. No model runs in this app. Validate any generated JSON before using it. |
| JavaScript | A module that mounts a single avatar into a host element | An empty element, the engine kit and an HTTP server supporting ES modules. |
| React | A client component with `state` and `mood` props and cleanup on unmount | An existing React project and the engine kit. React is supplied by the host. |
| Agent | A wrapper for the AUTO status adapter with a visible status label | The engine kit, two separate elements, and events from a real task source. |

## Host setup

Download and extract [the engine kit](../dist/avatar/engine-kit.zip) beside the exported code. Its `engine` directory and `adapter.js` must be siblings of the downloaded module. Distribute the engine with the included [MIT notice](../dist/avatar/engine/LICENSE), including when the host bundles it. Do not paste markup from untrusted files into the host page.

The examples assume you chose Controller. For a different character, substitute its file name. Give each instance a dedicated DOM element. The host controls its page background. The exported code uses native engine timing. Timeline position and preview speed do not change the exported animation clock. Glass and fluffy import the selected material in the host modules and can fall back to flat. System reduced motion is respected when manual reduction is off.

### JavaScript

Save this as an HTML page next to `controller.js` and the kit. Serve that folder over local HTTP.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Avatar host</title>
<div id="avatar"></div>
<button id="motion">Turn motion off</button>
<script type="module">
  import {mount} from './controller.js';
  const target = document.querySelector('#avatar');
  const button = document.querySelector('#motion');
  const avatar = mount(target);
  let still = false;
  button.onclick = () => {
    still = !still;
    avatar.update({still});
    button.textContent = still ? 'Turn motion on' : 'Turn motion off';
  };
  window.addEventListener('pagehide', e => {
    if (!e.persisted) avatar.destroy();
  });
</script>
</html>
```

This motion control assumes a live export. In a single-page application, call `destroy()` during component cleanup. Place the returned controller in charge of this element alone.

### React

```jsx
import StudioAvatar from './controller.jsx';

export function AgentPortrait({state, mood}) {
  return <StudioAvatar state={state} mood={mood} />;
}
```

The wrapper mounts one engine instance, updates it when the native state or mood changes, and destroys it on unmount. Unrecognized state or mood names fall back to the exported values.

### Authoritative application events

```js
import {connectStatus} from './controller.agent.js';

// The application supplies the subscription and its cleanup function.
export function showJob(avatarElement, statusElement, subscribeToThisJob) {
  const controller = connectStatus(avatarElement, statusElement);
  const unsubscribe = subscribeToThisJob(event => controller.setStatus(event.status));
  return () => {
    unsubscribe();
    controller.destroy();
  };
}
```

Subscribe to one job, including its current status. Accept events only from your application's trusted lifecycle. The event names are `idle`, `planning`, `running`, `queued`, `failed` and `succeeded`. The wrapper starts idle regardless of the preview pose. It disables pointer following and reserves state and mood for the adapter. Its status text is separate from the decorative avatar. Do not use animation completion to signal job completion.

## Maintenance and verification

The browser requires no package manager. An optional build step creates [the self-contained export payload](../dist/avatar/export-runtime.js) from the local engine after source changes. It bundles the engine into an inline script string and includes the original generation instructions and license. The normal preview never runs this bundle. The HTML export initializes a material only when that finish is selected. JavaScript and React exports import the selected material directly.

From the project root with an existing Node toolchain, run the relevant commands.

```sh
node --test tests/avatar/exports.test.mjs
node tools/build-avatar-exports.cjs --check
node tests/avatar/exports-host.cjs
node tests/avatar/exports-host.cjs --browser
```

The first test needs only Node. For the build check use the recorded esbuild version 0.28.2. Run the build command without `--check` to regenerate intentionally. The host check needs esbuild, React and React DOM, and covers server rendering and browser bundling. The final command separately requires Playwright and Chromium. Set `CHROMIUM_PATH` for a custom executable. These checks do not install packages. For modules already stored elsewhere, set `NODE_PATH` to the directory containing them.

### Reproduce the independent WebKit host check

The separate evidence archive contains the WebKitGTK helper under `verification/webkit/`. From the project root, set `PYTHONPATH` to that directory. On a Linux machine with the required WebKitGTK 4.1 libraries and an active display, run the following command with Node dependencies available as above.

```sh
python3 tests/avatar/exports-webkit.py
```

This check generates temporary exports, loads them from a loopback server and destroys the temporary folder afterward. It checks painted output and the motion toggle for each HTML material request, then exercises a React client, a JavaScript mount and an event adapter inside one host page. A successful paint can use the flat fallback and does not identify the GPU.
