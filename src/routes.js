/**
 * Single source of truth for the view-name <-> URL mapping.
 *
 * The app was originally routed by a `currentView` string held in React
 * state. Every page still calls `navigate('article-detail', { articleId })`,
 * so rather than rewrite every call site we translate that vocabulary to real
 * URLs here, in one place.
 */

/** view name + params -> pathname */
export const pathFor = (view, params = {}) => {
  switch (view) {
    case 'dashboard':       return '/';
    case 'all-articles':    return '/articles';
    case 'user-management': return '/users';
    case 'pending-reviews': return '/reviews';
    case 'my-articles':     return '/my-articles';
    case 'category':        return `/category/${params.categoryId}`;
    case 'article-detail':  return `/articles/${params.articleId}`;
    default:                return '/';
  }
};

/**
 * pathname -> { currentView, viewParams }
 * Lets Sidebar and TopBar keep their existing props (active state,
 * breadcrumbs) without knowing that routing changed underneath them.
 */
export const viewFromPath = (pathname) => {
  const exact = {
    '/':            'dashboard',
    '/articles':    'all-articles',
    '/users':       'user-management',
    '/reviews':     'pending-reviews',
    '/my-articles': 'my-articles',
  }[pathname];

  if (exact) return { currentView: exact, viewParams: {} };

  const category = pathname.match(/^\/category\/([^/]+)\/?$/);
  if (category) return { currentView: 'category', viewParams: { categoryId: category[1] } };

  const article = pathname.match(/^\/articles\/([^/]+)\/?$/);
  if (article) return { currentView: 'article-detail', viewParams: { articleId: article[1] } };

  return { currentView: 'dashboard', viewParams: {} };
};

/** Which roles may open which view. Mirrors the sidebar's own gating. */
export const ROLE_ACCESS = {
  'all-articles':    ['admin'],
  'user-management': ['admin'],
  'pending-reviews': ['editor'],
  'my-articles':     ['author'],
};

export const canAccess = (view, role) => {
  const allowed = ROLE_ACCESS[view];
  return !allowed || allowed.includes(role);
};
