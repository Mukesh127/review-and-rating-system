import React, { useRef } from 'react';
import styles from './RatingSlider.module.css';

const RatingSlider = ({ labelEn, labelHi, value, onChange }) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    onChange(parseInt(e.target.value, 10));
  };

  const getScoreColorClass = (val) => {
    if (val === 0) return styles.scoreZero;
    if (val >= 1 && val <= 4) return styles.scoreDanger;
    if (val >= 5 && val <= 6) return styles.scoreWarning;
    if (val >= 7 && val <= 8) return styles.scoreSuccess;
    return styles.scoreExcellent;
  };

  const fillPercentage = (value / 10) * 100;

  return (
    <div className={styles.sliderContainer}>
      <div className={styles.headerRow}>
        <div className={styles.labels}>
          <span className={styles.labelEn}>{labelEn}</span>
          <span className={styles.labelHi}>/ {labelHi}</span>
        </div>
        <div className={`${styles.scoreDisplay} ${getScoreColorClass(value)}`}>
          {value} <span className={styles.outOf}>/ 10</span>
        </div>
      </div>

      <div className={styles.trackWrapper}>
        <input 
          ref={inputRef}
          type="range" 
          min="0" 
          max="10" 
          step="1" 
          value={value} 
          onChange={handleChange}
          className={styles.rangeInput}
          style={{ '--fill-pct': `${fillPercentage}%` }}
        />
        <div className={styles.ticks}>
          <span>0</span>
          <span>2</span>
          <span>4</span>
          <span>6</span>
          <span>8</span>
          <span>10</span>
        </div>
      </div>
    </div>
  );
};

export default RatingSlider;
