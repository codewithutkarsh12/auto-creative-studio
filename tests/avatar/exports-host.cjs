'use strict';
// Optional host-project tests. Uses existing React, React DOM and esbuild.
// Add --browser only when an existing Chromium and Playwright are available.
const {mkdtempSync, writeFileSync, cpSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {resolve, join, dirname} = require('node:path');
const assert = require('node:assert/strict');
const React = require('react');
const esbuild = require('esbuild');
const {renderToStaticMarkup} = require('react-dom/server');
const avatar = resolve(__dirname,'../../dist/avatar');

async function run(tmp) {
  const {exportArtifact} = await import('../../dist/avatar/exports.js');
  const {examples} = await import('../../dist/avatar/engine/index.js');
  const {defaultConfig} = await import('../../dist/avatar/model.js');
  const conf = defaultConfig('#5dc68b');
  const def = examples[0];
  const types = ['flat','glass','fluffy'];
  cpSync(join(avatar,'engine'),join(tmp,'engine'),{recursive:true});
  cpSync(join(avatar,'adapter.js'),join(tmp,'adapter.js'));
  const params = {
    absWorkingDir:tmp, bundle:true, write:false,
    nodePaths:[dirname(dirname(require.resolve('react/package.json')))],
    define:{'process.env.NODE_ENV':'"production"'}
  };
  for (const material of types) {
    for (const format of ['react','js','agent']) {
      const {text,filename} = await exportArtifact(format,def,{...conf,material});
      writeFileSync(join(tmp,material+'-'+filename),text);
    }
    const result = esbuild.buildSync({
      ...params, entryPoints:[material+'-'+def.id+'.jsx'], platform:'node',
      format:'cjs', external:['react']
    });
    const path = join(tmp,material+'.cjs');
    writeFileSync(path,result.outputFiles[0].contents);
    const App = require(path).default;
    const html = renderToStaticMarkup(React.createElement(App,{state:'working',mood:'happy'}));
    assert.match(html,/<div style=/);
    assert.ok(html.includes(conf.size+'px'));
    assert.ok(html.includes('aspect-ratio:1'));
  }
  console.log('React '+React.version+' SSR rendered three real wrappers. Hydration and effects require a browser.');
  const entry = `
    import {createElement as h} from "react";
    import {createRoot} from "react-dom/client";
    import Avatar from "./flat-${def.id}.jsx";
    import {mount} from "./glass-${def.id}.js";
    import {connectStatus} from "./fluffy-${def.id}.agent.js";
    const byId = key=>document.getElementById(key);
    const root = createRoot(byId("react"));
    root.render(h(Avatar));
    const mounted = mount(byId("js"));
    const status = connectStatus(byId("agent"),byId("label"));
    byId("start").onclick=()=>{
      root.render(h(Avatar,{state:"working", mood:"happy"}));
      mounted.update({state:"waiting"});
      status.setStatus("running");
    };
    byId("end").onclick=()=>status.setStatus("failed");
    byId("close").onclick=()=>{root.unmount(); mounted.destroy(); status.destroy();};
  `;
  const code = esbuild.buildSync({
    ...params, stdin:{resolveDir:tmp,contents:entry}, platform:'browser',format:'iife'
  }).outputFiles[0].text;
  console.log('Browser host built with the exported React, JS and AUTO event modules.');
  const layout = `<div id="react"></div><div id="js"></div><div id="agent"></div>
    <p id="label"></p><button id="start">Start</button><button id="end">Fail</button>
    <button id="close">Unmount</button>`;
  if (process.argv.includes('--webkit-fixtures')) {
    const folder = resolve(process.argv[process.argv.indexOf('--webkit-fixtures')+1]);
    const save = (name,text) => writeFileSync(join(folder,name),text,{flag:'wx'});
    for (const material of types) {
      save(material+'.html',(await exportArtifact('html',def,{...conf,material})).text);
    }
    save('host.js',code);
    save('host.html','<!doctype html><meta charset="utf-8">'+layout+'<script src="host.js"></script>');
    return;
  }
  if (!process.argv.includes('--browser')) {
    console.log('Browser rendering not run. Add --browser to enable it.');
    return;
  }
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
  const issues = [];
  try {
    for (const material of types) {
      const page = await browser.newPage();
      page.on('pageerror',error=>issues.push(error.message));
      page.on('request',request=>issues.push('Unexpected request: '+request.url()));
      const {text} = await exportArtifact('html',def,{...conf,material});
      await page.setContent(text);
      await page.waitForSelector('#avatar canvas, #avatar [data-avatar-scene]');
      const motion = page.getByRole('button',{name:'Turn motion off'});
      await motion.click();
      await page.getByRole('button',{name:'Turn motion on'}).click();
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.locator('button').waitFor({state:'hidden'});
      if (material==='flat') await page.waitForSelector('#avatar > svg');
      await page.close();
    }
    const page = await browser.newPage();
    page.on('pageerror',error=>issues.push(error.message));
    await page.setContent(layout);
    await page.addScriptTag({content:code});
    for (const id of ['react','js','agent']) {
      await page.waitForSelector(`#${id} canvas, #${id} [data-avatar-scene]`);
    }
    assert.equal(await page.locator('#label').textContent(),'Idle');
    await page.click('#start');
    assert.equal(await page.locator('#label').textContent(),'Working');
    await page.click('#end');
    assert.equal(await page.locator('#label').textContent(),'Blocked');
    await page.click('#close');
    await page.locator('canvas,[data-avatar-scene]').first().waitFor({state:'detached'});
    assert.equal(await page.locator('canvas,[data-avatar-scene]').count(),0);
    assert.deepEqual(issues,[]);
    console.log('Chromium '+browser.version()+': 3 standalone pages, motion toggle, system preference, mounted wrappers, status changes and DOM removal passed.');
  } finally { await browser.close(); }
}

const tmp = mkdtempSync(join(tmpdir(),'avatar-hosts-'));
run(tmp).catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>rmSync(tmp,{recursive:true,force:true}));
