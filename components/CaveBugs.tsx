import { useEffect, useRef, useState } from 'react';
import styles from '../styles/Playground.module.scss';

const bugs = ['left', 'right', 'low'] as const;
export default function CaveBugs() {
  const [splat, setSplat] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function squash(id: string) {
    if (splat.includes(id)) return;
    setSplat(previous => [...previous, id]);
    setCount(previous => previous + 1);
    timers.current.push(setTimeout(() => setSplat(previous => previous.filter(item => item !== id)), 2200));
  }
  return <div className={styles.bugArea} aria-label="Cave bugs">
    {bugs.map((id, index) => <button type="button" key={id}
      className={styles.bug + ' ' + styles[id] + (splat.includes(id) ? ' ' + styles.splatted : '')}
      onClick={() => squash(id)} disabled={splat.includes(id)} aria-label={'Squash flying bug ' + (index + 1)}>
      <span className={styles.bugSprite} aria-hidden="true" />
      {splat.includes(id) && <span className={styles.splatText} aria-hidden="true">SPLAT!</span>}
    </button>)}
    <span className={styles.srOnly} role="status">{count > 0 ? count + ' bugs squashed' : ''}</span>
  </div>;
}
