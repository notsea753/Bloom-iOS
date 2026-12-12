#!/usr/bin/env node
// Exercise the actual game data and checkpoint functions without a DOM.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'www-release/bloom-alpha30-68-game.html','utf8');
const start=html.indexOf("const PROGRESS19=");
const end=html.indexOf("const photoIdAt=",start);
assert(start>=0&&end>start,'Game data anchors missing');
const source=html.slice(start,end);
const storage=new Map();
const context=vm.createContext({localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
vm.runInContext(source,context);
vm.runInContext(`
if(MAX_LEVEL!==150||PHOTO_COUNT!==2148||ARCHIVE_COUNT!==2034||SOPHIA_COUNT!==114)throw Error('Archive totals');
if(new Set(PHOTO_ORDER).size!==PHOTO_COUNT||PHOTO_ORDER.some(x=>!Number.isInteger(x)||x<1||x>PHOTO_COUNT))throw Error('Photo permutation');
for(let level=1;level<=MAX_LEVEL;level++){
 const [size,count]=planForLevel(level);
 if(size!==4||count<1||planPrefix(level)-planPrefix(level-1)!==count)throw Error('Level plan '+level);
 const ids=Array.from({length:count},(_,i)=>PHOTO_ORDER[(planPrefix(level-1)+i)%PHOTO_COUNT]);
 if(new Set(ids).size!==count||ids.some(x=>!x))throw Error('Level photos '+level);
 if(sophiaId(level)<1||sophiaId(level)>SOPHIA_COUNT)throw Error('Sophia '+level);
}
`,context);
const run=s=>vm.runInContext(s,context);
assert.equal(run('readBloomProgress().level'),1);
storage.set('bloom.alpha19.level','49');
assert.equal(run('readBloomProgress().level'),49);
assert.equal(run('saveBloomProgress(49)'),true);
assert.equal(run('readBloomProgress().level'),50);
storage.set('bloom.alpha19.level','invalid');
assert.equal(run('readBloomProgress().level'),50);
run('saveBloomProgress(2)');
assert.equal(run('readBloomProgress().level'),50);
run('saveBloomProgress(150)');
assert.equal(run('readBloomProgress().level'),150);
assert.equal(run('readBloomProgress().finished'),true);
console.log('PASS: 150 level plans, 2148 photo IDs, Sophia range and progress recovery');
