import assert from 'node:assert/strict';
import {renderAvatarSvg, examples, isState} from '../../dist/avatar/engine/index.js';
import {defaultConfig,validateConfig} from '../../dist/avatar/model.js';
import {lean} from '../../examples/avatar/lean.mjs';

const frame = (state,time,reducedMotion=false)=>renderAvatarSvg(examples[0],{state,time,reducedMotion});
assert.notEqual(frame(lean,0.6),frame('idle',0.6));
assert.notEqual(frame(lean,0.6),frame(lean,1.4));
assert.equal(frame(lean,0,true),frame(lean,1.4,true));
assert.equal(isState(lean.id),false);
assert.throws(()=>validateConfig({...defaultConfig(),state:lean.id}));
assert.throws(()=>validateConfig({...defaultConfig(),state:lean}));
console.log('PASS host extension via pure pose, reduced motion and editor isolation');
