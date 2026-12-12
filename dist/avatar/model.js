// Avatar data is local. Treat file imports, editor values and persisted records alike.
import { validateAvatar, STATES, MOODS } from './engine/index.js';
import { parsePath, serializePath, flattenPath, PATH_LIMITS } from './engine/path.js';

export const DEFINITION_LIMIT = 16 * 1024;
export const PRESET_LIMIT = 32 * 1024;
const STORAGE_KEY = 'auto.creative-studio.avatar.v1';
const MAX_PRESETS = 64;
const MAX_FAVORITES = 128;
const encoder = new TextEncoder();

function parse(text, limit, label) {
  if (typeof text !== 'string') throw Error(label+' must be JSON text.');
  if (text.length > limit || encoder.encode(text).length > limit) {
    throw Error(label+' exceeds '+(limit / 1024)+' KiB.');
  }
  try {
    return JSON.parse(text);
  } catch {
    throw Error('Invalid '+label.toLowerCase()+' JSON. Check the quotes, commas and braces.');
  }
}

// Keep only records with exactly the expected own, ordinary data fields.
// Do this before inspecting values, even when called directly by a host.
function fields(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw Error(label+' must be a JSON object.');
  }
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some(key => !keys.includes(key) ||
      !Object.hasOwn(Object.getOwnPropertyDescriptor(value, key), 'value'))) {
    throw Error(label+' requires only these fields — '+keys.join(', ')+'.');
  }
}

function checkId(id) {
  if (typeof id !== 'string' || !/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(id)) {
    throw Error('Use a lowercase ID of 1–40 letters, numbers or internal hyphens.');
  }
}

function displayName(value, label, max) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || name.length > max || /[<>\p{Cc}\p{Bidi_Control}\p{Cs}]|(?:java|vb)script\s*:|data\s*:text\/html|\bon[a-z]+\s*=/iu.test(name)) {
    throw Error(label+' needs 1–'+max+' printable characters without markup or scripts.');
  }
  return name;
}

function checkPath(path) {
  if (typeof path !== 'string' || !path.trim()) throw Error('Body path is required.');
  if (path.length > PATH_LIMITS.maxChars) throw Error('Body path exceeds '+PATH_LIMITS.maxChars+' characters.');
  if (!/^[Mm][^MmZz]+[Zz](?:[\s,]*[Mm][^MmZz]+[Zz])*$/u.test(path.trim())) {
    throw Error('Start each silhouette contour with M and close it with Z.');
  }
  // An SVG elliptical arc can span a much larger area than its endpoints.
  // Bound the normalized outline before the engine samples its filled area.
  let contours;
  try {
    const normalized = serializePath(parsePath(path));
    const segments = parsePath(normalized);
    if (segments.length > PATH_LIMITS.maxSegments) throw Error('Too many path segments.');
    contours = flattenPath(segments);
    // The upstream flattener silently drops empty subpaths, including a bare M…Z.
    if (contours.length !== segments.filter(s => s.c === 'M').length) {
      throw Error('Each closed contour needs at least three points.');
    }
  } catch (error) {
    throw Error('Body path — '+error.message);
  }
  let samples = 0;
  for (const contour of contours) {
    samples += contour.length;
    if (samples > 4096) throw Error('Simplify the silhouette to use fewer curve samples.');
    if (contour.some(([x,y]) => !(x >= 0 && x <= 100 && y >= 0 && y <= 100))) {
      throw Error('Keep all filled contours inside the 100 × 100 canvas. Aim for 8–92 on each axis.');
    }
  }
}

export function validateDefinition(input) {
  fields(input, ['version','id','name','body','eyes'], 'Avatar');
  fields(input.body, ['path'], 'Body');
  fields(input.eyes, ['x','y','spacing','scale'], 'Eyes');
  checkId(input.id);
  displayName(input.name,'Avatar name',40);
  checkPath(input.body.path);
  const result = validateAvatar(input);
  if (!result.ok) throw Error(result.errors.join(' '));
  return result.value;
}

export function parseDefinition(text) {
  return validateDefinition(parse(text, DEFINITION_LIMIT, 'Avatar'));
}

const options = {
  state: STATES, mood: MOODS, material: ['flat','glass','fluffy'],
  background: ['grid','paper','dusk','ink','clear'],
};
const ranges = {
  depth:[0,14], yaw:[-60,60], pitch:[-45,45],
  gazeX:[-1,1], gazeY:[-1,1], speed:[0.25,2], size:[120,480],
};
const colors = ['color','eyeColor'];
const toggles = ['followPointer','still','reducedMotion'];
const configKeys = [...Object.keys(options), ...Object.keys(ranges), ...colors, ...toggles];

