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
const casinoCode=ts.transpile(fs.readFileSync('lib/casino.ts','utf8'),{module:ts.ModuleKind.CommonJS});
const casino={};new Function('exports','require',casinoCode)(casino,()=>load('lib/arcade.ts'));
const {blackjackReturn,canSplit,canDouble,wheelOrder,numberColor,rouletteReturn,alignedWheelAngle}=casino;
assert.equal(blackjackReturn([c('A'),c('K')],[c('10'),c('9')],10,true),20);
assert.equal(blackjackReturn([c('A'),c('K')],[c('10'),c('9')],10,false),25);
assert.equal(blackjackReturn([c('10'),c('9')],[c('A'),c('K')],20,false),0);
assert.equal(canSplit([c('8'),c('8','♥')],1,10,10),true);
assert.equal(canSplit([c('8'),c('8','♥')],2,10,10),false);
assert.equal(canSplit([c('8'),c('8','♥')],1,5,10),false);
assert.equal(canDouble([c('5'),c('6')],10,10,false),true);
assert.equal(canDouble([c('A'),c('K')],20,10,false),false);
assert.equal(canDouble([c('A'),c('7')],20,10,true),false);
assert.equal(new Set(wheelOrder).size,37);
assert.equal(wheelOrder.filter(n=>numberColor(n)==='red').length,18);
assert.equal(rouletteReturn(0,'even',10),0);
assert.equal(rouletteReturn(0,0,10),360);
assert.equal(rouletteReturn(32,'red',10),20);
assert.equal(rouletteReturn(32,'black',10),0);
let angle=0;for(let i=0;i<37;i++){angle=alignedWheelAngle(angle,i);const alignment=((angle+i*360/37)%360+360)%360;assert.ok(alignment<0.00001||360-alignment<0.00001);}
console.log('PASS: split/double eligibility and payouts, European wheel color counts, zero handling, straight-up payout, all 37 wheel alignments.');
