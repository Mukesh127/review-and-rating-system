import { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES, QUARTERS } from '../data/mockData';
import Badge from '../components/Badge';
import ArticleModal from '../components/ArticleModal';
import ConfirmModal from '../components/ConfirmModal';
import SelectMenu from '../components/SelectMenu';
import { Pencil, Trash2, RotateCcw, ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react';
import styles from './TablePages.module.css';

/** status value -> badge appearance. The seed data is all `published`, but the
 *  editor creates `draft` / `pending` and editors flag `revision_needed`. */
const STATUS = {
  published:       { type: 'success', text: 'Published' },
  pending:         { type: 'warning', text: 'Pending' },
  revision_needed: { type: 'danger',  text: 'Revision' },
  draft:           { type: 'gray',    text: 'Draft' },
};

const avgOf = (article) => {
  const vals = Object.values(article.ratings || {});
  if (!vals.length) return 0;
  return vals.reduce((s, r) => s + (r.relevance + r.currency + r.innovation) / 3, 0) / vals.length;
};

const AllArticlesPage = ({ navigate }) => {
  /*
    The quarter comes from the app-wide selection, not a filter of its own.
    It previously kept a private `filterQuarter` that never synced: opening
    /articles?quarter=Q1-2025 showed "Q1 2025" in the sidebar while the table
    listed Q4, and changing the sidebar left this page unchanged.
  */
  const { language, articles, deleteArticle, users, selectedQuarter, updateQuarter } = useAppContext();

  const [filterCat, setFilterCat] = useState('all');
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleToDelete, setArticleToDelete] = useState(null);

  const authorName = (id) => users.find(u => u.id === id)?.name || 'Unknown';
  const catLabel = (id) => CATEGORIES.find(c => c.id === id)?.[language === 'en' ? 'label' : 'labelHi'] || '';

  const rows = useMemo(() => {
    let list = articles.filter(a => a.quarter === selectedQuarter);
    if (filterCat !== 'all') list = list.filter(a => a.category === filterCat);

    const get = {
      title:  a => a.titleEn.toLowerCase(),
      category: a => catLabel(a.category).toLowerCase(),
      author: a => authorName(a.authorId).toLowerCase(),
      rating: a => avgOf(a),
      status: a => (STATUS[a.status]?.text || '').toLowerCase(),
      date:   a => new Date(a.date).getTime() || 0,
    }[sort.key];

    return [...list].sort((a, b) => {
      const av = get(a), bv = get(b);
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articles, selectedQuarter, filterCat, sort, language, users]);

  const toggleSort = (key) =>
    setSort(s => s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' });

  /** Sortable header cell — carries aria-sort so screen readers announce state */
  const Th = ({ label, sortKey, className = '' }) => {
    const active = sort.key === sortKey;
    const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th
        className={className}
        aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
        scope="col"
      >
        <button
          className={`${styles.sortHeader} ${active ? styles.sortActive : ''}`}
          onClick={() => toggleSort(sortKey)}
        >
          {label}
          <Icon size={13} className={styles.sortIcon} />
        </button>
      </th>
    );
  };

  const handleEdit = (article, e) => {
    e.stopPropagation();
    setEditingArticle(article);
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
        <div>
          <h2 className={styles.pageTitle}>All Articles</h2>
          <p className={styles.pageSub}>
            {rows.length} {rows.length === 1 ? 'article' : 'articles'} &middot; {selectedQuarter}
          </p>
        </div>
      </div>

      <div className={styles.filtersRow}>
        <div className={styles.selectGroup}>
          <label htmlFor="filter-quarter">Quarter</label>
          <SelectMenu
            id="filter-quarter"
            label="Quarter"
            value={selectedQuarter}
            onChange={updateQuarter}
            options={QUARTERS.map(q => ({ value: q.id, label: q.label }))}
          />
        </div>
        <div className={styles.selectGroup}>
          <label htmlFor="filter-category">Category</label>
          <SelectMenu
            id="filter-category"
            label="Category"
            value={filterCat}
            onChange={setFilterCat}
            options={[
              { value: 'all', label: 'All Categories' },
              ...CATEGORIES.map(c => ({ value: c.id, label: language === 'en' ? c.label : c.labelHi })),
            ]}
          />
        </div>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.fullTable}>
          <thead>
            <tr>
              <Th label="Title" sortKey="title" />
              <Th label="Category" sortKey="category" />
              <Th label="Author" sortKey="author" />
              <Th label="Status" sortKey="status" />
              <Th label="Panel Rating" sortKey="rating" />
              <th className={styles.actionHeader} scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(art => {
              const rKeys = Object.keys(art.ratings || {});
              const avgNum = avgOf(art);
              const badgeType = !rKeys.length ? 'gray' : avgNum >= 7 ? 'success' : avgNum >= 5 ? 'warning' : 'danger';
              const status = STATUS[art.status] || STATUS.draft;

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
                  <td data-label="Category"><Badge type="gray" text={catLabel(art.category)} /></td>
                  <td data-label="Author" className={styles.dateCell}>{authorName(art.authorId)}</td>
                  <td data-label="Status"><Badge type={status.type} text={status.text} /></td>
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
                    <button
                      className={styles.iconActionBtn}
                      onClick={(e) => handleEdit(art, e)}
                      aria-label={`Edit “${art.titleEn}”`}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    {/* Destructive action sits apart from edit so it is not mis-tapped */}
                    <span className={styles.actionDivider} aria-hidden="true" />
                    <button
                      className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                      onClick={(e) => handleDeleteClick(art.id, e)}
                      aria-label={`Delete “${art.titleEn}”`}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className={styles.emptyTable}>
                  No articles in {selectedQuarter}
                  {filterCat !== 'all' ? ` for ${catLabel(filterCat)}` : ''}.
                </td>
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

export default AllArticlesPage;
