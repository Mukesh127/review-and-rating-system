import React from 'react';
import { useAppContext } from '../context/AppContext';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import Badge from '../components/Badge';
import { CheckCircle, ArrowRight, LayoutDashboard, Clock, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import styles from './DashboardPage.module.css';

const DashboardPage = ({ navigate }) => {
  const { currentUser, selectedQuarter, getArticlesForUser, users, language } = useAppContext();

  const articles = getArticlesForUser();
  const allEditors = users.filter(u => u.role === 'editor');

  const getGreetingDate = () => {
    return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'hi-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date());
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const roleLabel = { admin: 'Administrator', author: 'Author', editor: 'Editor' }[currentUser.role];

  // -- ADMIN HELPERS --
  const adminGetCategoryStats = (catId) => {
    const catArticles = articles.filter(a => a.category === catId);
    let totalRatings = 0;
    let sumRatings = 0;
    catArticles.forEach(a => {
      const rVals = Object.values(a.ratings || {});
      rVals.forEach(r => {
        totalRatings++;
        sumRatings += (r.relevance + r.currency + r.innovation) / 3;
      });
    });
    const assignedEdits = allEditors.filter(e => e.assignedCategories.includes(catId)).length;
    const expectedRatings = catArticles.length * assignedEdits;
    const avg = totalRatings > 0 ? (sumRatings / totalRatings).toFixed(1) : '0';
    const pct = expectedRatings > 0 ? Math.round((totalRatings / expectedRatings) * 100) : 0;
    return { totalRatings, expectedRatings, avg, pct, count: catArticles.length };
  };

  const AdminDashboard = () => {
    const totalArticles = articles.length;
    const activeEditors = allEditors.length;
    let totalExpected = 0, totalDone = 0, sumAllRatings = 0;
    articles.forEach(a => {
      const rVals = Object.values(a.ratings || {});
      const assignedEdits = allEditors.filter(e => e.assignedCategories.includes(a.category)).length;
      totalExpected += assignedEdits;
      totalDone += rVals.length;
      rVals.forEach(r => { sumAllRatings += (r.relevance + r.currency + r.innovation) / 3; });
    });
    const overallAvg = totalDone > 0 ? (sumAllRatings / totalDone).toFixed(1) : '0.0';
    const completionPct = totalExpected > 0 ? Math.round((totalDone / totalExpected) * 100) : 0;
    const pendingSlots = Math.max(0, totalExpected - totalDone);
    let topCat = null, topCatScore = -1;
    CATEGORIES.forEach(c => {
      const stats = adminGetCategoryStats(c.id);
      if (parseFloat(stats.avg) > topCatScore && stats.totalRatings > 0) {
        topCatScore = parseFloat(stats.avg);
        topCat = c;
      }
    });

    const catStats = CATEGORIES.map(c => ({ ...c, stats: adminGetCategoryStats(c.id) }))
      .filter(c => c.stats.count > 0);

    return (
      <div className={styles.dashboard}>
        {/* KPI cards */}
        <div className={styles.statsGrid6}>
          <StatCard title="Total Articles"        value={totalArticles}             icon="FileText"   colorTheme="blue"   onClick={() => navigate('all-articles')} />
          <StatCard title="Active Editors"        value={activeEditors}             icon="Users"      colorTheme="purple" onClick={() => navigate('user-management')} />
          <StatCard title="Review Completion"     value={`${completionPct}%`}       icon="CheckCircle" colorTheme="green" onClick={() => navigate('all-articles')} />
          <StatCard title="Avg Panel Score"       value={`${overallAvg}/10`}        icon="Star"       colorTheme="amber"  onClick={() => navigate('all-articles')} />
          <StatCard title="Pending Reviews"       value={pendingSlots}              icon="Clock"      colorTheme="orange" onClick={() => navigate('pending-reviews')} />
          <StatCard title="Top Rated Category"    value={topCat ? (language === 'en' ? topCat.label : topCat.labelHi) : 'N/A'} icon="TrendingUp" colorTheme="teal" onClick={topCat ? () => navigate('category', { categoryId: topCat.id }) : undefined} />
        </div>

        {/* Category progress */}
        <div className={styles.cardSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Review Progress by Category</h3>
              <p className={styles.sectionSub}>Click any category to view articles</p>
            </div>
          </div>
          <div className={styles.categoryGrid}>
            {catStats.map(cat => (
              <div
                key={cat.id}
                className={styles.catCard}
                onClick={() => navigate('category', { categoryId: cat.id })}
              >
                <div className={styles.catCardTop}>
                  <span className={styles.catCardLabel}>{language === 'en' ? cat.label : cat.labelHi}</span>
                  <Badge
                    type={cat.stats.avg >= 7 ? 'success' : cat.stats.avg >= 5 ? 'warning' : 'gray'}
                    text={`${cat.stats.avg}`}
                  />
                </div>
                <div className={styles.catCardMeta}>
                  {cat.stats.count} article{cat.stats.count !== 1 ? 's' : ''} &middot; {cat.stats.totalRatings}/{cat.stats.expectedRatings} reviews
                </div>
                <ProgressBar percentage={cat.stats.pct} />
              </div>
            ))}
          </div>
        </div>

        {/* Editor matrix */}
        <div className={styles.cardSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Editor Review Matrix</h3>
              <p className={styles.sectionSub}>Review status per article and editor</p>
            </div>
          </div>
          {/* Wide screens: the true cross-tab, editors as columns */}
          <div className={styles.tableWrapper}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Article</th>
                  {allEditors.map(e => (
                    <th key={e.id}>{e.name.split(' ')[0]} {e.name.split(' ')[1]?.[0]}.</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {articles.map(art => (
                  <tr key={art.id} onClick={() => navigate('article-detail', { articleId: art.id })} className={styles.matrixRow}>
                    <td className={styles.artTitleColumn}>
                      {art.titleEn.length > 45 ? art.titleEn.substring(0, 45) + '…' : art.titleEn}
                    </td>
                    {/*
                      The chip must live in a span, not on the <td> itself:
                      display:inline-flex on a table cell drops it out of the
                      table layout and the columns stop lining up.
                    */}
                    {allEditors.map(e => {
                      const isAssigned = e.assignedCategories.includes(art.category);
                      if (!isAssigned) return (
                        <td key={e.id} className={styles.statusCell}>
                          <span className={styles.cellEmpty}>–</span>
                        </td>
                      );
                      const rating = art.ratings?.[e.id];
                      if (!rating) return (
                        <td key={e.id} className={styles.statusCell}>
                          <span className={styles.cellPending}>
                            <span className={styles.dotAmber} />
                          </span>
                        </td>
                      );
                      const avgScore = ((rating.relevance + rating.currency + rating.innovation) / 3).toFixed(1);
                      return (
                        <td key={e.id} className={styles.statusCell} title={`R:${rating.relevance} C:${rating.currency} I:${rating.innovation}`}>
                          <span className={styles.cellDone}>
                            <CheckCircle size={11} /> {avgScore}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/*
            Narrow screens: a cross-tab cannot survive being squeezed — every
            editor column ends up off-screen behind a scroll nobody finds.
            Pivot it: one card per article, showing only the editors actually
            assigned to that article, each as a status chip.
          */}
          <div className={styles.matrixCards}>
            {articles.map(art => {
              const assigned = allEditors.filter(e => e.assignedCategories.includes(art.category));
              const doneCount = assigned.filter(e => art.ratings?.[e.id]).length;
              const pct = assigned.length ? Math.round((doneCount / assigned.length) * 100) : 0;

              return (
                <button
                  key={art.id}
                  className={styles.matrixCard}
                  onClick={() => navigate('article-detail', { articleId: art.id })}
                >
                  <span className={styles.matrixCardHead}>
                    <span className={styles.matrixCardTitle}>{art.titleEn}</span>
                    <ChevronRight size={16} className={styles.matrixCardChevron} />
                  </span>

                  {assigned.length === 0 ? (
                    <span className={styles.matrixNoEditors}>No editors assigned to this category</span>
                  ) : (
                    <>
                      <span className={styles.matrixCardMeta}>
                        <span className={styles.matrixCount}>
                          {doneCount} of {assigned.length} reviewed
                        </span>
                        <span className={styles.matrixMiniTrack}>
                          <span className={styles.matrixMiniFill} style={{ width: `${pct}%` }} />
                        </span>
                      </span>

                      <span className={styles.editorChips}>
                        {assigned.map(e => {
                          const rating = art.ratings?.[e.id];
                          const initials = e.name.split(' ').map(n => n[0]).join('').substring(0, 2);
                          const score = rating
                            ? ((rating.relevance + rating.currency + rating.innovation) / 3).toFixed(1)
                            : null;

                          return (
                            <span
                              key={e.id}
                              className={`${styles.editorChip} ${rating ? styles.chipDone : styles.chipPending}`}
                            >
                              <span className={styles.chipAvatar}>{initials}</span>
                              <span className={styles.chipName}>{e.name.split(' ')[0]}</span>
                              {rating ? (
                                <span className={styles.chipScore}>
                                  <CheckCircle size={12} /> {score}
                                </span>
                              ) : (
                                <span className={styles.chipScore}>
                                  <Clock size={12} /> Pending
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // -- AUTHOR DASHBOARD --
  const AuthorDashboard = () => {
    const myArticles = getArticlesForUser();
    let reviewedCount = 0, totalScore = 0;
    myArticles.forEach(a => {
      const keys = Object.keys(a.ratings || {});
      if (keys.length > 0) {
        reviewedCount++;
        let sum = 0;
        keys.forEach(k => { const r = a.ratings[k]; sum += (r.relevance + r.currency + r.innovation) / 3; });
        totalScore += sum / keys.length;
      }
    });
    const pendingCount = myArticles.length - reviewedCount;
    const avgScoreReceived = reviewedCount > 0 ? (totalScore / reviewedCount).toFixed(1) : '0.0';

    return (
      <div className={styles.dashboard}>
        <div className={styles.statsGrid4}>
          <StatCard title="My Articles"           value={myArticles.length} icon="FileText"   colorTheme="blue"   onClick={() => navigate('my-articles')} />
          <StatCard title="Reviewed by Panel"     value={reviewedCount}     icon="CheckCircle" colorTheme="green" onClick={() => navigate('my-articles')} />
          <StatCard title="Awaiting Review"       value={pendingCount}      icon="Clock"      colorTheme="orange" onClick={() => navigate('my-articles')} />
          <StatCard title="Avg Rating Received"   value={avgScoreReceived}  icon="Star"       colorTheme="amber"  onClick={() => navigate('my-articles')} />
        </div>

        <div className={styles.cardSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>My Articles This Quarter</h3>
              <p className={styles.sectionSub}>{selectedQuarter}</p>
            </div>
            <button className={styles.btnOutline} onClick={() => navigate('my-articles')}>
              Manage <ArrowRight size={14} />
            </button>
          </div>

          <div className={styles.articleList}>
            {myArticles.map(art => {
              const catLabel = CATEGORIES.find(c => c.id === art.category)?.label;
              const rKeys = Object.keys(art.ratings || {});
              let avgStr = null;
              if (rKeys.length > 0) {
                let sum = 0;
                rKeys.forEach(k => { const r = art.ratings[k]; sum += (r.relevance + r.currency + r.innovation) / 3; });
                avgStr = (sum / rKeys.length).toFixed(1);
              }
              return (
                <div key={art.id} className={styles.articleCard} onClick={() => navigate('article-detail', { articleId: art.id })}>
                  <div className={styles.articleCardInner}>
                    <div className={styles.articleCardLeft}>
                      <div className={styles.articleCardMeta}>
                        <Badge type="gray" text={catLabel} />
                        <span className={styles.artDate}>{art.date}</span>
                      </div>
                      <div className={styles.artTitle}>{art.titleEn}</div>
                      <div className={styles.artExcerpt}>{art.bodyEn.substring(0, 110)}…</div>
                    </div>
                    <div className={styles.articleCardRight}>
                      {avgStr ? (
                        <div className={styles.scoreChip}>
                          <span className={styles.scoreNum}>{avgStr}</span>
                          <span className={styles.scoreLabel}>avg score</span>
                        </div>
                      ) : (
                        <div className={styles.pendingChip}>Pending</div>
                      )}
                      <span className={styles.reviewsMini}>{rKeys.length} review{rKeys.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {myArticles.length === 0 && (
              <div className={styles.emptyState}>
                <p>No articles published this quarter.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // -- EDITOR DASHBOARD --
  const EditorDashboard = () => {
    const assignedArticles = getArticlesForUser();
    let reviewedCount = 0, sumMyScores = 0;
    const pendingArticles = [], recentlyReviewed = [];
    assignedArticles.forEach(a => {
      const myRating = a.ratings?.[currentUser.id];
      if (myRating) {
        reviewedCount++;
        sumMyScores += (myRating.relevance + myRating.currency + myRating.innovation) / 3;
        recentlyReviewed.push({ ...a, myScore: ((myRating.relevance + myRating.currency + myRating.innovation) / 3).toFixed(1) });
      } else {
        pendingArticles.push(a);
      }
    });
    const avgScoreGiven = reviewedCount > 0 ? (sumMyScores / reviewedCount).toFixed(1) : '0.0';
    const completionPct = assignedArticles.length > 0 ? Math.round((reviewedCount / assignedArticles.length) * 100) : 0;

    return (
      <div className={styles.dashboard}>
        <div className={styles.statsGrid4}>
          <StatCard title="Assigned Articles"  value={assignedArticles.length} icon="FileText"   colorTheme="blue"   onClick={() => navigate('pending-reviews')} />
          <StatCard title="Reviewed"           value={reviewedCount}           icon="CheckCircle" colorTheme="green" onClick={() => navigate('pending-reviews')} />
          <StatCard title="Pending Review"     value={pendingArticles.length}  icon="Clock"      colorTheme="orange" onClick={() => navigate('pending-reviews')} />
          <StatCard title="Avg Score Given"    value={avgScoreGiven}           icon="Star"       colorTheme="amber"  onClick={() => navigate('pending-reviews')} />
        </div>

        {/* Progress */}
        <div className={styles.progressSection}>
          <div className={styles.progressHeader}>
            <div>
              <div className={styles.progressLabel}>Review Progress — {selectedQuarter}</div>
              <div className={styles.progressSub}>{reviewedCount} of {assignedArticles.length} articles reviewed</div>
            </div>
            <div className={styles.progressPct}>{completionPct}%</div>
          </div>
          <div className={styles.trackLarge}>
            <div className={styles.fillLarge} style={{ width: `${completionPct}%` }} />
          </div>
          <div className={styles.progressSteps}>
            {[0, 25, 50, 75, 100].map(p => (
              <span key={p} className={`${styles.step} ${completionPct >= p ? styles.stepDone : ''}`}>{p}%</span>
            ))}
          </div>
        </div>

        <div className={styles.twoColGrid}>
          {/* Pending */}
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h3 className={styles.sectionTitle}>Pending Reviews</h3>
                <p className={styles.sectionSub}>{pendingArticles.length} awaiting your review</p>
              </div>
              {pendingArticles.length > 5 && (
                <button className={styles.btnTextLink} onClick={() => navigate('pending-reviews')}>
                  View all <ArrowRight size={13} />
                </button>
              )}
            </div>
            <div className={styles.reviewList}>
              {pendingArticles.slice(0, 5).map(art => {
                const catLabel = CATEGORIES.find(c => c.id === art.category)?.label;
                return (
                  <div key={art.id} className={styles.reviewRow} onClick={() => navigate('article-detail', { articleId: art.id })}>
                    <div className={styles.reviewDot} data-status="pending" />
                    <div className={styles.reviewContent}>
                      <div className={styles.reviewTitle}>
                        {art.titleEn.length > 42 ? art.titleEn.substring(0, 42) + '…' : art.titleEn}
                      </div>
                      <div className={styles.reviewMeta}>{catLabel}</div>
                    </div>
                    <span className={styles.reviewAction}>Review <ArrowRight size={13} /></span>
                  </div>
                );
              })}
              {pendingArticles.length === 0 && (
                <div className={styles.allCaughtUp}>
                  <CheckCircle size={28} strokeWidth={1.5} />
                  <p>All caught up!</p>
                  <span>No pending reviews for {selectedQuarter}</span>
                </div>
              )}
            </div>
          </div>

          {/* Recently reviewed */}
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h3 className={styles.sectionTitle}>Recently Reviewed</h3>
                <p className={styles.sectionSub}>{recentlyReviewed.length} completed</p>
              </div>
            </div>
            <div className={styles.reviewList}>
              {recentlyReviewed.slice(0, 5).map(art => (
                <div key={art.id} className={styles.reviewRow} onClick={() => navigate('article-detail', { articleId: art.id })}>
                  <div className={styles.reviewDot} data-status="done" />
                  <div className={styles.reviewContent}>
                    <div className={styles.reviewTitle}>
                      {art.titleEn.length > 42 ? art.titleEn.substring(0, 42) + '…' : art.titleEn}
                    </div>
                    <div className={styles.reviewMeta}>Score given: {art.myScore}/10</div>
                  </div>
                  <Badge type="info" text={art.myScore} />
                </div>
              ))}
              {recentlyReviewed.length === 0 && (
                <div className={styles.emptyState}>
                  <p>No reviews submitted yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.pageContainer}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <LayoutDashboard size={18} />
          </div>
          <div>
            <h2 className={styles.greeting}>{getGreeting()}, {currentUser.name.split(' ')[0]}</h2>
            <p className={styles.greetingSub}>
              <span className={styles.rolePill}>{roleLabel}</span>
              {currentUser.designation}
            </p>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.quarterBadge}>{selectedQuarter}</div>
          <div className={styles.dateBadge}>{getGreetingDate()}</div>
        </div>
      </div>

      {currentUser.role === 'admin'  && <AdminDashboard />}
      {currentUser.role === 'author' && <AuthorDashboard />}
      {currentUser.role === 'editor' && <EditorDashboard />}
    </div>
  );
};

export default DashboardPage;
