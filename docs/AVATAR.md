# AUTO Creative Studio · Avatar Lab

The new [Avatar Lab](../dist/avatar/index.html) shares navigation and local fonts with Button Lab. The two studios have separate pages, modules, registries and browser storage. There is no application login. Serve the folder on loopback or on a verified owner-only host.

## Start here

Extract the source ZIP into a new directory. From its root, run the following with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [Avatar Lab](http://127.0.0.1:8000/avatar/) or [Button Lab](http://127.0.0.1:8000/). Stop the server with Ctrl+C. Keep the port consistent to see local presets. Opening index.html directly from disk blocks local module and registry loading in many browsers. The standalone HTML export works independently.

1. Pick a character. Below 960 px, open the gallery from the grid button beside the title. Search by name, ID, category or source. The star beside the name marks a favorite. The gallery contains 7 built-ins and 16 community designs. Only the selected character has a live player.
2. Select an animation and a mood. In Look, choose color, depth, material and maximum size. The preview will shrink to fit its available area. The colored dots in the preview switch scene backgrounds. The checkerboard represents transparency.
3. Move a mouse or pen over the character, or drag across it by touch. Vertical gestures can scroll the page. In Motion, use yaw, pitch and gaze sliders. A manual gaze turns off pointer tracking. Use Look to turn it back on.
4. Use the play button, replay, speed control or timeline. When the preview itself is focused, Space toggles play and arrow keys turn the view by five degrees. Escape exits the expanded preview. All controls are native buttons or labeled inputs. The timeline folds away.
5. In Builder, edit the path and eyes and apply. The last valid preview remains on validation failure. Save a custom shape as a preset. A custom shape does not replace a gallery favorite. Presets support import, load, rename, delete with confirmation and export. Use unique names. Local storage warnings mean you should export before reloading.
6. Open Export for a single-file demo or View code for a host module. [Export instructions](AVATAR-EXPORTS.md) explain all nine choices. AI prompt downloads the licensed geometry instructions. No model runs and no prompt is sent.

## Motion and rendering

The pinned engine supplies the motion math, animation blending, blink, breathing, pointer response and painters. The studio clock measures live time continuously. Its eight-second ruler loops, and resets on a new state. Dragging the ruler pauses playback and samples that time from a fresh state without replaying the previous blend or pointer history. Two explicit seeks with matching settings are repeatable. The ruler is not a recording of the last eight seconds. Replay starts the state from zero, including the Done entrance. Exports use the native clock.

The operating system's reduced-motion preference takes priority. Still frame and Reduce motion also park the clock and disable tracking and playback. Explicit reduction stays active across resets and preset changes until turned off in this session. Saved presets retain the editor setting. Changing the OS preference updates a running preview. Playback pauses offscreen and when the document is hidden. An explicit pause preserves the current frame until you change a setting or move the playhead.

Auto starts with flat Canvas. Glass and fluffy load on demand and require positive depth, Canvas and WebGL2. The material label and notice indicate fallback. Choose CSS 3D or SVG for a flat preview without the material shaders. On small screens the renderer badge can hide to fit the controls. Fallback messages remain visible. The SVG export is a flat resting pose. Favor flat for power-sensitive or low-end devices. No physical GPU guarantee is implied.

## Inputs, safety and reuse

- [Registry](../dist/avatar/registry.json) uses schema `auto.avatar-registry` version 1, and contains stable IDs, source, category, geometry, color, thumbnails and engine provenance. Thumbnail paths are relative to the registry. Button Lab retains its own registry format.
- [Data contract](AVATAR-DATA.md) describes import validation, limits and storage recovery. Only geometry JSON up to 16 KiB and versioned preset JSON up to 32 KiB are accepted through their respective inputs. No script, image upload, HTML, plugin or URL loader is provided. The studio checks structure and bounds and calls the upstream validator. An accepted shape can still need visual refinement.
- Event demo is local simulation. The [adapter](../dist/avatar/adapter.js) consumes an authoritative event string. Real connections belong in the host application. No credentials, live backend, analytics, cloud sync or task polling are included. Destroy the controller on unmount.
- For trusted developer code only, use the upstream experimental [state extension interface](../vendor/open-bot-avatar/packages/core/README.md#custom-states). A [pure pose example](../examples/avatar/lean.mjs) can be passed as `instance.update({state: lean})` to an exported JavaScript mount. Imported definitions and presets cannot supply functions or register states. The adapter always uses the six original states.
- [Engine kit](../dist/avatar/engine-kit.zip) contains the exact browser runtime, adapter, license and examples. Extract into its own folder and follow the kit README. The example templates in this source tree receive generated controller modules at kit build time.

| Host event | Native state | Mood |
| --- | --- | --- |
| idle | idle | neutral |
| planning | thinking | neutral |
| running | working | neutral |
| queued | waiting | neutral |
| failed | blocked | neutral |
| succeeded | done | happy |

## Rebuild and verify

No build or package install is needed to run the supplied site. To maintain it, follow the [source inventory and engine steps](AVATAR-ENGINE.md), then run `python3 tools/engine-kit.py`. The engine kit tool calls the local Node runtime. Use `python3 tools/engine-kit.py --check` to verify the entries without regenerating them.

Run the original [four Button Lab checks](VERIFICATION.md) first. Then, with Node 24 and Python 3, run the following.

```sh
node tests/avatar/core-source.mjs
node tests/avatar/core.mjs
node tests/avatar/registry.mjs
node tests/avatar/player.mjs
node tests/avatar/extension.mjs
node --test tests/avatar/model.test.mjs tests/avatar/exports.test.mjs
python3 tools/engine-kit.py --check
```

Optional checks with the pre-existing development modules are documented in the engine and export guides. Run browser checks on a loopback origin dedicated to testing with a fresh, empty profile. Serve the project root on another port with `python3 -m http.server 8010 --bind 127.0.0.1` and open the following paths on http://127.0.0.1:8010 in the foreground. These tests deliberately write and remove fixture data. Never use a personal profile containing real presets.

- `/tests/checks.html` exercises Button Lab.
- `/tests/avatar/ui.html` checks editor behavior, navigation, layouts and persistence.
- `/tests/avatar/player.html` exercises Canvas pixels, fallback, scene transforms, motion and cleanup.
- `/tests/avatar/player-performance.html` samples frame callback intervals.

The accompanying verification archive contains the observed results, screenshots, source checksums, full patch and release gates. Only the contents of `dist/` belong on an approved host. Do not upload the source tree, tests, verification files or upstream development site.
