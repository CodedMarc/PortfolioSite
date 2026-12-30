import {Card,handValue} from './arcade';
export const wheelOrder=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const reds=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
export type Bet='red'|'black'|'green'|'even'|'odd'|number;
export const numberColor=(n:number)=>n===0?'green':reds.has(n)?'red':'black';
export function rouletteReturn(n:number,bet:Bet,stake:number){if(typeof bet==='number')return n===bet?stake*36:0;if(bet==='green')return n===0?stake*36:0;if(bet==='even'||bet==='odd')return n!==0&&n%2===(bet==='odd'?1:0)?stake*2:0;return numberColor(n)===bet?stake*2:0;}
export function alignedWheelAngle(previous:number,slot:number){const target=-slot*360/37;const delta=((previous-target)%360+360)%360;return previous-360*3-delta;}
export function blackjackReturn(player:Card[],dealer:Card[],stake:number,split:boolean){const p=handValue(player),d=handValue(dealer),pn=p===21&&player.length===2&&!split,dn=d===21&&dealer.length===2;if(p>21)return 0;if(pn&&dn)return stake;if(pn)return stake*2.5;if(dn)return 0;if(d>21||p>d)return stake*2;if(p===d)return stake;return 0;}
export function canSplit(hand:Card[],count:number,balance:number,stake:number){return count===1&&hand.length===2&&hand[0].rank===hand[1].rank&&balance>=stake;}
export function canDouble(hand:Card[],balance:number,stake:number,splitAces:boolean){return hand.length===2&&handValue(hand)<21&&!splitAces&&balance>=stake;}
