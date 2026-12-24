import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { ArrowLeft, Calendar, User, Tag } from 'lucide-react';
import LanguageToggle from '../components/LanguageToggle';
import RatingPanel from '../components/RatingPanel';
import ArticleModal from '../components/ArticleModal';
import styles from './ArticleDetailPage.module.css';

const ArticleDetailPage = ({ articleId, navigate }) => {
  const { articles, users, language: globalLanguage } = useAppContext();
  
  // Local state for article language viewing
  const [localLang, setLocalLang] = useState(globalLanguage);
  const [fading, setFading] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Sync initial
  useEffect(() => {
    setLocalLang(globalLanguage);
  }, [globalLanguage]);

  const handleLanguageChange = (newLang) => {
    if (newLang === localLang) return;
    setFading(true);
    setTimeout(() => {
      setLocalLang(newLang);
      setFading(false);
    }, 150);
  };

  const article = articles.find(a => a.id === articleId);
  if (!article) return <div className={styles.notFound}>Article not found</div>;

  const categoryLabel = CATEGORIES.find(c => c.id === article.category)?.[localLang === 'en' ? 'label' : 'labelHi'];
  const authorName = users.find(u => u.id === article.authorId)?.[localLang === 'en' ? 'name' : 'nameHi'];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.gridSplit}>
        
        {/* LEFT COLUMN: READER */}
        <div className={styles.readerColumn}>
          <button className={styles.backBtn} onClick={() => navigate('category', { categoryId: article.category })}>
            <ArrowLeft size={16} /> Back to {CATEGORIES.find(c => c.id === article.category)?.label}
          </button>

          <div className={styles.metaRow}>
            <div className={styles.metaBadge}><Tag size={12}/> {categoryLabel}</div>
            <div className={styles.metaBadge}><Calendar size={12}/> {article.date}</div>
            <div className={styles.metaBadge}><User size={12}/> {authorName}</div>
          </div>

          <div className={styles.langToggleWrapper}>
            <LanguageToggle language={localLang} setLanguage={handleLanguageChange} />
          </div>

          <div className={`${styles.articleContent} ${fading ? styles.faded : ''}`}>
            {localLang === 'en' ? (
              <>
                <h1 className={styles.titleEn}>{article.titleEn}</h1>
                <div className={styles.bodyEn}>
                  {article.bodyEn.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h1 className={styles.titleHi}>{article.titleHi}</h1>
                <div className={styles.bodyHi}>
                  {article.bodyHi.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REVIEW PANEL */}
        <div className={styles.panelColumn}>
          <div className={styles.stickyWrapper}>
            <RatingPanel article={article} onRequestEdit={() => setIsEditOpen(true)} />
          </div>
        </div>

      </div>

      <ArticleModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        initialData={article}
      />
    </div>
  );
};

export default ArticleDetailPage;
