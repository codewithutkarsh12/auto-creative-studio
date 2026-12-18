# Motion Lab

Choose Motion Lab next to Avatar Lab in the workspace bar. [Driftlab](http://127.0.0.1:8000/motion/) opens by default after you start the local server from the README. Each lab runs on its own page. The navigation uses directory links and the current page is marked with aria-current. No Motion Lab scripts or preview assets load in Button Lab or Avatar Lab.

Button Lab, Avatar Lab and Motion Lab share a small stylesheet for the workspace bar. Visual Effects uses those rules inline to preserve its standalone content security policy. Its original eight renderers, parameters, presets and fallback are unchanged. The header and release labels now match the studio.

## Editing

Select a study in the library or the narrow screen selector. The three frame buttons set landscape (8∶5), square (1∶1) or portrait (9∶16). They change the preview's actual dimensions. Use a browser or a phone to test the entire application at a device width.

Drag the timeline, focus it and press arrow keys, or use Play and Replay. Repeat plays forward and back. The five numbered Driftlab stops correspond to Drift, Form, Flow, Light and Bloom. Scroll directly inside the sky or the chapter artwork, including with Page Down and Page Up. The time-of-day buttons, chapters and word buttons move to fixed points. Editing a parameter pauses playback. Changing the editorial lift displays a mid-reveal frame. Fold and separation changes show the end pose.

The system setting takes priority over the manual reduced motion switch. Playback stops on a hidden page. Manual scrubbing and discrete selections remain available. The initial Driftlab movement lasts 1.5 seconds once. No settings are written to browser storage. Each visit starts fresh.

## Sources and reuse

- [Six original studies](../dist/motion/original/index.html) are the unmodified AUTO Motion Fieldnotes Phase 2 HTML, SHA-256 `03bea7733b2401cc3eaa654987492fe2a6a465db7cf31dc44b0106d871f0f14a`. Use the browser Back button to return. Their six editor versions share the player and have different artwork and controls.
- The free MotionSites reference [Driftlab](https://motionsites.ai/) (design ID `driftlab-hero`) informed the jellyfish, lilac sky, layered curved type and scroll sequence. The editor uses an original Canvas 2D illustration, procedural cloud texture, Bézier curves, translucent arms, an elastic bell and five original word cues. It omits the reference video, WebGL keying, remote fonts, audio, navigation and agency outro. No template code or third-party media is distributed.
- Orbit weave traces overlapping ellipses, Signal grid animates an oriented halftone and Ribbon relay rotates shaded vanes. These are three new procedural compositions. The separate Visual Effects shader catalog is excluded from this count.
- Local Inter and DM Mono files use their existing [Inter](../dist/fonts/inter-OFL.txt) and [DM Mono](../dist/fonts/dm-mono-OFL.txt) notices. Standalone exports use system fonts. Typography may vary by platform. The existing Avatar Lab engine and its MIT notices remain unchanged.

## Embed a study

Copy [engine.js](../dist/motion/engine.js) next to the page. The host element must have a positive width and height.

```html
<div id="motion" style="height:clamp(220px,56vw,660px)"></div>
<script src="./engine.js"></script>
<script>
const player = AutoMotion.mount(document.querySelector('#motion'), {
  id: 'driftlab-hero', palette: 'Bloom', duration: 8, amount: 65,
  ease: 'Smooth', progress: 0, loop: false, reduced: false
})
player.play()
</script>
```

Call `player.play(true)` to restart, `pause()` to stop, `seek(0.6)` to display a frame, `animate(0.8, 700)` to move there over 700 ms, `update({palette:'Iris'})` to edit, and `destroy()` when unmounting. A new mount on the same host destroys the old one. The optional third argument to mount receives state changes. A change of ID starts with the new defaults. Use the [registry](../dist/motion/registry.json) for the ten IDs and per-study limits. Only defined keys are supported. Use JSON.parse followed by AutoMotion.normalize for local presets. Supply JSON as data outside script tags and never execute it. Numeric controls are bounded. Progress is a fraction between zero and one. Duration is in seconds. A manual setting of reduced cannot override operating system protection.

The export dialog offers standalone HTML with local controls and a complete renderer, settings JSON, and an embed that needs engine.js. The editor and embed set inline styles for geometry. Keep the host's CSP requirements in mind. The exported standalone HTML embeds its own script. No install, API key, tracking, account, CDN or build step is required.

## Local verification

Run the original Button and Avatar checks, then `node tests/motion/contracts.cjs` and `node tests/motion/navigation.cjs`. Serve the checkout on loopback with `python3 -m http.server 8010 --bind 127.0.0.1`. Use a fresh test browser profile for [the interactive checks](http://127.0.0.1:8010/tests/motion/checks.html). Keep it visible. Do not serve tests from a deployed site. The patch contains no release automation or protection changes. An authorized push to main can trigger Vercel production.
