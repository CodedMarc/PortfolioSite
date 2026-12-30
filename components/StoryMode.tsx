import { useEffect, useState } from 'react';
import Image from 'next/image';
import pixelme from '../public/assets/pixelme.svg';
import styles from '../styles/Playground.module.scss';

const chapters = [
  { year: '2014', title: 'The first adventure', text: 'My journey started with Minecraft. I was building server plugins for fun, and learning that I could make the games I loved do something new.' },
  { year: '2019', title: 'Choosing my path', text: 'After exploring iOS development and teaching myself to code, I decided to pursue software engineering and specialize in full stack web development.' },
  { year: 'Next chapter', title: 'Building with others', text: 'At Codesmith, I built full stack applications, helped launch an open source product, and worked alongside talented engineers.' },
  { year: 'Professional journey', title: 'Turning passion into a career', text: 'I have spent five years as a software engineer working for AT&T, turning my passion for building things into a professional career.' },
  { year: 'Today', title: 'Still leveling up', text: 'From contributing to open source and mentoring engineers to building my own products, I am always looking for the next interesting problem to solve.' },
];

export default function StoryMode() {
  const [chapter, setChapter] = useState(0);
  const [visible, setVisible] = useState(0);
  const [started, setStarted] = useState(false);
  const [reduced, setReduced] = useState(false);
  const current = chapters[chapter];
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    const section = document.getElementById('story');
    if (!section || !('IntersectionObserver' in window)) { setStarted(true); return () => media.removeEventListener('change', update); }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } }, { threshold: 0.15 });
    observer.observe(section);
    return () => { observer.disconnect(); media.removeEventListener('change', update); };
  }, []);
  useEffect(() => {
    if (!started || reduced || visible >= current.text.length) return;
    const timer = window.setTimeout(() => setVisible(v => v + 1), 21);
    return () => window.clearTimeout(timer);
  }, [started, reduced, visible, current.text]);
  const complete = reduced || visible >= current.text.length;
  function go(index: number) {
    setChapter(index);
    setVisible(0);
    setStarted(true);
  }
  function advance() {
    if (!complete) { setVisible(current.text.length); setStarted(true); }
    else go((chapter + 1) % chapters.length);
  }
  return (
    <section id="story" className={styles.section} aria-labelledby="story-title">
      <h2 id="story-title" className={styles.heading}>Story Mode</h2>
      <div className={styles.storyGrid}>
        <div className={styles.character}>
          <Image src={pixelme} unoptimized={true} alt="Pixel portrait of Marc Doran" width={280} height={280} objectFit="contain" />
          <span>Marc Doran</span>
        </div>
        <div className={styles.dialogue}>
          <div className={styles.dialogueTop}><span>{current.year}</span><span>{chapter + 1} / {chapters.length}</span></div>
          <h3>{current.title}</h3>
          <p className={styles.storyText} aria-hidden="true">{reduced ? current.text : current.text.slice(0, visible)}{!complete && <span className={styles.cursor}>▌</span>}</p>
          <p className={styles.srOnly} aria-live="polite">{current.text}</p>
          <div className={styles.controls}>
            <button type="button" disabled={chapter === 0} onClick={() => go(chapter - 1)}>← Back</button>
            <button type="button" className={styles.primary} onClick={advance}>{!complete ? 'Reveal text' : chapter === chapters.length - 1 ? 'Replay ↻' : 'Continue ▸'}</button>
          </div>
          <div className={styles.chapters} aria-label="Story chapters">
            {chapters.map((item, index) => <button key={item.title} aria-label={item.title} aria-current={chapter === index ? 'step' : undefined} className={chapter === index ? styles.activeChapter : ''} onClick={() => go(index)} />)}
          </div>
        </div>
      </div>
      <a className={styles.skip} href="#playground">Descend deeper ↓</a>
    </section>
  );
}
