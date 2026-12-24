import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAppContext } from '../context/AppContext';
import { ChevronRight, Bell, Home, X, Menu, ArrowLeft, Sun, Moon } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import styles from './TopBar.module.css';

const NOTIFS = [
  { id: 1, type: 'system',  title: 'Maintenance tonight at 2 AM', detail: 'Scheduled downtime — please save your work.' },
  { id: 2, type: 'alert',   title: '3 articles pending your review', detail: 'Deadline: end of quarter.' },
  { id: 3, type: 'info',    title: 'Amit V. granted editor access', detail: 'User management updated.' },
];

const TopBar = ({ navigate, currentView, viewParams, onOpenNav, onBack, showBack }) => {
  const { currentUser, language, resolvedTheme, toggleTheme } = useAppContext();
  const [showNotif, setShowNotif] = useState(false);
  const [dismissed, setDismissed] = useState([]);
  const notifRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      // The panel is portaled out of notifRef, so it needs checking separately
      if (notifRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setShowNotif(false);
    };
    // pointerdown covers touch as well as mouse; mousedown alone left the
    // panel open on tap-outside on touch devices
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, []);

  // Escape closes the panel
  useEffect(() => {
    if (!showNotif) return;
    const onKey = (e) => e.key === 'Escape' && setShowNotif(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showNotif]);

  // On phones the panel is a sheet over a scrim — stop the page scrolling
  // underneath it. Desktop keeps its dropdown behaviour.
  useEffect(() => {
    const isSheet = window.matchMedia('(max-width: 640px)').matches;
    if (!showNotif || !isSheet) return;
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [showNotif]);

  if (!currentUser) return null;

  const activeNotifs = NOTIFS.filter(n => !dismissed.includes(n.id));

  const crumbs = () => {
    const base = [{ label: 'Home', view: 'dashboard' }];
    if (currentView === 'category') {
      const cat = CATEGORIES.find(c => c.id === viewParams.categoryId);
      if (cat) base.push({ label: language === 'en' ? cat.label : cat.labelHi });
    } else if (currentView === 'article-detail') {
      base.push({ label: 'Article Review' });
    } else if (currentView === 'all-articles') {
      base.push({ label: 'All Articles' });
    } else if (currentView === 'user-management') {
      base.push({ label: 'User Management' });
    } else if (currentView === 'pending-reviews') {
      base.push({ label: 'Pending Reviews' });
    } else if (currentView === 'my-articles') {
      base.push({ label: 'My Articles' });
    } else {
      base.push({ label: 'Dashboard' });
    }
    return base;
  };

  const breadcrumbs = crumbs();

  return (
    <header className={styles.topbar}>
      {/* Drawer trigger — only rendered below the desktop breakpoint */}
      <button
        className={styles.menuBtn}
        onClick={onOpenNav}
        aria-label="Open navigation menu"
        aria-controls="app-nav"
        data-icon-only
      >
        <Menu size={20} />
      </button>

      {/*
        Back control for phones. Below 640px the breadcrumb is hidden, which
        left screens like All Articles with no visible way back — only the
        hamburger, which you had to already know about.
      */}
      {showBack && (
        <button
          className={styles.backBtn}
          onClick={onBack}
          aria-label="Go back"
          data-icon-only
        >
          <ArrowLeft size={19} />
        </button>
      )}

      {/* Breadcrumb (desktop/tablet) */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Home size={14} className={styles.homeIcon} />
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className={styles.crumbItem}>
            {i > 0 && <ChevronRight size={14} className={styles.crumbSep} />}
            {crumb.view && i !== breadcrumbs.length - 1 ? (
              <button className={styles.crumbLink} onClick={() => navigate(crumb.view)}>
                {crumb.label}
              </button>
            ) : (
              <span className={styles.crumbCurrent} aria-current="page">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      {/* Compact page title (mobile) — breadcrumbs don't fit under 640px */}
      <span className={styles.mobileTitle}>
        {breadcrumbs[breadcrumbs.length - 1]?.label}
      </span>

      {/* Right actions */}
      <div className={styles.actions}>
        {/* Theme toggle */}
        <button
          className={styles.iconBtn}
          onClick={toggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification bell */}
        <div className={styles.notifWrap} ref={notifRef}>
          <button
            className={`${styles.iconBtn} ${showNotif ? styles.iconBtnActive : ''}`}
            onClick={() => setShowNotif(v => !v)}
            aria-label="Notifications"
            aria-expanded={showNotif}
            aria-haspopup="dialog"
          >
            <Bell size={18} />
            {activeNotifs.length > 0 && (
              <span className={styles.notifBadge}>{activeNotifs.length}</span>
            )}
          </button>

          {/*
            Portaled to <body> on purpose: the topbar sets backdrop-filter,
            which makes it a containing block for position:fixed descendants.
            Rendered inline, the sheet would dock to the topbar instead of the
            viewport and the scrim would only cover the header strip.
          */}
          {showNotif && createPortal(
            <div ref={panelRef}>
              <span
                className={styles.notifScrim}
                onClick={() => setShowNotif(false)}
                aria-hidden="true"
              />
              <div className={styles.notifDropdown} role="dialog" aria-label="Notifications">
                <div className={styles.notifHeader}>
                  <span>Notifications</span>
                  <span className={styles.notifHeaderRight}>
                    <span className={styles.notifCount}>{activeNotifs.length} new</span>
                    <button
                      className={styles.notifPanelClose}
                      onClick={() => setShowNotif(false)}
                      aria-label="Close notifications"
                    >
                      <X size={16} />
                    </button>
                  </span>
                </div>
                {activeNotifs.length > 0 ? (
                  <div className={styles.notifList}>
                    {activeNotifs.map(n => (
                      <div key={n.id} className={`${styles.notifItem} ${styles[`notif-${n.type}`]}`}>
                        <div className={styles.notifItemContent}>
                          <div className={styles.notifTitle}>{n.title}</div>
                          <div className={styles.notifDetail}>{n.detail}</div>
                        </div>
                        <button
                          className={styles.notifClose}
                          onClick={() => setDismissed(d => [...d, n.id])}
                          aria-label="Dismiss"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.notifEmpty}>You're all caught up!</div>
                )}
              </div>
            </div>,
            document.body
          )}
        </div>

        {/* Avatar */}
        <div
          className={`${styles.avatar} ${styles[`avatar-${currentUser.role}`]}`}
          title={`${currentUser.name} · ${currentUser.designation}`}
        >
          {currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
