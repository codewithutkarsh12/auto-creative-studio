import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { examples, validateAvatar, STATES, MOODS } from '../../dist/avatar/engine/index.js';
import {
  DEFINITION_LIMIT, PRESET_LIMIT, parseDefinition, validateDefinition, defaultConfig,
  validateConfig, makePreset, parsePreset, createLibrary,
} from '../../dist/avatar/model.js';

const dir = new URL('../../dist/avatar/gallery/', import.meta.url);
const load = name => JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
const colors = load('colors.json');
const gallery = readdirSync(dir).filter(file => file.endsWith('.json') && file !== 'colors.json').map(load);
const sample = gallery.find(d => d.id === 'cat');
const config = defaultConfig('#f8a01c');
const avatarKey = 'auto.creative-studio.avatar.v1';
const buttonKey = 'auto.creative-studio.v2';

function storage() {
  const data = new Map([[buttonKey, '{"stars":["press"],"presets":[]}']]);
  return {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, value); },
  };
}

test('all 23 definitions normalize exactly as upstream and round-trip in presets', () => {
  assert.equal(examples.length, 7);
  assert.equal(gallery.length, 16);
  const ids = new Set();
  for (const d of [...examples, ...gallery]) {
    const expected = validateAvatar(d);
    assert.ok(expected.ok);
    const output = parseDefinition(JSON.stringify(d));
    assert.deepEqual(output, expected.value);
    assert.deepEqual(validateDefinition(output), output);
    const preset = makePreset('  '+d.name+'  ', d, defaultConfig(colors[d.id]));
    assert.equal(preset.name, d.name);
    assert.deepEqual(preset.definition, output);
    assert.deepEqual(parsePreset(JSON.stringify(preset)), preset);
    ids.add(output.id);
  }
  assert.deepEqual(ids, new Set(Object.keys(colors)));
});

test('imports check byte limits and return specific syntax errors', () => {
  for (const [parse, limit, text] of [
    [parseDefinition, DEFINITION_LIMIT, JSON.stringify(sample)],
    [parsePreset, PRESET_LIMIT, JSON.stringify(makePreset('Cat', sample, config))],
  ]) {
    assert.doesNotThrow(() => parse(text.padEnd(limit)));
    assert.throws(() => parse(text.padEnd(limit + 1)), /KiB/);
    assert.throws(() => parse('é'.repeat(limit)), /KiB/);
    assert.throws(() => parse('oops'), /JSON/);
    assert.throws(() => parse('[]'));
    assert.throws(() => parse(null));
  }
});

test('reject unknown fields, executable markup, unsafe paths and malformed eyes', () => {
  for (const data of [
    null, [], {}, { ...sample, version: 2 }, { ...sample, id: 'Cat!'},
    { ...sample, name: '<script>alert(1)</script>' }, { ...sample, name: 'javascript:alert(1)' },
    { ...sample, name: 'a\u202eb' }, { ...sample, state: 'idle' }, { ...sample, color: 'red' },
    { ...sample, body: { ...sample.body, href: 'https://invalid.example' } },
    { ...sample, eyes: { ...sample.eyes, extra: 2 } },
    { ...sample, eyes: { ...sample.eyes, x: 3 } },
    { ...sample, eyes: { ...sample.eyes, y: Infinity } },
    { ...sample, eyes: { ...sample.eyes, scale: 0 } },
    { ...sample, eyes: { ...sample.eyes, spacing: 60 } },
    ...[
      sample.body.path+'M20 20Z', 'M2 2 Z', 'M33 33 L90 90 Z', '<svg onload="alert(1)">',
      'M12 15L80 15L80 80L12 80', 'M12 15A100 0.01 0 1 1 12 85Z',
      'M10 20L20 20Z'+ 'M25 30L20 32Z'.repeat(17), 'M10 20'+'L25 30'.repeat(401)+'Z',
      'M1e900 20L30 40Z', 'M10 20'+ ' '.repeat(6000)+'Z',
    ].map(path => ({...sample, body: {path}})),
  ]) assert.throws(() => validateDefinition(data));
  assert.throws(() => parseDefinition('{"__proto__":{"ok":true},'+JSON.stringify(sample).slice(1)));
  let read = false;
  const malicious = { ...sample, get name() { read = true; return 'Cat'; } };
  assert.throws(() => validateDefinition(malicious));
  assert.equal(read, false);
});

test('native states, moods, materials, backgrounds and numeric extrema are accepted', () => {
  for (const state of STATES) for (const mood of MOODS) for (const material of ['flat','glass','fluffy']) {
    const values = { ...config, state, mood, material };
    assert.deepEqual(validateConfig(values), values);
  }
  for (const background of ['grid','paper','dusk','ink','clear']) {
    const values = { ...config, background, yaw: -60, pitch: 45, depth: 14, speed: 0.25, size: 120, gazeX: -1, gazeY: 1 };
    assert.deepEqual(validateConfig(values), values);
    Object.assign(values, {yaw:60, pitch:-45, depth:0, speed:2, size:480, gazeX:1, gazeY:-1});
    assert.deepEqual(validateConfig(values), values);
  }
});

