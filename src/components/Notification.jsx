import { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import styles from './Notification.module.css';

/** Time on screen before the toast starts leaving (guideline: 3–5s). */
const VISIBLE_MS = 4000;
/** Exit animation length — must match the CSS transition below. */
const EXIT_MS = 240;

const Notification = () => {
  const { notification, clearNotification } = useAppContext();

  const [lastId, setLastId] = useState(null);
  const [closing, setClosing] = useState(false);

  // A new toast resets the exit state. Adjusted during render rather than in
  // an effect so the incoming toast never paints one frame mid-fade-out.
  if (notification && notification.id !== lastId) {
    setLastId(notification.id);
    setClosing(false);
  }

  // Held in a ref so it is not an effect dependency. The countdown must be
  // driven by the toast's identity alone — if it also keyed off a function
  // identity, any unrelated provider re-render could restart it and the toast
  // would appear stuck, which is the failure mode this whole thing is fixing.
  const clearRef = useRef(clearNotification);
  useEffect(() => { clearRef.current = clearNotification; }, [clearNotification]);

  const notificationId = notification?.id ?? null;

  // Two-stage dismissal: fade out, then unmount.
  useEffect(() => {
    if (notificationId == null) return;

    const startExit = setTimeout(() => setClosing(true), VISIBLE_MS);
    const remove = setTimeout(() => clearRef.current(), VISIBLE_MS + EXIT_MS);

    // Re-running for a newer toast clears the previous timers, so a rapid
    // second message can't be cut short by the first one's countdown.
    return () => {
      clearTimeout(startExit);
      clearTimeout(remove);
    };
  }, [notificationId]);

  if (!notification) return null;

  const { message, type } = notification;

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle size={20} className={styles.iconSuccess} />;
      case 'error': return <AlertCircle size={20} className={styles.iconError} />;
      default: return <Info size={20} className={styles.iconInfo} />;
    }
  };

  return (
    <div
      className={`${styles.toast} ${styles[type]} ${closing ? styles.closing : ''}`}
      /* Announced by screen readers without stealing focus */
      role="status"
      aria-live="polite"
    >
      {getIcon()}
      <span className={styles.message}>{message}</span>
      <button
        className={styles.dismiss}
        onClick={clearNotification}
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </div>
  );
};

export default Notification;
