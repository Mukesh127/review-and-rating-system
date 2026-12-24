import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_USERS, INITIAL_ARTICLES } from '../data/mockData';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // Initialize state from localStorage or fallback to defaults
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('informatics_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('informatics_language') || 'en';
  });

  const [selectedQuarter, setSelectedQuarter] = useState(() => {
    return localStorage.getItem('informatics_quarter') || 'Q4-2025';
  });

  const [articles, setArticles] = useState(() => {
    const saved = localStorage.getItem('informatics_articles');
    return saved ? JSON.parse(saved) : INITIAL_ARTICLES;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('informatics_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [notification, setNotification] = useState(null);

  /*
    Theme. Stored value is 'light' | 'dark' | null, where null means "follow
    the system". Once the user picks explicitly we stop following the OS.
    The resolved value is written to <html data-theme>, which is the single
    hook every token in index.css keys off.
  */
  const [theme, setTheme] = useState(() => localStorage.getItem('informatics_theme'));

  // The OS preference is its own state rather than being read on demand.
  // Re-reading it inside a listener that does setTheme(null) would be a no-op
  // when the value is already null, so the change would never re-render.
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  );

  const resolvedTheme = theme ?? (systemDark ? 'dark' : 'light');

  // Persist state changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('informatics_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('informatics_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('informatics_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('informatics_quarter', selectedQuarter);
  }, [selectedQuarter]);

  useEffect(() => {
    localStorage.setItem('informatics_articles', JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    localStorage.setItem('informatics_users', JSON.stringify(users));
  }, [users]);

  // Apply the resolved theme to <html> and keep the browser chrome in step
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', resolvedTheme === 'dark' ? '#0c1425' : '#f6f8fc');

    if (theme) localStorage.setItem('informatics_theme', theme);
    else localStorage.removeItem('informatics_theme');
  }, [resolvedTheme, theme]);

  // Track the OS preference live, so "follow system" reacts without a reload
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Auth actions
  const login = (username, password) => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return { success: true, user };
    }
    return { success: false };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Theme actions
  const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  /** Hand control back to the OS setting. */
  const useSystemTheme = () => setTheme(null);

  // Language & Quarter actions
  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'hi' : 'en'));
  };

  const updateQuarter = (quarterId) => {
    setSelectedQuarter(quarterId);
  };

  // Article actions
  const getArticlesForUser = () => {
    if (!currentUser) return [];
    
    // Filter by selected quarter first
    const quarterArticles = articles.filter(a => a.quarter === selectedQuarter);

    if (currentUser.role === 'admin') {
      return quarterArticles;
    } else if (currentUser.role === 'author') {
      return quarterArticles.filter(a => a.authorId === currentUser.id);
    } else if (currentUser.role === 'editor') {
      return quarterArticles.filter(a => currentUser.assignedCategories.includes(a.category));
    }
    return [];
  };

  const submitRating = (articleId, { relevance, currency, innovation, comment }) => {
    if (!currentUser || currentUser.role === 'author') return;
    
    setArticles(prev => prev.map(article => {
      if (article.id === articleId) {
        return {
          ...article,
          ratings: {
            ...article.ratings,
            [currentUser.id]: {
              relevance,
              currency,
              innovation,
              comment,
              submittedAt: new Date().toISOString().split('T')[0]
            }
          }
        };
      }
      return article;
    }));
    
    showNotification(
      language === 'en' ? 'Review submitted successfully!' : 'समीक्षा सफलतापूर्वक जमा की गई!', 
      'success'
    );
  };

  const addArticle = (articleData, silent = false) => {
    const newArticle = {
      ...articleData,
      id: articleData.id || `art-${Date.now()}`,
      authorId: currentUser.id,
      date: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date()),
      status: articleData.status || 'pending',
      ratings: {}
    };
    setArticles(prev => [newArticle, ...prev]);
    if (!silent) showNotification('Article uploaded successfully!', 'success');
    return newArticle.id;
  };

  const updateArticle = (articleId, updates, silent = false) => {
    setArticles(prev => prev.map(a => {
      if (a.id !== articleId) return a;
      // If article was flagged for revision, reset to pending and clear old ratings + revision note
      if (a.status === 'revision_needed') {
        return { ...a, ...updates, status: 'pending', ratings: {}, revisionRequest: null };
      }
      return { ...a, ...updates };
    }));
    if (!silent) showNotification('Article updated and resubmitted for review.', 'success');
  };

  const flagForRevision = (articleId, note = '') => {
    setArticles(prev => prev.map(a =>
      a.id === articleId
        ? {
            ...a,
            status: 'revision_needed',
            ratings: {},
            revisionRequest: {
              note: note.trim(),
              requestedAt: new Date().toISOString().split('T')[0],
              editorId: currentUser?.id,
            },
          }
        : a
    ));
    showNotification('Revision request sent to the author.', 'info');
  };

  const deleteArticle = (articleId) => {
    setArticles(prev => prev.filter(a => a.id !== articleId));
    showNotification('Article deleted successfully.', 'info');
  };

  const getUserRatingForArticle = (articleId, userId = currentUser?.id) => {
    const article = articles.find(a => a.id === articleId);
    if (!article || !article.ratings) return null;
    return article.ratings[userId] || null;
  };

  // User actions
  const addUser = (userData) => {
    const newUser = {
      ...userData,
      id: `user-${Date.now()}`
    };
    setUsers(prev => [...prev, newUser]);
    showNotification('User created successfully!', 'success');
  };

  const updateUser = (userId, updates) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    showNotification('User updated successfully.', 'success');
  };

  const deleteUser = (userId) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    showNotification('User removed successfully.', 'info');
  };

  /*
    Notification action.

    Auto-dismiss lives in the Notification component, not here. The previous
    version tried to time it out from this side with

        setTimeout(() => setNotification(p => p?.id === Date.now() ? null : p), 3500)

    but Date.now() is evaluated again when the callback runs 3.5s later, so it
    never equalled the id captured at creation — the guard was always false and
    the toast stayed on screen forever.
  */
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
  };

  /*
    Stable identity matters here: the Notification component keys its
    auto-dismiss timers off this function. If it were re-created on every
    provider render, any unrelated state change (the article editor's
    autosave, for instance) would restart the countdown and the toast would
    linger — the same symptom by a different route.
  */
  const clearNotification = useCallback(() => setNotification(null), []);

  const value = {
    currentUser,
    language,
    theme,                 // 'light' | 'dark' | null (null = following system)
    resolvedTheme,         // 'light' | 'dark' — what is actually applied
    toggleTheme,
    useSystemTheme,
    selectedQuarter,
    articles,
    users,
    notification,
    login,
    logout,
    toggleLanguage,
    updateQuarter,
    submitRating,
    addArticle,
    updateArticle,
    deleteArticle,
    addUser,
    updateUser,
    deleteUser,
    flagForRevision,
    showNotification,
    clearNotification,
    getArticlesForUser,
    getUserRatingForArticle
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
