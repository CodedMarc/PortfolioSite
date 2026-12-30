import {useEffect,useState} from 'react';
import styles from '../styles/Home.module.scss';
const links=[['My Room','#sidequests'],['Story','#story'],['Would You Rather','#playground'],['Arcade','#arcade'],['Death Note','#notebook'],['Projects','#projects']];
export default function Navbar(){
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape);},[open]);
 return <header className={styles.siteNav}>
 <a href="#Hero" className={styles.NavTitle} onClick={()=>setOpen(false)}>CodedMarc</a>
 <button type="button" className={styles.menuToggle} aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(!open)}><span/><span/><span/></button>
 {open&&<button type="button" aria-label="Dismiss menu" className={styles.menuShade} onClick={()=>setOpen(false)}/>}
 <nav id="site-menu" className={styles.navLinks+' '+(open?styles.navOpen:'')} aria-label="Main navigation">{links.map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}</nav>
 </header>;
}
