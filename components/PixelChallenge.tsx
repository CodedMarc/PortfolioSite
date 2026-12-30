import { useEffect, useState } from 'react';
import Scenery from './Scenery';
import styles from '../styles/Playground.module.scss';

const sequence = [0, 2, 1, 3, 0, 3, 2, 2, 1, 0, 1, 3];
const symbols = ['◆', '✚', '✦', '●'];
const names = ['Diamond', 'Cross', 'Star', 'Circle'];
type Phase = 'idle' | 'show' | 'play' | 'lost' | 'won';
export default function PixelChallenge() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [round, setRound] = useState(1);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState(-1);
  useEffect(() => {
    if (phase !== 'show') return;
    const timers: number[] = [];
    for (let i = 0; i < round; i++) {
      timers.push(window.setTimeout(() => setLit(sequence[i]), 350 + i * 680));
      timers.push(window.setTimeout(() => setLit(-1), 800 + i * 680));
    }
    timers.push(window.setTimeout(() => { setStep(0); setPhase('play'); }, 350 + round * 680));
    return () => timers.forEach(window.clearTimeout);
  }, [phase, round]);
  function start() { setRound(1); setStep(0); setLit(-1); setPhase('show'); }
  function choose(i: number) {
    if (phase !== 'play') return;
    if (i !== sequence[step]) { setPhase('lost'); return; }
    if (step + 1 === round) {
      if (round === sequence.length) setPhase('won');
      else { setRound(r => r + 1); setPhase('show'); }
    } else setStep(s => s + 1);
  }
  return (
    <section id="challenge" className={styles.world+" "+styles.arcade} aria-labelledby="challenge-title">
      <Scenery scene="arcade" />
      <div className={styles.section}>
      <h2 className={styles.heading} id="challenge-title">Pixel Memory</h2>
      <div className={styles.memory}>
        <div>
          <p className={styles.gameIntro}>Watch the pattern. Repeat it. How far can you go?</p>
          <p role="status" className={styles.gameStatus}>{phase === 'idle' ? 'Ready to play?' : phase === 'show' ? 'Watch closely!' : phase === 'play' ? 'Your turn · ' + step + '/' + round : phase === 'won' ? 'All 12 rounds cleared!' : 'Game over · ' + (round - 1) + ' rounds cleared'}</p>
          <button type="button" className={styles.primary} onClick={start} disabled={phase === 'show' || phase === 'play'}>{phase === 'idle' ? 'Start game ▸' : 'Play again ↻'}</button>
        </div>
        <div className={styles.tiles} aria-label="Memory game tiles">
          {symbols.map((symbol,i) => <button type="button" key={symbol} aria-label={names[i] + (lit === i ? ', lit' : '')} disabled={phase !== 'play'} onClick={() => choose(i)} className={styles.tile + ' ' + (lit === i ? styles.lit : '')}>{symbol}</button>)}
        </div>
      </div>
      </div>
    </section>
  );
}

