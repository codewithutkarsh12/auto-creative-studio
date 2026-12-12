# AUTO Creative Studio V2

A private, portable copy of the button animation studio. Browse 96 effects across 32 categories, tune timing and colors, and combine a button with one of its supported layers. There are 570 valid combinations.

[Animation registry](dist/registry.json) · [Reuse and extension guide](docs/REUSE.md) · [Verification](docs/VERIFICATION.md)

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

This is an independent snapshot of the private site's version 3. No deployment credentials, browser favorites, named presets, source screenshots or hosting configuration are included. GitHub changes do not update the live site. The static files have no built-in login, so keep this repo private and use an owner-only host for any future deployment.

Run the [verification steps](docs/VERIFICATION.md) after editing. Commit the updated code and registry together.
