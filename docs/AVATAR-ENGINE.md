# Avatar engine provenance and verification

## Source and license

The studio uses [open-bot-avatar 0.5.2](https://github.com/DominikScholz/open-bot-avatar/tree/e10afe49d46da8ffcc6545f5d6e8ba1de4ea8c5d) by Dominik Scholz. The [original repository](../vendor/open-bot-avatar) includes the [geometry contract](../vendor/open-bot-avatar/docs/avatar-contract.md), [generation instructions](../vendor/open-bot-avatar/skills/generate-avatar/references/system-prompt.md), TypeScript, tests, and the upstream demonstration project. Only files under the studio's own `dist` belong on the host. No upstream CI, release scripts, React demo or development dependencies need to run to use this build.

Keep the [MIT copyright and permission notice](../dist/avatar/engine/LICENSE) in copies of the software. The upstream root, package and distributed engine licenses matched byte for byte. The [gallery](../vendor/open-bot-avatar/gallery/README.md) is covered by the upstream MIT license. The AUTO adapter is a separate local integration file supplied with the AUTO Avatar Intelligence v1.1 bundle.

| Check | Recorded value |
| --- | --- |
| Pinned commit | `e10afe49d46da8ffcc6545f5d6e8ba1de4ea8c5d` |
| Reconstructed Git tree | `78afc305751f04e2e6eae095c11cab5fbdac48ce` |
| Upstream files | 161 files, 1,868,053 bytes |
| Upstream ZIP SHA-256 | `4c3f9ef9631604fae7aded5cd84fe70a08adde689905ceec3e7ccf00e1708c5d` |
| AUTO v1.1 ZIP SHA-256 | `eeadb61e4efa63de24785e2eae10ade0fc4e9ccec5a70a87d9ddf9600636aad7` |
| AUTO v1.1 file manifest | 174 entries matched their SHA-256 values |

Both input archives passed their ZIP CRC checks. The tree calculation uses Git's blob and directory encoding, with `skills/generate-avatar/scripts/validate.sh` treated as executable even on filesystems that discard ZIP permissions. The result agrees with the upstream tree recorded in the supplied verification report. Preserve hidden files and original line endings when copying the vendor directory. Run upstream tests on a disposable copy to avoid leaving generated files in this tree.

## Build and changes

The browser imports local ES modules. The candidate was compiled with the available TypeScript 5.9.3 and Node 24.24.0. Upstream specifies TypeScript ^7.0.2. This build deliberately omits declaration and source map files. From a disposable working copy, with the named tools already available, reproduce the engine and apply studio hooks using these commands.

```sh
tsc -p vendor/open-bot-avatar/packages/core/tsconfig.build.json --declaration false --declarationMap false --sourceMap false --outDir dist/avatar/engine
cp vendor/open-bot-avatar/LICENSE dist/avatar/engine/LICENSE
node tools/player-release.mjs
node tools/avatar-registry.mjs
node tools/build-avatar-exports.cjs
python3 tools/engine-kit.py
```

The export runtime step uses esbuild. The final step packages the kit with Python and Node. Regenerate the downloadable engine kit after changing the engine or adapter. The unmodified TypeScript and the runtime JavaScript are stored separately.

After removing the original source map trailers and trimming file boundaries, 34 of 37 compiled modules matched the supplied AUTO bundle. Three generated modules have intentional changes from [the lifecycle patch](../tools/player-release.mjs).

- `dom/mount.js` exports the existing scene painter so the studio can use its own seekable clock.
- `dom/glass/renderer.js` and `dom/fluffy/renderer.js` expose a cleanup hook for an idle GPU context, its listeners and pending cache timer.
- The gallery files, color map and [adapter](../dist/avatar/adapter.js) match the supplied bundle. The adapter uses authoritative host events and the engine's existing mount API.

The original shared mount clock retains its page-level visibility, display-scale and media-query listeners for the lifetime of the page. Destroying a mount removes the individual subscription, observers and pointer tracking and cancels the final scheduled frame. The dedicated studio player manages its own clock.

## Fresh verification

Run these from the studio repository root. The first two commands use Node built-ins. The third requires an existing jsdom installation visible to Node.

```sh
node tests/avatar/core-source.mjs
node tests/avatar/core.mjs
node tests/avatar/core-adapter-dom.mjs
```

Optionally pass the path to the extracted, trusted AUTO v1.1 bundle as the first argument to `core.mjs` for the reference comparison. The script checks its manifest and reference module digests before importing the reference engine. The same argument for `core-source.mjs` also expects both original ZIPs alongside the extracted bundle.

| Scope | Fresh result | Boundary |
| --- | --- | --- |
| Source integrity | Tree, MIT copies, 17 gallery JSON files including colors, and original archive checks passed | The comparison uses recorded reference digests |
| Compiled engine | 1,656 of 1,656 samples passed | Seven built-ins and 16 gallery entries, six states, two moods, both reduced-motion settings and three timestamps at 0, 0.9 and 2.4 seconds |
| Reference parity | All sampled SVG strings, vector frames and CSS scene frames matched the supplied bundle, along with static scene markup for every definition | Compares generated output, without rasterizing pixels |
| Interaction primitives | Radial gaze, eased and reduced responses, return to rest, state blending and reset passed | Pure functions |
| Adapter | All six event mappings, repeated events, invalid events and idempotent cleanup passed with a mount spy | The host must supply real task events |
| Adapter DOM | Three mount/update/destroy cycles passed with the actual mount API, six events in each cycle, quiet motion parking, media change and final frame cancellation | jsdom 26.1.0 with a controlled frame clock and media query |
| Upstream core tests | 220 of 220 passed in all 18 files, including strict validation for the 16 community definitions | Isolated original TypeScript with Vitest 5.1.2 and Vite 8.4.2. Upstream specifies jsdom ^30.1.3, while the existing runtime had 26.1.0. Canvas calls in this suite use test doubles. |

The upstream command was `vitest run --project core` from the root of an isolated source copy using pre-existing development tools. The upstream React demo site's separate test project and production build were outside this core check. No installation or package script for publishing was needed.

The earlier AUTO report also recorded 1,656 combinations. The new run repeats that grid and adds cross-build equality checks. The two counts overlap. The result covers generated frames and simulated DOM behavior. Browser display, touch and GPU evidence must be evaluated separately.
