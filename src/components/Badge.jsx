import React from 'react';
import styles from './Badge.module.css';
import { CheckCircle, Clock } from 'lucide-react';

const Badge = ({ type, text, icon }) => {
  return (
    <span className={`${styles.badge} ${styles[type]}`}>
      {icon === 'check' && <CheckCircle size={12} className={styles.icon} />}
      {icon === 'clock' && <Clock size={12} className={styles.icon} />}
      {text}
    </span>
  );
};

export default Badge;