test('preset schema rejects invalid names, additional keys and incorrect settings', () => {
  const preset = makePreset('A',sample, config);
  for (const change of [
    {version: '1'}, {metadata:{}}, {name:' '}, {name:'a'.repeat(53)}, {name:'<svg>'},
    {definition: {}}, {config: null}, {config: {color:'#123456'}},
  ]) assert.throws(() => parsePreset(JSON.stringify({...preset, ...change})));
  for (const change of [
    {state: 'executing'}, {mood:'angry'}, {material:'unsupported'}, {background:'url()'},
    {color:'#def'}, {eyeColor:123456}, {depth:15}, {yaw:-61}, {pitch:46}, {gazeX:1.2},
    {gazeY:NaN}, {speed:0}, {size:Infinity}, {followPointer:1}, {still:'true'},
    {reducedMotion:null}, {handler:'() => 0'},
  ]) assert.throws(() => validateConfig({...config, ...change}));
});

test('favorites and custom presets survive reload without changing Button Lab data', () => {
  const store = storage();
  const before = store.getItem(buttonKey);
  const library = createLibrary(store);
  assert.equal(library.warning, '');
  library.toggle('book');
  library.toggle('cat');
  library.toggle('book');
  assert.throws(() => library.toggle('<x>'));
  const item = makePreset('Desk', {...sample, id:'my-cat'}, config);
  library.save(item);
  item.config.size = 42;
  assert.throws(() => library.save(item));
  assert.throws(() => library.save(makePreset('DESK',sample,config)), /already/);
  library.save(makePreset('Second',sample,config));
  assert.throws(() => library.rename('Desk','Second'), /already/);
  assert.throws(() => library.rename('missing','Third'));
  assert.throws(() => library.remove('missing'));
  library.rename('Desk','  Desk V2  ');
  library.remove('Second');
  const reloaded = createLibrary(store);
  assert.deepEqual(reloaded.favorites, ['cat']);
  assert.equal(reloaded.presets.length, 1);
  assert.equal(reloaded.presets[0].name, 'Desk V2');
  assert.equal(reloaded.presets[0].definition.id, 'my-cat');
  assert.equal(reloaded.presets[0].config.size, config.size);
  reloaded.presets[0].config.speed = 0;
  assert.equal(reloaded.presets[0].config.speed, 1);
  reloaded.remove('Desk V2');
  assert.deepEqual(createLibrary(store).presets, []);
  assert.equal(store.getItem(buttonKey), before);
});

test('blocked or full storage keeps edits in memory with a warning', () => {
  for (const blocked of [null, { getItem() { throw Error(); } }, {getItem(){return null},setItem(){throw Error()}}]) {
    const library = createLibrary(blocked);
    library.toggle('cat');
    library.save(makePreset('Local',sample,config));
    assert.ok(library.warning);
    assert.deepEqual(library.favorites, ['cat']);
    assert.equal(library.presets[0].name, 'Local');
    library.remove('Local');
    assert.equal(library.presets.length, 0);
  }
});

test('unreadable or incompatible storage is kept intact', () => {
  for (const raw of [
    '{', 'null', 'x'.repeat(1024*1024+1),
    JSON.stringify({ version:2, favorites:[], presets:[] }),
    JSON.stringify({ version:1, favorites:['cat','cat'], presets:[] }),
    JSON.stringify({ version:1, favorites:['cat'], presets:[{name:'bad'}] }),
    JSON.stringify({ version:1, favorites:['cat'], presets:Array(65).fill(null) }),
  ]) {
    const store = storage();
    store.setItem(avatarKey,raw);
    const library = createLibrary(store);
    assert.ok(library.warning);
    library.save(makePreset('Temporary', sample, config));
    assert.equal(store.getItem(avatarKey),raw);
  }
});

test('stale tabs cannot silently overwrite a newer collection', () => {
  const store = storage();
  const first = createLibrary(store);
  const second = createLibrary(store);
  first.toggle('cat');
  second.toggle('book');
  assert.ok(second.warning);
  assert.deepEqual(second.favorites,['book']);
  assert.deepEqual(createLibrary(store).favorites,['cat']);
});

test('gallery and preset limits fail before committing the extra entry', () => {
  const store = storage();
  const library = createLibrary(store);
  for (let i = 1; i <= 128; i++) library.toggle('custom-'+i);
  assert.throws(() => library.toggle('extra'));
  const preset = makePreset('Base', sample, config);
  for (let i = 1; i <= 64; i++) library.save({...preset, name:'Look '+i});
  assert.throws(() => library.save(preset));
  const reloaded = createLibrary(store);
  assert.equal(reloaded.favorites.length, 128);
  assert.equal(reloaded.presets.length, 64);
  reloaded.toggle('custom-1');
  reloaded.remove('Look 1');
  assert.doesNotThrow(() => reloaded.save(preset));
  assert.doesNotThrow(() => reloaded.toggle('extra'));
});
