'use strict';
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const {join} = require('node:path');
const {effects} = require('../dist/registry.json');
const cli = join(__dirname, '..', 'tools', 'export.cjs');
const run = (...args) => spawnSync(process.execPath, [cli, ...args], {encoding:'utf8', cwd:__dirname});
const list = run('list');
assert.equal(list.status, 0, list.stderr);
assert.deepEqual(list.stdout.trim().split('\n').map(row=>row.split('\t')[0]), effects.map(item=>item.id));
const {render} = require(cli);
let mixes = 0;
for (const effect of effects) {
  assert.equal(render(effect.id), effect.snippet);
  assert.match(render(effect.id,'html'), /<button /);
  assert.match(render(effect.id,'css'), /prefers-reduced-motion/);
  assert.match(render(effect.id,'js'), /querySelector/);
  assert.match(render(effect.id,'react'), /export default function/);
  assert.match(render(effect.id,'tailwind'), /touch-manipulation/);
  for (const layer of effect.layers) {
    assert.ok(render(effect.id,'all',layer).includes('ab-layer-'+layer));
    mixes++;
  }
}
assert.equal(run('peekcat').stdout, effects.find(e=>e.id==='peekcat').snippet+'\n');
assert.ok(run('peekcat','react','lift').stdout.includes('ab-layer-lift'));
for (const args of [['unknown'],['lift','react','lift'],['lens','constructor'],['lens','all','oops'],['lens','js','lift','unused']]) {
  const result = run(...args);
  assert.equal(result.status, 1);
  assert.equal(result.stdout,'');
  assert.ok(result.stderr.trim());
}
console.log('Export CLI passed for', effects.length, 'buttons in all six formats and', mixes, 'mixed snippets.');
