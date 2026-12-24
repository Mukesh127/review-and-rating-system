import React from 'react';
import styles from './LanguageToggle.module.css';

const LanguageToggle = ({ language, setLanguage }) => {
  return (
    <div className={styles.toggleContainer}>
      <button 
        className={`${styles.toggleBtn} ${language === 'en' ? styles.active : ''}`}
        onClick={() => setLanguage('en')}
      >
        English
      </button>
      <button 
        className={`${styles.toggleBtn} ${language === 'hi' ? styles.active : ''}`}
        onClick={() => setLanguage('hi')}
      >
        हिन्दी
      </button>
    </div>
  );
};

export default LanguageToggle;
