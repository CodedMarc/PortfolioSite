import type { NextPage } from 'next';
import {useEffect,useState} from 'react';
import {defaults,Content,validContent} from '../lib/content';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import StoryMode from '../components/StoryMode';
import WouldYouRather from '../components/WouldYouRather';
import Projects from '../components/Projects';
import SideQuests from '../components/SideQuests';
import Bugs from '../components/Bugs';
import Guestbook from '../components/Guestbook';
import Arcade from '../components/Arcade';
import styles from '../styles/Playground.module.scss';

const Home: NextPage = () => {const [content,setContent]=useState<Content>(defaults);useEffect(()=>{fetch("/api/content").then(r=>r.json()).then(v=>{if(validContent(v))setContent(v);}).catch(()=>{});},[]);return (
  <div id="index">
    <Navbar />
    <main>
      <div id="hero-world"><Hero /><Bugs /></div>
      <SideQuests room={content.room}/>
      <StoryMode stories={content.stories}/>
      <WouldYouRather polls={content.polls}/>
      <Arcade />
      <Guestbook />
      <Projects />
    </main>
    <footer className={styles.footer}>
      <span>© {new Date().getFullYear()} CodedMarc</span>
    </footer>
  </div>
);};
export default Home;


