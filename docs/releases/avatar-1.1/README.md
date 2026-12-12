# Avatar Lab 1.1 release record

13 December 2026 IST · [Avatar Lab](https://auto-creative-studio.vercel.app/avatar/) · [Button Lab](https://auto-creative-studio.vercel.app/)

The two labs share navigation and use separate registries. This release keeps the reviewed preview's 109 static files intact. The repository adds hosting configuration, an updated README and the release record outside the site. Only the contents of `dist/` should be served.

## Pre-push verification

- [Node checks](node.txt) cover the 96 button effects, 570 mixes, 23 avatars, 1,656 core samples, imports, exports and the engine kit.
- [Button Lab](buttons.txt) passed 2,071 browser assertions. No avatar files loaded on the button route.
- [Avatar Lab](ui.txt) passed 238 browser checks at [six viewport widths](ui.json) from 320 to 1440 CSS pixels.
- [Renderer tests](render.txt) reproduced 276 Canvas frames, exercised both WebGL2 materials and their fallback, and confirmed release of both observed WebGL2 contexts.
- From the repository root, use `(cd dist && sha256sum -c ../docs/releases/avatar-1.1/dist.sha256)` to check the [static file digests](dist.sha256).

## Earlier snapshots

Each archive records a separate stage. Approval decisions, deployment status and instructions inside describe that stage only. The Git integration was confirmed during preview verification. Later releases can change which deployment the production domain serves.

| File | Contents |
| --- | --- |
| [Reviewed source](AUTO-Creative-Studio-Avatar.zip) | The original 313-file snapshot, including the README as it stood before release packaging. |
| [Local verification](AUTO-Verification.zip) | Source and license review, implementation patch, screenshots, test logs and the review PDF. |
| [Preview verification](AUTO-Preview-Verification.zip) | Private preview, access checks, signed-in Chrome interactions, WebKit tests and resource inventory. |

Two pre-existing Button Lab labels were flagged by automated accessibility checks. The optional React stress harness missed a fixed timing deadline. Its completion-based version passed all 96 activations. The preview browser fell back to flat rendering without WebGL2. Local WebKit exercised the WebGL2 materials. Physical phones, physical GPU performance and screen reader behavior remain unverified.

## Rollback

The prior production deployment was `dpl_2mP7KegsUukmzegcsJV8cb9vdCLJ`. The GitHub base was `5b0594e36d4a3820bb3caf2cbbdaf6670ac9b13a`. For an approved rollback, confirm that the previous deployment is still retained and protected, then restore it from Vercel and check the production domain both signed out and as owner. A hosting rollback leaves Git history intact. Before any later push, reconcile the source on a reviewed branch while retaining the dist-only deployment configuration.
