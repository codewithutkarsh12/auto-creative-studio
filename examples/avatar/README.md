# AUTO Avatar Lab engine kit

This kit uses the browser modules compiled from Open Bot Avatar 0.5.2 by Dominik Scholz, pinned at e10afe49d46da8ffcc6545f5d6e8ba1de4ea8c5d. The compiled build adds studio scene bindings and two material disposal hooks. Retain engine/LICENSE when redistributing the engine. The AUTO event adapter is an additional integration file.

Extract into a fresh folder. Put a downloaded studio module in the root, next to the engine directory and adapter.js. Do not overwrite an earlier export. Load JavaScript as an ES module over HTTP. React components require a host with React already available. Neither the engine nor this demo needs a package install.

To try a local example, run the following command from the extracted folder.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000/examples/ for the simulated event demo. Stop the server with Ctrl+C. In the studio source tree, the engine-kit build tool generates the controller modules and adjusts their relative imports when packing this example folder.

- examples/controller.js exposes mount(host) and returns a controller. Call destroy() on unmount.
- examples/controller.jsx exports a React client component accepting native state and mood props.
- examples/controller.agent.js exposes connectStatus(host, statusElement). Call setStatus with authoritative events only. Use a separate visible status element. Call destroy() on unmount.
- examples/controller.preset.json can be imported into the studio under Presets.

The demonstration buttons send local events directly. In a real app, your existing job lifecycle supplies idle, planning, running, queued, failed or succeeded. An avatar cannot establish whether a job succeeded. Do not connect animation callbacks to task completion.
