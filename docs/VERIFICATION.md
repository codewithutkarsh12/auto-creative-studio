# Verify the studio

## Fast local checks

Run the following commands from the repository root with Node.js. These checks use only built-in modules. The import was verified with Node 24.

```sh
node tests/layout.cjs
node tests/recipes.cjs
node tests/make-registry.cjs --check
node tests/export.cjs
```

The checks cover control IDs, the baseline of 30 effects, unique names and keyframes, all 96 exports, 570 supported base and layer combinations, registry consistency, and CLI validation. After an intentional change to the animation source, rebuild with `node tests/make-registry.cjs` and repeat the checks. Review the resulting diff before committing.

## Browser checks

Start an additional loopback server from the repository root to make both the tests and the site accessible locally. Use a clean browser profile. The harness exercises the editor, loads the catalog and opens many preview frames. Keep the tab in the foreground with standard motion enabled while it runs. The tests also switch to reduced motion explicitly.

```sh
python3 -m http.server 8010 --bind 127.0.0.1
```

- [Automated browser checks](http://127.0.0.1:8010/tests/checks.html) report a final assertion count and failures.
- [Phone widths](http://127.0.0.1:8010/tests/phone-test.html) show the expanded gallery in three frames.
- [Contact sheet](http://127.0.0.1:8010/tests/contact.html?first=0&frame=0.5) shows the catalog at half duration. Use `first=30` to focus on the 66 additions.
- For optional React testing, run `node tests/react-check.cjs /path/to/node_modules` with an existing compatible React 19, React DOM and Scheduler installation. Open [the generated harness](http://127.0.0.1:8010/dist/react-check.html). The harness adapts imports to the local production runtime. Delete `dist/react-check.js` and `dist/react-check.html` before packaging.

Stop the server with Ctrl+C. Never deploy the repository root or test harnesses. A private deployment needs an authenticated hosting layer in front of the reviewed static files.

## Imported site version 3

The 20 production files in `dist` were compared byte for byte with the packaged release and its source revision `de7c71399b742ee5810ab92e0a45917748eb62e1`. The separate host configuration is intentionally excluded. To compare a checkout with this original snapshot, run `sha256sum --check docs/V3-SHA256SUMS` from the repository root on Linux. Later intentional production edits will change those hashes.

The pre-deployment Chrome run recorded 2,071 passing assertions across ten widths from 320 to 1536 pixels. All 96 standalone snippets and Tailwind markup fallbacks activated. The optional React 19 harness mounted, activated and unmounted all 96 mixed components. This is historical browser evidence for the imported files. The backup checks exercised Node and file integrity again.

A full Tailwind build, screen reader audit and physical device tests remain outstanding. Frame samples depend on hardware and browser load.

## Design references

The team used these as references for interaction concepts. The studio runs without these libraries.

- [Hover.css catalog](https://ianlunn.github.io/Hover/) and [repository](https://github.com/IanLunn/Hover)
- [React Bits split text](https://reactbits.dev/text-animations/split-text)
- [Animate.css timing example](https://github.com/animate-css/animate.css/blob/main/source/attention_seekers/rubberBand.css)
- [GSAP timeline concepts](https://gsap.com/docs/v3/GSAP/Timeline/)
