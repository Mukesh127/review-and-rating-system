import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES, QUARTERS } from '../data/mockData';
import Badge from '../components/Badge';
import ArticleModal from '../components/ArticleModal';
import ConfirmModal from '../components/ConfirmModal';
import { Plus, Pencil, Trash2, RotateCcw } from 'lucide-react';
import styles from './TablePages.module.css';

const MyArticlesPage = ({ navigate }) => {
  const { currentUser, language, articles, deleteArticle } = useAppContext();
  const [filterQuarter, setFilterQuarter] = useState(QUARTERS[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleToDelete, setArticleToDelete] = useState(null);

  const myArticles = articles.filter(a => a.authorId === currentUser.id && a.quarter === filterQuarter);

  const handleEdit = (article, e) => {
    e.stopPropagation();
    setEditingArticle(article);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingArticle(null);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id, e) => {
    e.stopPropagation();
    setArticleToDelete(id);
  };

  const handleConfirmDelete = () => {
    if (articleToDelete) {
      deleteArticle(articleToDelete);
      setArticleToDelete(null);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>My Articles</h2>
        <button className={styles.addBtn} onClick={handleAddNew}>
          <Plus size={18} /> Add Article
        </button>
      </div>

      <div className={styles.tabBar}>
        {QUARTERS.map(q => (
          <button 
            key={q.id}
            className={`${styles.tabBtn} ${filterQuarter === q.id ? styles.tabActive : ''}`}
            onClick={() => setFilterQuarter(q.id)}
          >
            {q.id.replace('-', ' ')}
          </button>
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.fullTable}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Panel Rating</th>
              <th className={styles.actionHeader}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {myArticles.map(art => {
              const catLabel = CATEGORIES.find(c => c.id === art.category)?.[language === 'en' ? 'label' : 'labelHi'];
              const rKeys = Object.keys(art.ratings || {});
              let avgNum = 0;
              let badgeType = 'gray';

              if (rKeys.length > 0) {
                let sum = 0;
                rKeys.forEach(k => {
                  const r = art.ratings[k];
                  sum += (r.relevance + r.currency + r.innovation) / 3;
                });
                avgNum = sum / rKeys.length;
                if (avgNum >= 7) badgeType = 'success';
                else if (avgNum >= 5) badgeType = 'warning';
                else badgeType = 'danger';
              }

              return (
                <tr key={art.id} onClick={() => navigate('article-detail', { articleId: art.id })}>
                  <td className={styles.titleCell}>
                    <div className={styles.mainTitle}>{art.titleEn}</div>
                    <div className={styles.subTitle}>{art.titleHi}</div>
                    {art.status === 'revision_needed' && (
                      <div className={styles.revisionBadgeRow}>
                        <RotateCcw size={11} /> Revision Requested
                      </div>
                    )}
                  </td>
                  <td data-label="Category"><Badge type="gray" text={catLabel} /></td>
                  <td data-label="Date" className={styles.dateCell}>{art.date}</td>
                  <td data-label="Panel Rating">
                    {rKeys.length > 0 ? (
                      <span className={`${styles.ratingValue} ${styles['text-' + badgeType]}`}>
                        ★ {avgNum.toFixed(1)} <span className={styles.ratingCount}>({rKeys.length})</span>
                      </span>
                    ) : (
                      <span className={styles.unratedDash}>—</span>
                    )}
                  </td>
                  <td data-label="Actions" className={styles.actionCell}>
                    <button className={styles.iconActionBtn} onClick={(e) => handleEdit(art, e)} title="Edit"><Pencil size={16}/></button>
                    <button className={`${styles.iconActionBtn} ${styles.dangerBtn}`} onClick={(e) => handleDeleteClick(art.id, e)} title="Delete"><Trash2 size={16}/></button>
                  </td>
                </tr>
              );
            })}
            {myArticles.length === 0 && (
              <tr>
                <td colSpan={5} className={styles.emptyTable}>No articles found for selected quarter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ArticleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialData={editingArticle} />

      <ConfirmModal 
        isOpen={!!articleToDelete} 
        onClose={() => setArticleToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Article"
        message="Are you sure you want to permanently delete this article? This action cannot be undone."
      />
    </div>
  );
};

export default MyArticlesPage;
