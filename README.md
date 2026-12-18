# AUTO Creative Studio V2

[Button Lab](dist/index.html) · [Avatar Lab](docs/AVATAR.md) · [Motion Lab](docs/MOTION.md) · [Visual Effects](dist/visual-effects/index.html)

Start the local server below, then choose Motion Lab in the workspace bar to open Driftlab. The same four destinations are available on desktop and mobile.

[Avatar release files and verification](docs/releases/avatar-1.1/README.md)

Avatar Lab lets you pose and animate 23 characters. Start with the [workspace guide](docs/AVATAR.md), [engine sources and licenses](docs/AVATAR-ENGINE.md) or [avatar registry](dist/avatar/registry.json). For local use, open [the character workspace](http://127.0.0.1:8000/avatar/) after starting the server below.

In Button Lab, browse 96 effects across 32 categories, tune timing and colors, and combine a button with one of its supported layers. There are 570 valid combinations.

[Animation registry](dist/registry.json) · [Reuse and extension guide](docs/REUSE.md) · [Verification](docs/VERIFICATION.md)

## Motion studies

Open [Motion Lab](http://127.0.0.1:8000/motion/) after starting the local server. The [editor and integration guide](docs/MOTION.md) covers Driftlab, the six Phase 2 studies, three generative prints, HTML and JSON exports, and the separate [Visual Effects](http://127.0.0.1:8000/visual-effects/) workspace.

## Run the studio

From the repository root, run this command with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local studio](http://127.0.0.1:8000/) or [the 66 new effects](http://127.0.0.1:8000/#new). Stop the server with Ctrl+C. The studio runs without a build step, package install, CDN or API key. The local server only listens on the same computer.

Choose a button in Animations. Use Timeline to scrub, Mix to add a second motion, and Checks to sample frame timing and inspect the current button. Use the curve icon beside Easing to edit Bézier handles. Save a preset to keep the settings in this browser.

## Reuse one button

Open the export panel in the studio to copy a custom design. For automation, the included Node.js tool prints code using the same defaults as the studio. Run it from this folder with a recent Node.js version. Use fresh output filenames because shell redirection replaces existing files.

```sh
node tools/export.cjs list
node tools/export.cjs peekcat > cat-peek.html
node tools/export.cjs peekcat react lift > CatPeek.jsx
node tools/export.cjs lens tailwind > liquid-glass.html
```

The first command lists stable IDs, titles and categories. The third creates a Cat Peek component with Shadow Lift. Connect real product actions yourself. The demo simulates progress, like counts and success states locally.

## What is stored here

| Location | Purpose |
| --- | --- |
| [dist](dist) | Editable HTML, JavaScript, CSS, SVG, local fonts and generated registry |
| [tools/export.cjs](tools/export.cjs) | Export a button or a mix without opening the editor |
| [tests](tests) | Recipe, browser, layout, export and registry checks |
| [docs](docs) | Extension guide, test notes and checksums for the imported production files |

The first 12 names and groups came from a saved reference image and an earlier AUTO demo. The motion and artwork are original interpretations. The next 18 and the 66 additions are original designs. Font licenses are included for [Inter](dist/fonts/inter-OFL.txt) and [DM Mono](dist/fonts/dm-mono-OFL.txt).

## Privacy and updates

Keep the repository private. Vercel Authentication protects the hosted files, including direct asset URLs. The static app has no built-in login. Browser favorites and named presets stay in each browser and origin.

The Vercel project is connected to GitHub. Treat a push to main as a possible production release. Run the [Button Lab checks](docs/VERIFICATION.md), [Avatar Lab checks](docs/AVATAR.md#rebuild-and-verify) and [Motion Lab checks](docs/MOTION.md#local-verification) first. Verify owner-only access before releasing. The [deployment configuration](vercel.json) serves only the prebuilt dist directory. Keep the tests, upstream development site and review archives outside it.
