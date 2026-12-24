import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import Badge from '../components/Badge';
import { Clock, CheckCircle } from 'lucide-react';
import styles from './PendingReviewsPage.module.css';

const PendingReviewsPage = ({ navigate }) => {
  const { currentUser, language, getArticlesForUser, selectedQuarter } = useAppContext();
  const [filterCat, setFilterCat] = useState('all');

  const assignedArticles = getArticlesForUser();
  let pendingArticles = assignedArticles.filter(a => !a.ratings?.[currentUser.id]);

  if (filterCat !== 'all') {
    pendingArticles = pendingArticles.filter(a => a.category === filterCat);
  }

  const editorCategories = CATEGORIES.filter(c => currentUser.assignedCategories.includes(c.id));

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Pending Reviews</h2>
          <p className={styles.pageSub}>{pendingArticles.length} articles waiting for your review</p>
        </div>
      </div>

      <div className={styles.filterBar}>
        <button 
          className={`${styles.filterPill} ${filterCat === 'all' ? styles.filterActive : ''}`}
          onClick={() => setFilterCat('all')}
        >
          All
        </button>
        {editorCategories.map(cat => (
          <button 
            key={cat.id}
            className={`${styles.filterPill} ${filterCat === cat.id ? styles.filterActive : ''}`}
            onClick={() => setFilterCat(cat.id)}
          >
            {language === 'en' ? cat.label : cat.labelHi}
          </button>
        ))}
      </div>

      <div className={styles.listContainer}>
        {pendingArticles.map(art => {
          const catLabel = CATEGORIES.find(c => c.id === art.category)?.[language === 'en' ? 'label' : 'labelHi'];

          return (
            <div key={art.id} className={styles.rowItem} onClick={() => navigate('article-detail', { articleId: art.id })}>
              <div className={styles.iconCol}>
                <Clock size={20} className={styles.orangeIcon} />
              </div>
              <div className={styles.textCol}>
                <div className={styles.titleEn}>{art.titleEn}</div>
                <div className={styles.titleHi}>{art.titleHi}</div>
                <div className={styles.metaRow}>
                  {art.date} &middot; {selectedQuarter}
                </div>
              </div>
              <div className={styles.badgesCol}>
                <Badge type="gray" text={catLabel} />
                <Badge type="warning" text="Pending" icon="clock" />
              </div>
              <div className={styles.actionCol}>
                <span className={styles.actionLink}>Review &rarr;</span>
              </div>
            </div>
          );
        })}

        {pendingArticles.length === 0 && (
          <div className={styles.emptyCard}>
            <CheckCircle size={48} color="var(--success-mid)" />
            <p className={styles.emptyText}>All caught up! You've reviewed all assigned articles for {selectedQuarter}.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PendingReviewsPage;
