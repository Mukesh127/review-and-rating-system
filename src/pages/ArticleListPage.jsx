import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { Plus, Star, Filter, ChevronRight } from 'lucide-react';
import SelectMenu from '../components/SelectMenu';
import styles from './ArticleListPage.module.css';

const ArticleListPage = ({ categoryId, navigate }) => {
  const { currentUser, language, selectedQuarter, getArticlesForUser } = useAppContext();
  
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'reviewed'
  const [sort, setSort] = useState('date-desc'); // 'date-desc', 'date-asc', 'rating-desc'

  let articles = getArticlesForUser();
  if (categoryId) {
    articles = articles.filter(a => a.category === categoryId);
  }

  const categoryLabel = CATEGORIES.find(c => c.id === categoryId)?.[language === 'en' ? 'label' : 'labelHi'] || 'All Articles';

  // Apply filters
  if (filter === 'pending' && currentUser.role === 'editor') {
    articles = articles.filter(a => !a.ratings?.[currentUser.id]);
  } else if (filter === 'reviewed' && currentUser.role === 'editor') {
    articles = articles.filter(a => !!a.ratings?.[currentUser.id]);
  }

  // Apply sort
  articles.sort((a, b) => {
    if (sort === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sort === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sort === 'rating-desc') {
      const getAvg = (art) => {
        const rVals = Object.values(art.ratings || {});
        if (rVals.length === 0) return 0;
        let sum = 0;
        rVals.forEach(r => sum += (r.relevance + r.currency + r.innovation)/3);
        return sum / rVals.length;
      };
      return getAvg(b) - getAvg(a);
    }
    return 0;
  });

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>{categoryLabel}</h2>
          <p className={styles.pageSub}>{articles.length} articles &middot; {selectedQuarter}</p>
        </div>
        {(currentUser.role === 'author' || currentUser.role === 'admin') && (
          <button className={styles.addBtn} onClick={() => navigate('my-articles', { action: 'add' })}>
            <Plus size={18} /> Add Article
          </button>
        )}
      </div>

      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <Filter size={16} className={styles.filterIcon} />
          {['all', 'pending', 'reviewed'].map(f => (
            <button 
              key={f}
              className={`${styles.filterPill} ${filter === f ? styles.filterActive : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} {f === 'all' && '▾'}
            </button>
          ))}
        </div>

        <div className={styles.sortGroup}>
          <span className={styles.sortLabel} id="sort-label">Sort:</span>
          <SelectMenu
            id="sort-select"
            label="Sort articles by"
            className={styles.sortSelect}
            value={sort}
            onChange={setSort}
            options={[
              { value: 'date-desc',   label: 'Newest first' },
              { value: 'date-asc',    label: 'Oldest first' },
              { value: 'rating-desc', label: 'Highest rated' },
            ]}
          />
          <div className={styles.countTag}>{articles.length} shown</div>
        </div>
      </div>

      <ul className={styles.list}>
        {articles.map(art => {
          const myRating = art.ratings?.[currentUser.id];
          const isReviewedByMe = !!myRating;
          const isPendingForMe = currentUser.role === 'editor' && !isReviewedByMe;

          let overallAvg = 0;
          const allRats = Object.values(art.ratings || {});
          if (allRats.length > 0) {
            let sum = 0;
            allRats.forEach(r => sum += (r.relevance + r.currency + r.innovation) / 3);
            overallAvg = (sum / allRats.length).toFixed(1);
          }

          const state = isPendingForMe ? 'pending' : isReviewedByMe ? 'reviewed' : 'neutral';

          return (
            <li key={art.id}>
              <button
                className={styles.row}
                data-state={state}
                onClick={() => navigate('article-detail', { articleId: art.id })}
              >
                {/* Status carries a word, not just a colour */}
                <span className={styles.status}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  <span className={styles.statusText}>
                    {isPendingForMe ? 'Pending' : isReviewedByMe ? 'Reviewed' : 'Open'}
                  </span>
                </span>

                <span className={styles.titles}>
                  <span className={styles.titleEn}>{art.titleEn}</span>
                  <span className={styles.titleHi}>{art.titleHi}</span>
                </span>

                <span className={styles.meta}>
                  {myRating && (
                    <span className={styles.scores} title="Your scores — relevance, currency, innovation">
                      {myRating.relevance} · {myRating.currency} · {myRating.innovation}
                    </span>
                  )}
                  {allRats.length > 0 && (
                    <span className={styles.avg}>
                      <Star size={11} fill="currentColor" /> {overallAvg}
                    </span>
                  )}
                  <span className={styles.date}>{art.date}</span>
                </span>

                <span className={styles.action}>
                  {isPendingForMe ? 'Review' : isReviewedByMe ? 'Update' : 'View'}
                  <ChevronRight size={15} />
                </span>
              </button>
            </li>
          );
        })}

        {articles.length === 0 && (
          <li className={styles.emptyState}>No articles match your current filters.</li>
        )}
      </ul>

    </div>
  );
};

export default ArticleListPage;