export function defaultConfig(color = '#ff6a1a') {
  return validateConfig({
    state:'idle', mood:'neutral', material:'flat', color, eyeColor:'#171320', depth:6,
    yaw:0, pitch:0, gazeX:0, gazeY:0, followPointer:true, still:false, reducedMotion:false,
    speed:1, size:320, background:'grid',
  });
}

export function validateConfig(config) {
  fields(config, configKeys, 'Configuration');
  for (const [key, choices] of Object.entries(options)) {
    if (!choices.includes(config[key])) throw Error('Choose '+key+' from '+choices.join(', ')+'.');
  }
  for (const [key, [min,max]] of Object.entries(ranges)) {
    const value = config[key];
    if (!Number.isFinite(value) || value < min || value > max) {
      throw Error(key+' must be a number between '+min+' and '+max+'.');
    }
  }
  for (const key of colors) {
    if (typeof config[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(config[key])) {
      throw Error(key+' needs six hex digits, for example #8b5cf6.');
    }
  }
  for (const key of toggles) {
    if (typeof config[key] !== 'boolean') throw Error(key+' must be true or false.');
  }
  return Object.fromEntries(configKeys.map(key => [key,config[key]]));
}

export function makePreset(name, definition, config) {
  return {
    version:1, name:displayName(name, 'Preset name', 52),
    definition:validateDefinition(definition), config:validateConfig(config),
  };
}

function validatePreset(data) {
  fields(data, ['version','name','definition','config'], 'Preset');
  if (data.version !== 1) throw Error('Use an Avatar Lab version 1 preset.');
  return makePreset(data.name, data.definition, data.config);
}

export function parsePreset(text) {
  return validatePreset(parse(text, PRESET_LIMIT, 'Preset'));
}

const nameKey = name => name.normalize('NFC').toLowerCase();

function readRecords(raw) {
  const collection = parse(raw, 1024 * 1024, 'Avatar library');
  fields(collection, ['version','favorites','presets'], 'Avatar library');
  const {version, favorites, presets} = collection;
  if (version !== 1 || !Array.isArray(favorites) || favorites.length > MAX_FAVORITES ||
      !Array.isArray(presets) || presets.length > MAX_PRESETS) throw Error('Unsupported collection.');
  favorites.forEach(checkId);
  const checked = presets.map(validatePreset);
  if (new Set(favorites).size !== favorites.length ||
      new Set(checked.map(p => nameKey(p.name))).size !== checked.length) {
    throw Error('Duplicate library records.');
  }
  return { favorites, presets:checked };
}

// Storage access itself can throw in privacy mode. Never clear or repair unfamiliar
// data automatically. A user can still export the current tab's presets as JSON.
export function createLibrary(storage) {
  let raw, favorites = [], presets = [], warning = '';
  const temporary = 'Changes will last only in this tab. Export presets to keep them.';
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    raw = storage.getItem(STORAGE_KEY);
    if (raw !== null) ({ favorites, presets } = readRecords(raw));
  } catch {
    warning = (raw == null ? 'Storage unavailable. ' : 'Saved avatar data is unreadable and was left untouched. ') + temporary;
  }

  function persist() {
    if (warning) return;
    try {
      if (raw !== storage.getItem(STORAGE_KEY)) {
        warning = 'Another tab changed the library. '+temporary;
        return;
      }
      const next = JSON.stringify({version:1, favorites, presets});
      storage.setItem(STORAGE_KEY, next);
      raw = next;
    } catch {
      warning = 'Storage is unavailable or full. '+temporary;
    }
  }
  function index(name) {
    const i = presets.findIndex(item => item.name === name);
    if (i === -1) throw Error('Preset not found.');
    return i;
  }
  function unique(name, except = -1) {
    if (presets.some((item,i) => i !== except && nameKey(item.name) === nameKey(name))) {
      throw Error('A preset with this name already exists.');
    }
  }

  return {
    get favorites() { return favorites.slice(); },
    get presets() { return structuredClone(presets); },
    get warning() { return warning; },
    toggle(id) {
      checkId(id);
      const i = favorites.indexOf(id);
      if (i >= 0) favorites.splice(i,1);
      else {
        if (favorites.length >= MAX_FAVORITES) throw Error('Remove a favorite to add another.');
        favorites.push(id);
      }
      persist();
      return i < 0;
    },
    save(preset) {
      const checked = validatePreset(preset);
      unique(checked.name);
      if (presets.length >= MAX_PRESETS) throw Error('Export and remove a preset to save another.');
      presets.push(checked);
      persist();
    },
    rename(oldName, newName) {
      const i = index(oldName);
      const name = displayName(newName,'Preset name',52);
      unique(name, i);
      presets[i].name = name;
      persist();
    },
    remove(name) {
      presets.splice(index(name),1);
      persist();
    },
  };
}
