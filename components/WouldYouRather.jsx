import { useEffect, useState } from 'react';
import { POLLS, percentages } from '../lib/polls';
import styles from '../styles/Playground.module.scss';

function PollCard({ poll }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/vote?poll=' + encodeURIComponent(poll.id), { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Could not load voting.');
        if (!controller.signal.aborted) setResult(body);
      })
      .catch(err => { if (!controller.signal.aborted) setError(err.message || 'Could not load voting.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [poll.id, retry]);

  async function castVote(choice) {
    if (loading || error || result?.selected != null) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ poll: poll.id, choice }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Could not save your vote.');
      setResult(body);
    } catch (err) {
      setError(err.message || 'Could not save your vote.');
    } finally { setLoading(false); }
  }

  const voted = result?.selected != null;
  const shares = voted ? percentages(...result.counts) : null;
  const total = voted ? result.counts[0] + result.counts[1] : 0;

  return (
    <div className={styles.pollCard}>
      <h3>{poll.question}</h3>
      <div className={styles.choices}>
        {poll.options.map((option, index) => (
          <div className={styles.choiceWrap} key={option}>
            {index === 1 && <span className={styles.or}>OR</span>}
            <button type="button" className={styles.choice} data-selected={voted && result.selected === index} disabled={loading || Boolean(error) || voted} onClick={() => castVote(index)}>
              <span className={styles.choiceKey}>{index === 0 ? 'A' : 'B'}</span>
              <span>{option}</span>
              {voted && <span className={styles.percent}>{shares[index]}%</span>}
              {voted && <span className={styles.voteBar} style={{ width: shares[index] + '%' }} aria-hidden="true" />}
            </button>
          </div>
        ))}
      </div>
      <div role="status" className={styles.pollStatus}>
        {error ? <><span>{error}</span> <button type="button" className={styles.textButton} onClick={() => setRetry(value => value + 1)}>Try again</button></> : loading ? 'Loading voting…' : voted ? total.toLocaleString() + (total === 1 ? ' real vote' : ' real votes') + ' · Thanks for playing!' : 'Cast your vote to see what everyone else picked.'}
      </div>
    </div>
  );
}

export default function WouldYouRather() {
  const [index, setIndex] = useState(0);
  return (
    <section className={styles.playground} id="Playground" aria-labelledby="playground-title">
      <div className={styles.sectionInner}>
        <h2 className={styles.sectionTitle} id="playground-title">Side Quest</h2>
        <div className={styles.gameHeading}><span>Would You Rather?</span><span>Question {index + 1} of {POLLS.length}</span></div>
        <PollCard key={POLLS[index].id} poll={POLLS[index]} />
        <div className={styles.gameNav}>
          <button className={styles.textButton} type="button" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>← Previous</button>
          <button className={styles.textButton} type="button" onClick={() => setIndex(i => (i + 1) % POLLS.length)}>{index === POLLS.length - 1 ? 'Back to first' : 'Next question'} →</button>
        </div>
      </div>
    </section>
  );
}
