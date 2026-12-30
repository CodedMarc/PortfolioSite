import { useEffect, useState } from 'react';
import styles from '../styles/Playground.module.scss';
import home from '../styles/Home.module.scss';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 70);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <header className={styles.nav + (scrolled ? ' ' + styles.navScrolled : '')}>
    <span className={home.NavTitle + ' ' + styles.brand}>CodedMarc</span>
    <nav aria-label="Main navigation" className={styles.navLinks}>
      <a href="#story">Story</a><a href="#playground">Play</a>
    </nav>
  </header>;
}
