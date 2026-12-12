# Reuse a button in a future project

## Pick the smallest useful export

| Export | How to use it |
| --- | --- |
| `all` | Embed the complete snippet once in an HTML document. It includes the button, style and script. |
| `html`, `css` and `js` | Put the markup in the page, load the stylesheet, then execute the script after the button exists. |
| `react` | Import the client component into a React app and pass an optional `onActivate` callback. |
| `tailwind` | Include the exported markup in the files scanned by Tailwind. Keep its animation CSS and script. |

Example for a React client component after exporting `CatPeek.jsx` with the command in the [README](../README.md).

```jsx
import CatPeek from './CatPeek.jsx';

export function PreviewAction({ openPreview }) {
  return <CatPeek onActivate={openPreview} />;
}
```

For plain HTML, the generated script uses `document.querySelector`. To repeat the same effect on one page, connect each matching instance individually or use the React component. Different variants of the same ID share CSS selectors, so scope their styles if they need different rules. Test focus, reduced motion and contrast after changing the host page or colors.

## Use the registry in a script

[registry.json](../dist/registry.json) has schema `auto.button-registry`, version 2. Look up entries by `id`. Each entry includes a name, category, label, description, default settings, supported mix layers and a self-contained snippet. The registry includes executable code. Only use a trusted copy.

```js
const {effects} = require('./dist/registry.json');
const {render} = require('./tools/export.cjs');
const button = effects.find(item => item.id === 'peekcat');
if (!button || !button.layers.includes('lift')) throw Error('Mix unavailable');
const html = button.snippet;
const react = render(button.id, 'react', 'lift');
console.log(button.name, html.length, react.length);
```

The CLI takes `ID [format] [layer]`. It uses default timings, colors and layer strength. To customize them visually, use the studio and copy the edited result. To automate custom settings, review `defaults` in [recipes.js](../dist/recipes.js), `readSettings` in [studio.js](../dist/studio.js) and `build` in [effects.js](../dist/effects.js). Validate external values before passing them into the code generator.

## Add a category

1. Start from an existing `addFamily` call in [expansion.js](../dist/expansion.js) or [stories.js](../dist/stories.js). Append three items with unique lowercase IDs and names. Keep old IDs and ordering stable for existing favorites and presets.
2. Add the labels, instructions, duration, easing, intensity, colors, SVG icon path, markup and CSS. Use the shared timing, easing and power variables. Give keyframes unique names and avoid continuous motion. Keep markup compatible with the React converter in [exports.js](../dist/exports.js).
3. Check the startup script order in [index.html](../dist/index.html). Extending a loaded file keeps the current scripts and test loaders in sync. If you introduce a new file, add it to the browser and Node loaders.
4. Update the count expectations in `tests/recipes.cjs` and `tests/react-harness.js`, the gallery copy, and any browser tests with fixed totals. Keep the original 30-item regression baseline intact. Regenerate the registry with `node tests/make-registry.cjs`.
5. Follow [verification](VERIFICATION.md). Inspect touch behavior, keyboard activation, reduced motion, label clearance, animation start and end states, and exports in a real target project.
