import Radio from './Radio';
import styles from '../styles/Home.module.scss';
export default function Navbar(){
 return <header className={styles.siteNav}>
   <a href="#Hero" className={styles.NavTitle}>CodedMarc</a>
   <Radio/>
 </header>;
}
