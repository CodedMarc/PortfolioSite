import type { NextPage } from 'next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import StoryMode from '../components/StoryMode';
import WouldYouRather from '../components/WouldYouRather';
import Projects from '../components/Projects';
import SideQuests from '../components/SideQuests';
import Bugs from '../components/Bugs';
import Guestbook from '../components/Guestbook';
import styles from '../styles/Playground.module.scss';

const Home: NextPage = () => (
  <div id="index">
    <Navbar />
    <main>
      <div style={{position:"relative"}}><Hero /><Bugs /></div>
      <StoryMode />
      <WouldYouRather />
      <SideQuests />
      <Guestbook />
      <Projects />
    </main>
    <footer className={styles.footer}>
      <span>© {new Date().getFullYear()} CodedMarc</span>
    </footer>
  </div>
);
export default Home;


