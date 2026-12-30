import Image from 'next/image';
import { useEffect, useState } from 'react';
import pixelme from '../public/assets/pixelme.svg';
import styles from '../styles/Playground.module.scss';

const chapters = [
  { year: '2014', title: 'The first quest', text: 'My programming journey started with making Minecraft plugins. I wanted to create the things I imagined inside the game.' },
  { year: '2019', title: 'A new path', text: 'After exploring iOS development, I decided to pursue software engineering as a career and focus on the full stack.' },
  { year: 'Next chapter', title: 'Building in the open', text: 'I studied independently, attended Codesmith, built full-stack applications and helped launch an open-source web metrics tool.' },
  { year: 'Today', title: 'Still leveling up', text: 'I work as a software engineer and enjoy building useful software, mentoring other engineers, and learning something new along the way.' },
];

const About = () => {
  const [chapter, setChapter] = useState(0);
  const [visible, setVisible] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [started, setStarted] = useState(false);
  const current = chapters[chapter];

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!started || showAll || reducedMotion) return;
    const timer = window.setInterval(() => setVisible(previous => Math.min(previous + 1, current.text.length)), 19);
    return () => window.clearInterval(timer);
  }, [chapter, current.text, started, showAll, reducedMotion]);

  const complete = reducedMotion || visible >= current.text.length;
  const advance = () => {
    if (!started) { setStarted(true); return; }
    if (!complete) { setVisible(current.text.length); return; }
    setVisible(0);
    setChapter(previous => (previous + 1) % chapters.length);
  };

  return (
    <section id="About" aria-labelledby="story-title">
      <div className={styles.sectionInner}>
        <h2 id="story-title" className={styles.sectionTitle}>Story Mode</h2>
        <div className={styles.storyScene}>
          <div className={styles.storyPortrait}>
            <Image src={pixelme} alt="Marc's pixel-art portrait" width={240} height={240} unoptimized />
            <span>Marc Doran</span>
          </div>
          <div className={styles.storyContent}>
            {showAll ? (
              <div className={styles.timeline}>
                {chapters.map(item => <article key={item.title}><span className={styles.eyebrow}>{item.year}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}
              </div>
            ) : (
              <>
                <div className={styles.storyMeta}><span>{started ? current.year : 'The adventure begins'}</span><span>{chapter + 1} / {chapters.length}</span></div>
                <button type="button" onClick={advance} className={styles.dialogue} aria-label={!started ? 'Start story' : !complete ? 'Reveal full dialogue' : chapter === chapters.length - 1 ? 'Restart story' : 'Next chapter'}>
                  <span className={styles.speaker}>MARC</span>
                  <span className={styles.dialogueText} aria-hidden="true">{!started ? 'Hey! Want to hear how I got into programming?' : current.text.slice(0, reducedMotion ? current.text.length : visible)}{started && !complete && <span className={styles.cursor}>▌</span>}</span>
                  <span className={styles.srOnly}>{!started ? 'Hey! Want to hear how I got into programming?' : current.text}</span>
                  <span className={styles.dialogueNext}>{!started ? 'Start story' : !complete ? 'Reveal text' : chapter === chapters.length - 1 ? 'Play again' : 'Next chapter'} <span aria-hidden="true">▸</span></span>
                </button>
                <div className={styles.chapterDots} aria-label="Story chapters">
                  {chapters.map((item, index) => <button type="button" key={item.title} aria-label={item.title} aria-current={chapter === index ? 'step' : undefined} onClick={() => { setChapter(index); setVisible(0); setStarted(true); }} />)}
                </div>
              </>
            )}
            <button type="button" className={styles.textButton} onClick={() => setShowAll(value => !value)}>{showAll ? 'Return to dialogue' : 'Read the whole story instead'}</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
