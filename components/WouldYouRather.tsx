import { useEffect, useState } from 'react';
import { Choice, polls, PollResult } from '../lib/polls';
import styles from '../styles/Playground.module.scss';

export default function WouldYouRather() {
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<PollResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const poll = polls[index];
  useEffect(() => {
    const controller = new AbortController();
    setResult(null); setError(''); setBusy(true);
    fetch('/api/poll?id=' + encodeURIComponent(poll.id), { signal: controller.signal, cache: 'no-store' })
      .then(async res => { if (!res.ok) throw new Error(); return res.json(); })
      .then(data => { if (!controller.signal.aborted) setResult(data); })
      .catch(() => { if (!controller.signal.aborted) setError('Voting is temporarily unavailable. Try again in a moment.'); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [poll.id, retry]);
  async function vote(choice: Choice) {
    if (busy || !result || result.choice !== null) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/poll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: poll.id, choice }) });
      if (!response.ok) throw new Error();
      setResult(await response.json());
    } catch { setError('Could not save your vote. Please try again.'); }
    finally { setBusy(false); }
  }
  const total = result?.counts ? result.counts[0] + result.counts[1] : 0;
  const first = total && result?.counts ? Math.round(result.counts[0] * 100 / total) : 0;
  const voted = result?.choice === 0 || result?.choice === 1;
  function navigate(next: number) {
    setBusy(true); setResult(null); setError(''); setIndex(next);
  }
  return (
    <section className={styles.section} id="playground" aria-labelledby="poll-title">
      <div className={styles.kicker}>THE PLAYGROUND</div>
      <h2 className={styles.heading} id="poll-title">Would you rather?</h2>
      <div className={styles.poll}>
        <div className={styles.dialogueTop}><span>Choose your path</span><span>Question {index + 1} / {polls.length}</span></div>
        <div className={styles.options}>
          {poll.choices.map((label, i) => {
            const percent = i === 0 ? first : 100 - first;
            return <button key={i} type="button" disabled={busy || voted || !result} className={styles.option + ' ' + (result?.choice === i ? styles.selected : '')} onClick={() => vote(i as Choice)}>
              {voted && <span className={styles.fill} style={{ width: percent + '%' }} />}
              <span className={styles.optionLabel}><span className={styles.optionKey}>{i === 0 ? 'A' : 'B'}</span>{label}</span>
              {voted && <strong>{percent}%{result?.choice === i ? ' ✓' : ''}</strong>}
            </button>;
          })}
        </div>
        <div className={styles.pollStatus} role="status">{error || (busy ? 'Loading votes…' : voted ? total + (total === 1 ? ' vote' : ' votes') + ' from visitors · Your vote is saved' : 'Vote to reveal how other visitors answered.')}</div>
        <div className={styles.controls}>
          <button type="button" disabled={busy || index === 0} onClick={() => navigate(index - 1)}>← Previous</button>
          {!result && !busy && <button onClick={() => setRetry(r => r + 1)}>Retry</button>}
          <button type="button" className={styles.primary} disabled={busy} onClick={() => navigate((index + 1) % polls.length)}>{index === polls.length - 1 ? 'First question ↻' : 'Next question →'}</button>
        </div>
      </div>
    </section>
  );
}
