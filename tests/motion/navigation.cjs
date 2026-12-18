// Run from the project root. Verify directory URLs under a path prefix too.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const labs = new Map([
  ['', 'Button Lab'], ['avatar/', 'Avatar Lab'],
  ['motion/', 'Motion Lab'], ['visual-effects/', 'Visual Effects']
]);
const root = new URL('https://example.invalid/studio/');
for (const [path, current] of labs) {
  const page = fs.readFileSync('dist/' + path + 'index.html', 'utf8');
  const nav = page.match(/<nav\b[^>]*aria-label="Workspace"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav, current + ' needs a Workspace navigation landmark');
  const links = [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(links.map(([, , html]) => html.replace(/<[^>]*>/g, '').trim()), [...labs.values()]);
  for (const [i, [, attrs]] of links.entries()) {
    const href = attrs.match(/href="([^"]+)"/)?.[1];
    const destination = [...labs.keys()][i];
    assert.equal(new URL(href, new URL(path, root)).href, new URL(destination, root).href);
    assert.equal(attrs.includes('aria-current="page"'), path === destination);
  }
  assert.equal(page.includes('src="engine.js"'), path === 'motion/');
  if (path !== 'motion/') assert.doesNotMatch(page, /(?:src|href)="[^"]*motion\/(?:studio|engine)\.js"/);
}
console.log('PASS 4 workspace landmarks, 16 labelled destinations, active pages and isolated motion scripts');
