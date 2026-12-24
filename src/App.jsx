import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Routes, Route, Navigate, Outlet,
  useNavigate, useLocation, useParams, useSearchParams,
} from 'react-router-dom';
import { useAppContext } from './context/AppContext';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ArticleListPage from './pages/ArticleListPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import AllArticlesPage from './pages/AllArticlesPage';
import PendingReviewsPage from './pages/PendingReviewsPage';
import MyArticlesPage from './pages/MyArticlesPage';
import UserManagementPage from './pages/UserManagementPage';

// Components
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Notification from './components/Notification';

import { pathFor, viewFromPath, canAccess } from './routes';
import styles from './App.module.css';

/**
 * Bridges the old `navigate(view, params)` call signature onto the router, so
 * no page component had to change. The selected quarter rides along as a
 * query param, which is what makes a shared link open the right issue.
 */
const useViewNavigate = () => {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();

  return useCallback((view, params = {}) => {
    const quarter = searchParams.get('quarter');
    const search = quarter ? `?quarter=${encodeURIComponent(quarter)}` : '';
    nav(`${pathFor(view, params)}${search}`);
  }, [nav, searchParams]);
};

/* ------------------------------------------------------------------ */
/*  Route wrappers — supply the `navigate` prop and any URL params     */
/* ------------------------------------------------------------------ */

const Dashboard = () => <DashboardPage navigate={useViewNavigate()} />;
const AllArticles = () => <AllArticlesPage navigate={useViewNavigate()} />;
const Users = () => <UserManagementPage navigate={useViewNavigate()} />;
const PendingReviews = () => <PendingReviewsPage navigate={useViewNavigate()} />;
const MyArticles = () => <MyArticlesPage navigate={useViewNavigate()} />;

const CategoryList = () => {
  const { categoryId } = useParams();
  return <ArticleListPage categoryId={categoryId} navigate={useViewNavigate()} />;
};

const ArticleDetail = () => {
  const { articleId } = useParams();
  return <ArticleDetailPage articleId={articleId} navigate={useViewNavigate()} />;
};

/* ------------------------------------------------------------------ */
/*  Auth gate                                                          */
/* ------------------------------------------------------------------ */

/*
  Both gates live here, above Shell, on purpose. When the role check sat
  inside Shell, Shell still mounted and ran its effects — the quarter sync
  called setSearchParams on the disallowed URL and overwrote the redirect,
  leaving a blank screen. Guarding before mount means those effects never run.
*/
const RequireAuth = ({ children }) => {
  const { currentUser } = useAppContext();
  const location = useLocation();

  if (!currentUser) {
    // Remember where they were headed so login can return them there
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // A deep link to a screen this role cannot open falls back to the dashboard
  const { currentView } = viewFromPath(location.pathname);
  if (!canAccess(currentView, currentUser.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const LoginRoute = () => {
  const { currentUser } = useAppContext();
  const location = useLocation();

  if (currentUser) {
    const dest = location.state?.from?.pathname;
    const search = location.state?.from?.search || '';
    return <Navigate to={dest ? `${dest}${search}` : '/'} replace />;
  }

  return (
    <div className={styles.authShell}>
      <LoginPage />
      <Notification />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Shell — sidebar, topbar, drawer state                              */
/* ------------------------------------------------------------------ */

const Shell = () => {
  const { selectedQuarter, updateQuarter } = useAppContext();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { currentView, viewParams } = viewFromPath(location.pathname);

  // Off-canvas nav drawer — only a drawer below 1024px
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const navigate = useViewNavigate();
  const routerNavigate = useNavigate();

  /*
    Back affordance for narrow screens. Below 640px the breadcrumb is hidden,
    so on a screen like All Articles the only way back to the dashboard was to
    know the hamburger existed — no visible control at all.

    react-router stamps the first history entry with key 'default'. If that is
    where we are, there is nothing to pop (opened via a deep link or a fresh
    tab), so send the user to the dashboard instead of out of the app.
  */
  const goBack = useCallback(() => {
    if (location.key === 'default') navigate('dashboard');
    else routerNavigate(-1);
  }, [location.key, navigate, routerNavigate]);

  /* --- quarter <-> ?quarter= ---------------------------------------
     Two-way sync, so whichever side the user actually changed wins:
       - URL changed (opened a shared link, pressed Back) -> adopt it
       - state changed (picked a quarter in the sidebar)  -> mirror to URL
     Tracking the previous value of each side is what distinguishes them.
     Without it both effects fire together on mount and the state->URL
     direction overwrites the quarter a shared link was carrying. */

  const prevUrlQuarter = useRef(null);
  const prevStateQuarter = useRef(null);

  useEffect(() => {
    const urlQuarter = searchParams.get('quarter');
    const urlChanged = urlQuarter !== prevUrlQuarter.current;
    const stateChanged = selectedQuarter !== prevStateQuarter.current;

    if (urlChanged && urlQuarter && urlQuarter !== selectedQuarter) {
      updateQuarter(urlQuarter);
    } else if ((stateChanged || !urlQuarter) && selectedQuarter && urlQuarter !== selectedQuarter) {
      const next = new URLSearchParams(searchParams);
      next.set('quarter', selectedQuarter);
      // replace: quarter changes shouldn't pile up history entries
      setSearchParams(next, { replace: true });
    }

    prevUrlQuarter.current = urlQuarter;
    prevStateQuarter.current = selectedQuarter;
  }, [searchParams, selectedQuarter, setSearchParams, updateQuarter]);

  /* --- drawer behaviour -------------------------------------------- */

  // Any route change dismisses the drawer — including Back/Forward, not just
  // taps on a nav item. Adjusted during render rather than in an effect (the
  // pattern React documents for "reset state when a prop changes"): it avoids
  // painting one frame with the drawer still open over the new page.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    if (navOpen) setNavOpen(false);
  }

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setNavOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navOpen]);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', navOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [navOpen]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => e.matches && setNavOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Land at the top of each new screen
  useEffect(() => {
    document.querySelector(`.${styles.content}`)?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <Sidebar
        navigate={navigate}
        currentView={currentView}
        viewParams={viewParams}
        isOpen={navOpen}
        onClose={closeNav}
      />

      {navOpen && (
        <button
          type="button"
          className="scrim"
          onClick={closeNav}
          aria-label="Close navigation menu"
        />
      )}

      <div className={styles.main}>
        <TopBar
          navigate={navigate}
          currentView={currentView}
          viewParams={viewParams}
          onOpenNav={() => setNavOpen(true)}
          onBack={goBack}
          showBack={currentView !== 'dashboard'}
        />
        <main id="main-content" className={`${styles.content} fade-in`} tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <Notification />
    </div>
  );
};

/* ------------------------------------------------------------------ */

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route element={<RequireAuth><Shell /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="articles" element={<AllArticles />} />
        <Route path="articles/:articleId" element={<ArticleDetail />} />
        <Route path="category/:categoryId" element={<CategoryList />} />
        <Route path="users" element={<Users />} />
        <Route path="reviews" element={<PendingReviews />} />
        <Route path="my-articles" element={<MyArticles />} />
      </Route>

      {/* Unknown URL: send them somewhere real rather than a blank screen */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
