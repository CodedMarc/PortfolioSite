export type Phase='idle'|'show'|'play'|'correct'|'lost'|'won';
export type MemoryState={phase:Phase;sequence:number[];step:number;round:number;last:number;lastAt:number};
export type MemoryInput='ignored'|'wrong'|'accepted'|'complete';
/** Process a tap synchronously, independently of React rendering or visual flash timing. */
export function acceptTap(g:MemoryState,i:number,now:number):MemoryInput{
 if(g.phase!=='play')return 'ignored';
 if(i!==g.sequence[g.step]&&i===g.last&&now-g.lastAt<110)return 'ignored';
 g.last=i;g.lastAt=now;
 if(i!==g.sequence[g.step]){g.phase='lost';return 'wrong';}
 g.step++;
 if(g.step===g.round){g.phase=g.round===12?'won':'correct';return 'complete';}
 return 'accepted';
}
