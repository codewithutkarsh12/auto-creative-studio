import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, cpSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Script} from 'node:vm';
import {exportArtifact} from '../../dist/avatar/exports.js';
import {examples, renderAvatarSvg} from '../../dist/avatar/engine/index.js';
import {defaultConfig, parseDefinition, parsePreset, validateConfig, validateDefinition} from '../../dist/avatar/model.js';

const base = new URL('../../dist/avatar/', import.meta.url);
const license = readFileSync(new URL('engine/LICENSE', base), 'utf8').trimEnd();
const sample = validateDefinition(examples[0]);
const config = {...defaultConfig('#7c5bf1'), followPointer:false, gazeX:0.25, yaw:15, pitch:10, speed:1.5};
const build = (format, more = {}, def = sample) => exportArtifact(format, def, {...config,...more}, 'Library 3');

test('distribute strict, round-trippable data and a licensed geometry prompt', async () => {
  assert.deepEqual(parseDefinition((await build('definition')).text), sample);
  assert.deepEqual(validateConfig(JSON.parse((await build('config')).text)), config);
  assert.deepEqual(parsePreset((await build('preset')).text), {
    version:1, name:'Library 3', definition:sample, config
  });
  const prompt = (await build('prompt')).text;
  assert.ok(prompt.includes(license));
  assert.match(prompt, /geometry only/i);
  assert.match(prompt, /"eyes"/);
  assert.match(prompt, /\[describe/i);
});

test('static SVG uses the actual engine resting pose, colors, look and rotation', async () => {
  const svg = await build('svg', {material:'glass'});
  const expected = renderAvatarSvg(sample, {
    ...config, reducedMotion:true, gaze:{x:0.25,y:0},
    view:{yaw:15*Math.PI/180,pitch:10*Math.PI/180}
  });
  assert.ok(svg.text.includes(expected));
  assert.ok(svg.text.includes(license));
  assert.match(svg.note,/flat/i);
  assert.doesNotMatch(svg.text, /<script|<foreignObject|href="(?!#)/);
});

test('HTML bundles its runtime, ships no external resources and has an SVG fallback', async () => {
  const def = {...sample,name:'A & B'};
  for (const material of ['flat','glass','fluffy']) {
    const page = (await build('html', {material}, def)).text;
    assert.ok(page.includes(license));
    assert.ok(page.includes('A &amp; B'));
    assert.match(page, /<svg /);
    assert.doesNotMatch(page, /<script[^>]*\bsrc=|<link\b|<iframe\b|<img\b/i);
    const scripts = [...page.matchAll(/<script>([\s\S]+?)<\/script>/gi)];
    assert.equal(scripts.length,1);
    new Script(scripts[0][1]);
    assert.doesNotMatch(scripts[0][1],/\bimport\s*\(|\beval\s*\(/);
  }
});

test('React, JavaScript and agent modules use only local kit paths and React', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'studio-exports-'));
  try {
    cpSync(new URL('engine/',base),join(tmp,'engine'),{recursive:true});
    cpSync(new URL('adapter.js',base),join(tmp,'adapter.js'));
    writeFileSync(join(tmp,'package.json'),'{"type":"module"}');
    for (const format of ['react','js','agent']) {
      for (const material of ['flat','glass','fluffy']) {
        const {text,note} = await build(format,{material});
        assert.match(note,/kit/i);
        assert.ok(text.includes(license));
        assert.match(text,/\.\/engine\/dom\/index\.js/);
        assert.doesNotMatch(text,/from ['"]https?:/);
        const shaderImports = [...text.matchAll(/from ['"]\.\/engine\/dom\/materials\/(\w+)\.js/g)];
        assert.deepEqual(shaderImports.map(m=>m[1]),material==='flat'?[]:[material]);
        if (format==='react') {
          assert.ok(text.startsWith('"use client"'));
          assert.match(text,/\.destroy\(\)/);
        } else {
          const path = join(tmp,format+'-'+material+'.mjs');
          writeFileSync(path,text);
          const mod = await import(pathToFileURL(path));
          assert.equal(typeof mod[format==='agent'?'connectStatus':'mount'],'function');
        }
      }
    }
  } finally { rmSync(tmp,{recursive:true,force:true}); }
});

test('unsupported formats and unsafe or invalid data are rejected', async () => {
  await assert.rejects(build('unknown'));
  await assert.rejects(build('html', {material:'__proto__'}));
  await assert.rejects(build('html', {color:'#aaaaaa; display: none'}));
  await assert.rejects(build('html', {},{...sample,name:'</script><script>alert(1)'}));
  await assert.rejects(build('js', {},{...sample,onload:'alert(1)'}));
});

test('all 23 characters produce nine named export artifacts and re-importable data', async () => {
  const {characters} = JSON.parse(readFileSync(new URL('registry.json',base),'utf8'));
  assert.equal(characters.length,23);
  for (const {definition, color, id} of characters) {
    const names = new Set();
    for (const format of ['definition','svg','html','react','js','agent','prompt','config','preset']) {
      const result = await build(format,{color},definition);
      assert.ok(result.filename.startsWith(id+'.'));
      assert.ok(result.text.length && result.note && result.mime);
      names.add(result.filename);
      if (format==='definition') assert.deepEqual(parseDefinition(result.text),definition);
      if (format==='preset') assert.deepEqual(parsePreset(result.text).definition,definition);
      if (format==='svg') assert.match(result.text,/<svg xmlns=/);
      if (format==='html') assert.ok(result.text.includes(license));
    }
    assert.equal(names.size,9);
  }
});
