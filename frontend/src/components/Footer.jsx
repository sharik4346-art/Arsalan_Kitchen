import React from 'react';
import { MapPin, Phone, Clock } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <div className={styles.title}>Arsalan Kitchen</div>
          <p className={styles.desc}>
            Heritage Mughlai &amp; Kolkata Dum Biryani dining room. Curated table hospitality across Diwan Hall, Zaffran Veranda, and Shahi Dastarkhwan.
          </p>
        </div>

        <div className={styles.infoCol}>
          <div className={styles.colTitle}>
            <Clock size={14} strokeWidth={1.75} />
            <span>Service Hours</span>
          </div>
          <p>Lunch: 12:00 PM – 3:30 PM</p>
          <p>Dinner: 7:00 PM – 11:30 PM</p>
        </div>

        <div className={styles.infoCol}>
          <div className={styles.colTitle}>
            <MapPin size={14} strokeWidth={1.75} />
            <span>Park Street Quarter</span>
          </div>
          <p>191 Park Street Heritage Arcade, Kolkata</p>
          <p className={styles.inlineMeta}>
            <Phone size={12} strokeWidth={1.75} />
            <span>+91 33 4012 7860</span>
          </p>
        </div>
      </div>

      <div className={styles.bottom}>
        <span>&copy; {new Date().getFullYear()} Arsalan Kitchen Hospitality. All rights reserved.</span>
        <span>Host Stand Operations Suite</span>
      </div>
    </footer>
  );
}
