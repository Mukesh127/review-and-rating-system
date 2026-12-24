import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import RatingSlider from './RatingSlider';
import { Send, CheckCircle, Loader2, RotateCcw, AlertTriangle, Pencil, X } from 'lucide-react';
import styles from './RatingPanel.module.css';

const RatingPanel = ({ article, onRequestEdit }) => {
  const { currentUser, submitRating, flagForRevision, users } = useAppContext();

  const isAuthor = currentUser?.role === 'author';
  const isRevisionNeeded = article.status === 'revision_needed';

  // Rating state
  const existingRating = article.ratings?.[currentUser?.id];
  const [relevance, setRelevance]   = useState(existingRating?.relevance  || 0);
  const [currency, setCurrency]     = useState(existingRating?.currency   || 0);
  const [innovation, setInnovation] = useState(existingRating?.innovation || 0);
  const [comment, setComment]       = useState(existingRating?.comment    || '');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Inline revision-request form state
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');

  // Panel aggregate
  const rVals = Object.values(article.ratings || {});
  let avgAll = 0, avgR = 0, avgC = 0, avgI = 0;
  if (rVals.length > 0) {
    let sumR = 0, sumC = 0, sumI = 0;
    rVals.forEach(r => { sumR += r.relevance; sumC += r.currency; sumI += r.innovation; });
    avgR = sumR / rVals.length;
    avgC = sumC / rVals.length;
    avgI = sumI / rVals.length;
    avgAll = (avgR + avgC + avgI) / 3;
  }

  const allReady  = relevance > 0 && currency > 0 && innovation > 0;
  const myOverall = ((relevance + currency + innovation) / 3).toFixed(1);

  // Who requested the revision?
  const revisionReq   = article.revisionRequest;
  const editorName    = revisionReq?.editorId
    ? users?.find(u => u.id === revisionReq.editorId)?.name || 'Panel Editor'
    : 'Panel Editor';

  const handleSubmitRating = () => {
    if (!allReady) return;
    setSubmitting(true);
    setTimeout(() => {
      submitRating(article.id, { relevance, currency, innovation, comment });
      setSubmitting(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 800);
  };

  const handleSendRevision = () => {
    flagForRevision(article.id, revisionNote);
    setRevisionNote('');
    setShowRevisionForm(false);
  };

  const getScoreColorClass = (val) => {
    if (val < 1)  return styles.scoreZero;
    if (val <= 4) return styles.scoreDanger;
    if (val <= 6) return styles.scoreWarning;
    if (val <= 8) return styles.scoreSuccess;
    return styles.scoreExcellent;
  };

  return (
    <div className={styles.panelCard}>

      {/* ── Header ── */}
      <div className={styles.panelHeader}>
        <div>
          <h3 className={styles.panelTitle}>{isAuthor ? 'Panel Reviews' : 'Your Review'}</h3>
          <p className={styles.panelSubHi}>{isAuthor ? 'पैनल समीक्षा' : 'आपकी समीक्षा'}</p>
        </div>
        {!isAuthor && (
          <div className={styles.statusBadge}>
            {isRevisionNeeded ? (
              <span className={styles.badgeRevision}><RotateCcw size={13}/> Needs Revision</span>
            ) : existingRating ? (
              <span className={styles.badgeReviewed}><CheckCircle size={14}/> Reviewed</span>
            ) : (
              <span className={styles.badgePending}>○ Pending</span>
            )}
          </div>
        )}
      </div>

      {/* ── Author: revision requested banner ── */}
      {isAuthor && isRevisionNeeded && (
        <div className={styles.revisionBanner}>
          <AlertTriangle size={16} className={styles.revisionBannerIcon} />
          <div className={styles.revisionBannerText}>
            <span className={styles.revisionBannerTitle}>Revision Requested</span>
            {revisionReq?.note ? (
              <span className={styles.revisionNote}>
                <strong>{editorName}:</strong> {revisionReq.note}
              </span>
            ) : (
              <span className={styles.revisionBannerSub}>
                The panel has suggested changes. Please update your article and resubmit for re-review.
              </span>
            )}
            {revisionReq?.requestedAt && (
              <span className={styles.revisionDate}>{revisionReq.requestedAt}</span>
            )}
          </div>
          {onRequestEdit && (
            <button className={styles.revisionEditBtn} onClick={onRequestEdit}>
              <Pencil size={13} /> Edit
            </button>
          )}
        </div>
      )}

      {/* ── Editor/Admin: already-flagged notice ── */}
      {!isAuthor && isRevisionNeeded && (
        <div className={styles.revisionNoticeBanner}>
          <RotateCcw size={14} />
          <div className={styles.revisionNoticeText}>
            <span>Awaiting author revision</span>
            {revisionReq?.note && (
              <span className={styles.revisionNotePreview}>"{revisionReq.note}"</span>
            )}
          </div>
        </div>
      )}

      {/* ── Panel Average ── */}
      <div className={styles.averageSection}>
        <div className={styles.avgTopRow}>
          <span>Panel Average <span className={styles.avgCount}>({rVals.length} reviews)</span></span>
        </div>
        {rVals.length > 0 ? (
          <>
            <div className={styles.bigAvgWrapper}>
              <span className={styles.bigAvgNum}>{avgAll.toFixed(1)}</span>
              <span className={styles.bigAvgMax}>/ 10</span>
            </div>
            <div className={styles.avgBreakdown}>
              {[
                { label: 'Relevance',  val: avgR },
                { label: 'Currency',   val: avgC },
                { label: 'Innovation', val: avgI },
              ].map(({ label, val }) => (
                <div key={label} className={styles.bdItem}>
                  <span className={styles.bdLabel}>{label}</span>
                  <div className={styles.bdBar}>
                    <div className={styles.bdBarFill} style={{ width: `${(val / 10) * 100}%` }} />
                  </div>
                  <span className={styles.bdVal}>{val.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={styles.noRatings}>No ratings submitted yet</div>
        )}
      </div>

      {/* ── Editor/Admin: Request Revision (always available, not yet flagged) ── */}
      {!isAuthor && !isRevisionNeeded && (
        <div className={styles.requestRevisionBlock}>
          {!showRevisionForm ? (
            <button
              className={styles.requestRevisionBtn}
              onClick={() => setShowRevisionForm(true)}
            >
              <RotateCcw size={14} />
              Request Revision from Author
            </button>
          ) : (
            <div className={styles.revisionForm}>
              <div className={styles.revisionFormHeader}>
                <span className={styles.revisionFormTitle}>Revision Note for Author</span>
                <button
                  className={styles.revisionFormClose}
                  onClick={() => { setShowRevisionForm(false); setRevisionNote(''); }}
                >
                  <X size={14} />
                </button>
              </div>
              <textarea
                className={styles.revisionTextarea}
                rows={4}
                placeholder="Describe what the author should improve or revise…&#10;e.g. Please update the statistics in section 2 and add more context about the policy change."
                value={revisionNote}
                onChange={e => setRevisionNote(e.target.value.slice(0, 600))}
                autoFocus
              />
              <div className={styles.revisionFormFooter}>
                <span className={styles.revisionCharCount}>{revisionNote.length} / 600</span>
                <div className={styles.revisionFormActions}>
                  <button
                    className={styles.revisionCancelBtn}
                    onClick={() => { setShowRevisionForm(false); setRevisionNote(''); }}
                  >
                    Cancel
                  </button>
                  <button
                    className={styles.revisionSendBtn}
                    onClick={handleSendRevision}
                  >
                    <Send size={13} /> Send Request
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Your Ratings (editor/admin only) ── */}
      {!isAuthor && (
        <div className={styles.yourRatingsSection}>
          <div className={styles.sectionLabel}>YOUR RATINGS</div>

          <RatingSlider labelEn="Relevance"  labelHi="प्रासंगिकता" value={relevance}  onChange={setRelevance} />
          <RatingSlider labelEn="Currency"   labelHi="वर्तमानता"   value={currency}   onChange={setCurrency} />
          <RatingSlider labelEn="Innovation" labelHi="नवाचार"      value={innovation} onChange={setInnovation} />

          <div className={styles.overallRow}>
            <span className={styles.overallLabel}>Your Overall Rating</span>
            <span className={`${styles.overallVal} ${getScoreColorClass(myOverall)}`}>
              {myOverall} / 10
            </span>
          </div>

          <div className={styles.commentBlock}>
            <label className={styles.commentLabels}>
              <span className={styles.labelEn}>Comment</span>
              <span className={styles.labelHi}>/ टिप्पणी</span>
            </label>
            <textarea
              className={styles.textarea}
              rows={5}
              placeholder="Share your observations...&#10;अपने विचार लिखें..."
              value={comment}
              onChange={e => setComment(e.target.value.substring(0, 500))}
            />
            <div className={styles.charCount}>{comment.length} / 500</div>
          </div>

          <div className={styles.submitBlock}>
            <button
              className={styles.submitBtn}
              disabled={!allReady || submitting}
              onClick={handleSubmitRating}
            >
              {submitting
                ? <Loader2 size={18} className="spin" />
                : <><Send size={18} /><span>Submit Review / समीक्षा जमा करें</span></>}
            </button>
            {!allReady && (
              <div className={styles.disableHint}>Please rate all three dimensions to submit.</div>
            )}
          </div>

          <div className={`${styles.successBanner} ${showSuccess ? styles.showBanner : ''}`}>
            <CheckCircle size={18} />
            <span>Review submitted successfully! / समीक्षा सफलतापूर्वक जमा की गई!</span>
          </div>
        </div>
      )}

      {/* ── Panel Comments thread (admin + author view) ── */}
      {rVals.length > 0 && (currentUser?.role === 'admin' || currentUser?.role === 'author') && (
        <div className={styles.commentsThread}>
          <div className={styles.threadHeader}>
            <hr className={styles.threadHr} />
            <span className={styles.threadTitle}>Panel Comments</span>
            <hr className={styles.threadHr} />
          </div>
          <div className={styles.commentList}>
            {Object.keys(article.ratings).map((userId, idx) => {
              const r = article.ratings[userId];
              if (!r.comment) return null;
              const reviewer = users?.find(u => u.id === userId);
              const initials = reviewer?.name
                ? reviewer.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                : 'P1';
              return (
                <div key={userId} className={styles.commentItem}>
                  {idx > 0 && <hr className={styles.commentHr} />}
                  <div className={styles.commentRow}>
                    <div className={styles.commentAvatar}>{initials}</div>
                    <div className={styles.commentBody}>
                      <div className={styles.commentMeta}>
                        <span className={styles.commentAuthor}>{reviewer?.name || 'Panel Member'}</span>
                        <span className={styles.commentDate}>{r.submittedAt}</span>
                      </div>
                      <div className={styles.commentText}>"{r.comment}"</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default RatingPanel;
