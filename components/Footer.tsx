import styles from '../styles/Playground.module.scss';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.footerInner}>
      <span>© {new Date().getFullYear()} CodedMarc</span>
      <a href="https://github.com/CodedMarc" target="_blank" rel="noreferrer">GitHub ↗</a>
    </div>
  </footer>
);

export default Footer;
