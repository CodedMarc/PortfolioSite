const assert=require('node:assert/strict');
const ts=require('typescript'),fs=require('node:fs');
function load(path){const exports={};new Function('exports',ts.transpile(fs.readFileSync(path,'utf8'),{module:ts.ModuleKind.CommonJS}))(exports);return exports;}
const {acceptTap}=load('lib/memory.ts');
const {deck,handValue,payout}=load('lib/arcade.ts');
const g={phase:'play',sequence:[0,1,1,3],step:0,round:4,last:-1,lastAt:0};
assert.equal(acceptTap(g,0,1000),'accepted');
assert.equal(acceptTap(g,0,1010),'ignored'); // accidental duplicate
assert.equal(acceptTap(g,1,1020),'accepted');
assert.equal(acceptTap(g,1,1021),'accepted'); // intentional repeat
assert.equal(acceptTap(g,3,1022),'complete'); // no flash delay
assert.equal(acceptTap(g,3,1023),'ignored');
assert.equal(g.phase,'correct');
assert.equal(acceptTap({...g,phase:'play',step:0,last:-1},2,1200),'wrong');
const c=(rank,suit='♠')=>({rank,suit});
assert.equal(deck().length,52);assert.equal(new Set(deck().map(c=>c.rank+c.suit)).size,52);
assert.equal(handValue([c('A'),c('A'),c('9')]),21);
assert.equal(payout([c('A'),c('K')],[c('10'),c('9')],10),25);
assert.equal(payout([c('10'),c('9')],[c('10'),c('9')],10),10);
assert.equal(payout([c('10'),c('9'),c('5')],[c('10'),c('9')],10),0);
console.log('PASS: rapid memory input, repeated tile, duplicate-tap suppression, deck uniqueness, ace values, blackjack win/push/bust.');
