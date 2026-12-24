import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import styles from './LoginPage.module.css';

const LoginPage = () => {
  const { login } = useAppContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError(false);
    setLoading(true);

    setTimeout(() => {
      const result = login(username, password);
      if (!result.success) {
        setError(true);
      }
      setLoading(false);
    }, 600);
  };

  const quickLogin = (role) => {
    setUsername(role.toLowerCase());
    setPassword(`${role}@321`);
    setTimeout(() => {
      document.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 100);
  };

  return (
    <div className={styles.container}>
      <div className={styles.overlay}></div>

      {/* Aurora mesh animation */}
      <div className={styles.aurora} aria-hidden="true" />

      <div className={styles.card}>
        <div className={styles.logoArea}>
          <div style={{ display: 'flex', flexDirection: 'column', color: 'var(--gray-900)', textAlign: 'center' }}>
            <h1 style={{ fontSize: '52px', fontWeight: 900, margin: 0, letterSpacing: '-2px', lineHeight: '1', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, var(--blue-900), var(--blue-600))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Informatics
            </h1>
            <span style={{ fontSize: '14px', fontWeight: 400, marginTop: '6px', color: 'var(--gray-500)' }}>
              An e-governance publication from NIC
            </span>
          </div>
        </div>

        <div className={styles.divider}></div>

        <div className={styles.titleBlock}>
          <h2>Advisory Panel Review Portal</h2>
          <p className={styles.titleHi}>सलाहकार पैनल समीक्षा पोर्टल</p>
        </div>

        <form onSubmit={handleLogin} className={styles.form}>
          <div className={styles.field}>
            <label>
              <span className={styles.labelEn}>Username</span>
              <span className={styles.labelHi}>/ उपयोगकर्ता नाम</span>
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={styles.input}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className={styles.field}>
            <label>
              <span className={styles.labelEn}>Password</span>
              <span className={styles.labelHi}>/ पासवर्ड</span>
            </label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && (
            <div className={`${styles.errorBox} fade-in`}>
              <AlertCircle size={16} />
              <span>Invalid credentials. Please try again. / अमान्य क्रेडेंशियल।</span>
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className={styles.spin} size={19} />
                Signing in…
              </>
            ) : (
              'Sign In / साइन इन करें'
            )}
          </button>
        </form>

        <div className={styles.demoSection}>
          <p className={styles.demoLabel}>Select Role for Testing</p>
          <div className={styles.demoButtons}>
            <button className={styles.demoBtnAdmin} onClick={() => quickLogin('Admin')}>Admin</button>
            <button className={styles.demoBtnAuthor} onClick={() => quickLogin('Author')}>Author</button>
            <button className={styles.demoBtnEditor} onClick={() => quickLogin('Editor')}>Editor</button>
          </div>
        </div>
      </div>

      <div className={styles.officialFooter}>
        <p>Government of India &middot; National Informatics Centre &middot; Ministry of Electronics &amp; IT</p>
        <p className={styles.footerHi}>भारत सरकार &middot; राष्ट्रीय सूचना विज्ञान केंद्र &middot; इलेक्ट्रॉनिकी और सूचना प्रौद्योगिकी मंत्रालय</p>
      </div>
    </div>
  );
};

export default LoginPage;
