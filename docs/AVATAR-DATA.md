# Avatar Lab data and storage

Use [model.js](../dist/avatar/model.js) to check editor values and file contents before rendering or saving them. The module keeps appearance settings separate from the upstream geometry contract. It never fetches files or sends data to an external service.

## Import a character

Save the following object as `pocket.json` to try a simple character.

```json
{
  "version": 1,
  "id": "pocket",
  "name": "Pocket",
  "body": {
    "path": "M30 16H70Q86 16 86 32V66Q86 84 68 84H32Q14 84 14 66V32Q14 16 30 16Z"
  },
  "eyes": { "x": 50, "y": 45, "spacing": 17, "scale": 1 }
}
```

The seven built-ins, sixteen gallery characters and private imports all use this shape. Use a distinct, stable lowercase ID with up to 40 letters, digits and internal hyphens. Display names accept 1–40 printable characters. Favorites use the ID, so using the same ID for two characters would also share their favorite marker.

- Use one filled SVG path in a 100 by 100 view box. Close every contour with Z. Wind holes in the opposite direction from the main outline. Keep the shape roughly inside 8–92 on each axis.
- Place the eye pair inside a wide, solid part of the shape. Eye scale ranges from 0.6 to 1.8. Spacing runs from seven times the scale through 40. These bounds alone do not guarantee that the eyes fit.
- The lab checks the outline with the pinned path parser before calling upstream `validateAvatar`. Inputs can have up to 6,000 path characters, 400 segments, 16 subpaths and 4,096 flattened points. Empty contours, excessive arc extents, unknown fields and embedded markup are rejected. Save the normalized result returned by the validator.
- The JSON limit is 16 KiB for a definition and 32 KiB for a preset, measured as UTF-8. Check `File.size` against `DEFINITION_LIMIT` or `PRESET_LIMIT` before reading an uploaded file. Pass decoded text to `parseDefinition` or `parsePreset`. Both throw on invalid input. Display error messages using `textContent`.

## Save appearance with a definition

A version 1 preset contains exactly `version`, `name`, `definition` and `config`. Preset names accept 1–52 printable characters. The collection compares trimmed names using NFC normalization and lowercase matching. The full definition travels with the preset so a custom silhouette can be restored on another device.

```js
import { parseDefinition, defaultConfig, makePreset, createLibrary } from './model.js';

export function savePocket(jsonText) {
  const definition = parseDefinition(jsonText);
  const config = { ...defaultConfig('#8b5cf6'), mood: 'happy', yaw: 10 };
  const preset = makePreset('Pocket at work', definition, config);
  const library = createLibrary();
  library.save(preset);
  return { json: JSON.stringify(preset, null, 2), warning: library.warning };
}
```

Use this example in a module next to `model.js`. A host should catch validation and duplicate-name errors. `validateConfig` requires a complete record, so start with `defaultConfig` and override only the settings you need.

| Setting | Accepted values |
| --- | --- |
| state | idle, thinking, working, waiting, blocked, done |
| mood | neutral, happy |
| material | flat, glass, fluffy |
| color and eyeColor | Six hex digits prefixed by # |
| depth | 0–14 |
| yaw and pitch | −60 to 60 and −45 to 45 degrees, respectively |
| gazeX and gazeY | −1 to 1 |
| speed | 0.25–2 |
| size | 120–480 CSS pixels, constrained by the preview area |
| background | grid, paper, dusk, ink, clear |
| followPointer, still and reducedMotion | Boolean values |

Executable state extensions do not enter the JSON schema. Use the engine's documented extension interface only in trusted host code.

## Storage and recovery

The local storage key `auto.creative-studio.avatar.v1` contains a version, up to 128 favorite IDs and up to 64 named presets. The Button Lab key `auto.creative-studio.v2` remains separate. Each site origin and browser profile maintains its own collection. Export preset JSON before moving browsers, changing hosts or clearing site data.

Read `library.presets` or `library.favorites` for snapshots. Use `toggle(id)`, `save(preset)`, `rename(oldName, newName)` and `remove(name)` to change records. Check `library.warning` after creation and each operation. If storage is blocked, full, unreadable, incompatible or visibly changed in another tab, edits continue in memory and the existing stored value is preserved. Export the temporary presets before reloading. The stale-tab check compares the stored text before writing. It cannot atomically arbitrate simultaneous writes.

Run `node --test tests/avatar/model.test.mjs` from the project root for definition round trips, invalid input, storage failures, collection limits and isolation checks.
