import { useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  LayoutDashboard, FileText, Users, ClipboardList, LogOut, X,
  Monitor, Globe, MapPin, Building2, Focus, Smartphone, Globe2, Award
} from 'lucide-react';
import { CATEGORIES, QUARTERS } from '../data/mockData';
import SelectMenu from './SelectMenu';
import styles from './Sidebar.module.css';

const ICON_MAP = {
  Monitor, Globe, MapPin, Building2, Focus, Smartphone, Globe2, Award
};

const Sidebar = ({ navigate, currentView, viewParams, isOpen, onClose }) => {
  const { currentUser, logout, selectedQuarter, updateQuarter, getArticlesForUser } = useAppContext();
  const closeRef = useRef(null);

  // Move focus into the drawer when it opens so keyboard/screen-reader users land in it
  useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  if (!currentUser) return null;

  const assignedCategories = currentUser.role === 'admin'
    ? CATEGORIES
    : CATEGORIES.filter(c => currentUser.assignedCategories?.includes(c.id));

  const quarterArticles = getArticlesForUser();

  const pendingCountForCategory = (categoryId) => {
    if (currentUser.role !== 'editor' && currentUser.role !== 'admin') return 0;
    return quarterArticles.filter(
      a => a.category === categoryId && !Object.keys(a.ratings || {}).includes(currentUser.id)
    ).length;
  };

  return (
    <aside
      id="app-nav"
      className={`${styles.sidebar} ${isOpen ? styles.open : ''} sidebar-scroll`}
      aria-label="Main navigation"
    >
      {/* Brand */}
      <div className={styles.brandHeader}>
        <div className={styles.brandLogo}>
          <span className={styles.brandName}>Informatics</span>
          <span className={styles.brandTag}>An e-governance publication from NIC</span>
        </div>
        {/* Drawer close — only visible below the desktop breakpoint */}
        <button
          ref={closeRef}
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close navigation menu"
          data-icon-only
        >
          <X size={18} />
        </button>
      </div>

      {/* Quarter selector */}
      <div className={styles.quarterSelector}>
        <span className={styles.quarterLabel} id="quarter-label">Issue / Quarter</span>
        <SelectMenu
          id="quarter-select"
          label="Issue / Quarter"
          variant="dark"
          value={selectedQuarter}
          onChange={updateQuarter}
          options={QUARTERS.map(q => ({ value: q.id, label: q.label }))}
        />
      </div>

      {/* Main nav */}
      <nav className={styles.navSection}>
        <div className={styles.sectionLabel}>Navigation</div>

        <button
          className={`${styles.navItem} ${currentView === 'dashboard' ? styles.active : ''}`}
          onClick={() => navigate('dashboard')}
          aria-current={currentView === 'dashboard' ? 'page' : undefined}
        >
          <span className={styles.catLabelRow}>
            <LayoutDashboard size={17} /> <span className={styles.catName}>Dashboard</span>
          </span>
        </button>

        {currentUser.role === 'admin' && (
          <>
            <button
              className={`${styles.navItem} ${currentView === 'all-articles' ? styles.active : ''}`}
              onClick={() => navigate('all-articles')}
              aria-current={currentView === 'all-articles' ? 'page' : undefined}
            >
              <span className={styles.catLabelRow}>
                <FileText size={17} /> <span className={styles.catName}>All Articles</span>
              </span>
            </button>
            <button
              className={`${styles.navItem} ${currentView === 'user-management' ? styles.active : ''}`}
              onClick={() => navigate('user-management')}
              aria-current={currentView === 'user-management' ? 'page' : undefined}
            >
              <span className={styles.catLabelRow}>
                <Users size={17} /> <span className={styles.catName}>User Management</span>
              </span>
            </button>
          </>
        )}

        {currentUser.role === 'author' && (
          <button
            className={`${styles.navItem} ${currentView === 'my-articles' ? styles.active : ''}`}
            onClick={() => navigate('my-articles')}
            aria-current={currentView === 'my-articles' ? 'page' : undefined}
          >
            <span className={styles.catLabelRow}>
              <FileText size={17} /> <span className={styles.catName}>My Articles</span>
            </span>
          </button>
        )}

        {currentUser.role === 'editor' && (
          <button
            className={`${styles.navItem} ${currentView === 'pending-reviews' ? styles.active : ''}`}
            onClick={() => navigate('pending-reviews')}
            aria-current={currentView === 'pending-reviews' ? 'page' : undefined}
          >
            <span className={styles.catLabelRow}>
              <ClipboardList size={17} /> <span className={styles.catName}>Pending Reviews</span>
            </span>
          </button>
        )}
      </nav>

      {/* Categories */}
      {(currentUser.role === 'editor' || currentUser.role === 'admin') && (
        <nav className={styles.navSection} aria-label="Categories">
          <div className={styles.sectionLabel}>Categories</div>
          {assignedCategories.map(cat => {
            const IconComp = ICON_MAP[cat.icon] || LayoutDashboard;
            const isCatActive = currentView === 'category' && viewParams.categoryId === cat.id;
            const pendingCount = pendingCountForCategory(cat.id);

            return (
              <button
                key={cat.id}
                className={`${styles.navItem} ${isCatActive ? styles.active : ''}`}
                onClick={() => navigate('category', { categoryId: cat.id })}
                aria-current={isCatActive ? 'page' : undefined}
              >
                <span className={styles.catLabelRow}>
                  <IconComp size={16} />
                  <span className={styles.catName}>{cat.label}</span>
                </span>
                {pendingCount > 0 && (
                  <span className={styles.badge} aria-label={`${pendingCount} awaiting review`}>
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      <div className={styles.spacer} />

      {/* User block */}
      <div className={styles.userBlock}>
        <div className={styles.userInfoRow}>
          <div className={`${styles.avatar} ${styles[`avatar-${currentUser.role}`]}`} aria-hidden="true">
            {currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
          </div>
          <div className={styles.userText}>
            <div className={styles.userName}>{currentUser.name}</div>
            <span className={`${styles.roleBadge} ${styles[`badge-${currentUser.role}`]}`}>
              {currentUser.role}
            </span>
          </div>
          <button className={styles.logoutBtn} onClick={logout} aria-label="Sign out" data-icon-only>
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
