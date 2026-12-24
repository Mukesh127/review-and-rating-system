import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import styles from './StatCard.module.css';
import {
  FileText, Users, CheckCircle, Star, Clock, TrendingUp,
  Monitor, Globe, MapPin, Building2, Focus, Smartphone, Globe2, Award
} from 'lucide-react';

const ICON_MAP = {
  FileText, Users, CheckCircle, Star, Clock, TrendingUp,
  Monitor, Globe, MapPin, Building2, Focus, Smartphone, Globe2, Award
};

const StatCard = ({ title, value, icon, colorTheme, onClick }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const duration = 800;
    const targetValue = parseFloat(value) || 0;
    const isDecimal = String(value).includes('.');

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = targetValue * eased;
      setDisplayValue(isDecimal ? currentVal.toFixed(1) : Math.floor(currentVal));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    if (typeof value === 'number' || !isNaN(parseFloat(value))) {
      window.requestAnimationFrame(step);
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  const IconComponent = ICON_MAP[icon] || FileText;
  const isClickable = typeof onClick === 'function';
  // Word values ("Accolades", "N/A") get typographic treatment, not numeric
  const isTextValue = isNaN(parseFloat(value));

  return (
    <div
      className={`${styles.card} ${styles[colorTheme]} ${isClickable ? styles.clickable : ''}`}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      <div className={styles.topRow}>
        <div className={styles.iconWrapper}>
          <IconComponent size={20} />
        </div>
        {isClickable && (
          <span className={styles.arrowIcon}>
            <ArrowUpRight size={15} />
          </span>
        )}
      </div>
      <div className={styles.valueRow}>
        <div className={`${styles.value} ${isTextValue ? styles.textValue : ''}`}>
          {displayValue}
        </div>
      </div>
      <div className={styles.title}>{title}</div>
    </div>
  );
};

export default StatCard;
