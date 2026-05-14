import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiEdit3,
  FiLock,
  FiLogOut,
  FiMessageSquare,
  FiPaperclip,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiStar,
  FiThumbsUp,
  FiTrash2,
} from 'react-icons/fi';
import AdminFeedbackEditorModal from '../components/admin/AdminFeedbackEditorModal';
import { useAdminDeleteFeedback, useAdminFeedbacks, useAdminSession } from '../hooks/useApi';
import { getSentimentInfo, timeAgo, truncateText } from '../../../../frontend/src/lib/utils';
import { useAppStore } from '../store/useAppStore';

function StatCard({ label, value, icon: Icon, isDarkMode }) {
  return (
    <div
      className="admin-stat-card"
      style={{
        backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
        borderColor: isDarkMode ? '#34373c' : '#dde3ea',
        boxShadow: isDarkMode ? 'none' : '0 6px 18px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368', fontSize: 12, lineHeight: 1.5 }}>{label}</div>
          <div style={{ color: isDarkMode ? '#e8eaed' : '#202124', fontSize: 26, fontWeight: 700, marginTop: 6 }}>
            {value}
          </div>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: isDarkMode ? 'rgba(66, 133, 244, 0.16)' : 'rgba(66, 133, 244, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1a73e8',
          }}
        >
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { isDarkMode, adminAccessKey, setAdminAccessKey, clearAdminAccessKey } = useAppStore();
  const [draftKey, setDraftKey] = useState(adminAccessKey);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sort, setSort] = useState('latest');
  const [editingFeedback, setEditingFeedback] = useState(null);

  const queryParams = useMemo(
    () => ({
      page: 1,
      limit: 50,
      sort,
      search: search.trim() || undefined,
      rating: ratingFilter === 'all' ? undefined : Number(ratingFilter),
    }),
    [ratingFilter, search, sort],
  );

  const sessionQuery = useAdminSession(adminAccessKey);
  const feedbacksQuery = useAdminFeedbacks(adminAccessKey, queryParams);
  const deleteFeedback = useAdminDeleteFeedback(adminAccessKey);

  const unauthorized =
    sessionQuery.error?.status === 401 ||
    sessionQuery.error?.status === 403 ||
    feedbacksQuery.error?.status === 401 ||
    feedbacksQuery.error?.status === 403;

  const generalError = !unauthorized ? sessionQuery.error || feedbacksQuery.error : null;
  const feedbacks = feedbacksQuery.data?.data || [];
  const stats = feedbacksQuery.data?.stats;
  const sessionData = sessionQuery.data?.data;

  const gradients = useMemo(
    () => [
      { color: '#1a73e8', top: '8%', left: '-8%', delay: 0 },
      { color: '#34a853', top: '48%', right: '-10%', delay: 1.5 },
      { color: '#f97316', bottom: '12%', left: '24%', delay: 3 },
    ],
    [],
  );

  const handleUnlock = () => {
    setAdminAccessKey(draftKey);
  };

  const handleDeleteFeedback = async (feedbackId) => {
    const confirmed = window.confirm('Delete this feedback and all of its attachments?');
    if (!confirmed) return;

    await deleteFeedback.mutateAsync(feedbackId);
    if (editingFeedback?.id === feedbackId) {
      setEditingFeedback(null);
    }
  };

  return (
    <div
      className="admin-shell"
      style={{ backgroundColor: isDarkMode ? '#121212' : '#f5f7fb' }}
    >
      {gradients.map((gradient, index) => (
        <div
          key={index}
          className="floating-gradient"
          style={{
            backgroundColor: gradient.color,
            top: gradient.top,
            left: gradient.left,
            right: gradient.right,
            bottom: gradient.bottom,
            animationDelay: `${gradient.delay}s`,
          }}
        />
      ))}

      <main className="app-container admin-main relative z-10">
        <div className="admin-page-stack">
          <section className="admin-hero">
            <div className="admin-hero__actions">
              {/* <a
                href={feedbackUrl}
                className="admin-button"
                style={{
                  color: isDarkMode ? '#cdd1d4' : '#374151',
                  borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                  backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                }}
              >
                <FiArrowLeft />
                Back to Feedback
              </a> */}

              {adminAccessKey ? (
                <button
                  type="button"
                  onClick={clearAdminAccessKey}
                  className="admin-button"
                  style={{
                    color: isDarkMode ? '#f6b2ac' : '#b42318',
                    borderColor: isDarkMode ? '#4a2d2d' : '#f2c7c4',
                    backgroundColor: isDarkMode ? '#241919' : '#fff5f4',
                  }}
                >
                  <FiLogOut />
                  Clear Admin Key
                </button>
              ) : null}
            </div>

            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#1a73e8', fontWeight: 700, fontSize: 13 }}>
                <FiShield />
                Admin Console
              </div>
              <h1
                style={{
                  color: isDarkMode ? '#f5f7fb' : '#111827',
                  fontSize: 34,
                  fontWeight: 800,
                  lineHeight: 1.1,
                  marginTop: 10,
                  letterSpacing: '-0.03em',
                }}
              >
                Manage every review from one place
              </h1>
              <p
                style={{
                  color: isDarkMode ? '#a9b0b8' : '#5f6368',
                  fontSize: 15,
                  lineHeight: 1.6,
                  marginTop: 12,
                  maxWidth: 760,
                }}
              >
                Review incoming feedback, edit ratings and messages, clean up attachments, and remove anything that should not stay live.
              </p>
            </div>
          </section>

          {unauthorized ? (
            <section
              className="admin-access-card"
              style={{
                backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                boxShadow: isDarkMode ? 'none' : '0 10px 28px rgba(15, 23, 42, 0.08)',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#1a73e8', fontWeight: 700 }}>
                <FiLock />
                Admin access required
              </div>
              <div style={{ color: isDarkMode ? '#e8eaed' : '#202124', fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>
                Enter your admin key to unlock the dashboard
              </div>
              <p style={{ color: isDarkMode ? '#a9b0b8' : '#5f6368', fontSize: 14, lineHeight: 1.6 }}>
                This admin area is protected by the backend. Once you save a valid key, it stays in local storage for this browser session.
              </p>
              <div className="admin-access-card__actions">
                <input
                  type="password"
                  value={draftKey}
                  onChange={(event) => setDraftKey(event.target.value)}
                  placeholder="Enter admin access key"
                  className="field-control border outline-none"
                  style={{
                    flex: '1 1 260px',
                    backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                    borderColor: isDarkMode ? '#3c3c3c' : '#dde3ea',
                    color: isDarkMode ? '#e8eaed' : '#202124',
                  }}
                />
                <button
                  type="button"
                  onClick={handleUnlock}
                  className="admin-button"
                  style={{
                    color: '#ffffff',
                    borderColor: 'transparent',
                    background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
                    minWidth: 150,
                  }}
                >
                  Unlock Admin
                </button>
              </div>
            </section>
          ) : null}

          {generalError ? (
            <section
              className="admin-empty-state"
              style={{
                backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                borderColor: isDarkMode ? '#34373c' : '#dde3ea',
              }}
            >
              <div style={{ color: isDarkMode ? '#f5f7fb' : '#111827', fontSize: 24, fontWeight: 700 }}>
                Could not load admin data
              </div>
              <p style={{ color: isDarkMode ? '#a9b0b8' : '#5f6368', fontSize: 14, lineHeight: 1.6 }}>
                {generalError.message}
              </p>
              <div className="admin-hero__actions">
                <button
                  type="button"
                  onClick={() => {
                    sessionQuery.refetch();
                    feedbacksQuery.refetch();
                  }}
                  className="admin-button"
                  style={{
                    color: '#ffffff',
                    borderColor: 'transparent',
                    background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
                  }}
                >
                  <FiRefreshCw />
                  Try Again
                </button>
              </div>
            </section>
          ) : null}

          {!unauthorized && !generalError ? (
            <>
              <section className="admin-stat-grid">
                <StatCard label="Total feedback" value={stats?.totalFeedbacks ?? '--'} icon={FiMessageSquare} isDarkMode={isDarkMode} />
                <StatCard label="Visible results" value={stats?.filteredFeedbacks ?? '--'} icon={FiSearch} isDarkMode={isDarkMode} />
                <StatCard label="Average rating" value={stats?.averageRating ?? '--'} icon={FiStar} isDarkMode={isDarkMode} />
                <StatCard label="Linked attachments" value={stats?.attachmentsCount ?? '--'} icon={FiPaperclip} isDarkMode={isDarkMode} />
              </section>

              <section
                className="admin-toolbar"
                style={{
                  backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                  borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                  boxShadow: isDarkMode ? 'none' : '0 8px 24px rgba(15, 23, 42, 0.06)',
                }}
              >
                <div className="admin-toolbar__row">
                  <div className="admin-search">
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search by name, message, or tag"
                      className="field-control border outline-none"
                      style={{
                        backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                        borderColor: isDarkMode ? '#3c3c3c' : '#dde3ea',
                        color: isDarkMode ? '#e8eaed' : '#202124',
                      }}
                    />
                  </div>
                  <select
                    value={ratingFilter}
                    onChange={(event) => setRatingFilter(event.target.value)}
                    className="field-control admin-select border outline-none"
                    style={{
                      backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                      borderColor: isDarkMode ? '#3c3c3c' : '#dde3ea',
                      color: isDarkMode ? '#e8eaed' : '#202124',
                    }}
                  >
                    <option value="all">All ratings</option>
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                    <option value="2">2 stars</option>
                    <option value="1">1 star</option>
                  </select>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="field-control admin-select border outline-none"
                    style={{
                      backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                      borderColor: isDarkMode ? '#3c3c3c' : '#dde3ea',
                      color: isDarkMode ? '#e8eaed' : '#202124',
                    }}
                  >
                    <option value="latest">Latest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="highest">Highest rated</option>
                    <option value="lowest">Lowest rated</option>
                    <option value="helpful">Most helpful</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      sessionQuery.refetch();
                      feedbacksQuery.refetch();
                    }}
                    className="admin-button"
                    style={{
                      color: isDarkMode ? '#cdd1d4' : '#374151',
                      borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                      backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                    }}
                  >
                    <FiRefreshCw />
                    Refresh
                  </button>
                </div>

                <div className="admin-toolbar__row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368', fontSize: 13, lineHeight: 1.5 }}>
                    {sessionData?.mode === 'protected' ? 'Protected admin mode' : 'Development-open admin mode'}
                  </div>
                  <div style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368', fontSize: 13, lineHeight: 1.5 }}>
                    {feedbacksQuery.isFetching ? 'Refreshing data…' : `${feedbacks.length} feedback cards shown`}
                  </div>
                </div>
              </section>

              {feedbacks.length === 0 ? (
                <section
                  className="admin-empty-state"
                  style={{
                    backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                    borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                  }}
                >
                  <div style={{ color: isDarkMode ? '#f5f7fb' : '#111827', fontSize: 24, fontWeight: 700 }}>
                    No feedback matches these filters
                  </div>
                  <p style={{ color: isDarkMode ? '#a9b0b8' : '#5f6368', fontSize: 14, lineHeight: 1.6 }}>
                    Clear the search or rating filters to bring feedback back into view.
                  </p>
                </section>
              ) : (
                <section className="admin-feedback-grid">
                  {feedbacks.map((feedback) => {
                    const sentiment = getSentimentInfo(feedback.sentiment);
                    return (
                      <motion.article
                        key={feedback.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="admin-feedback-card"
                        style={{
                          backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
                          borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                          boxShadow: isDarkMode ? 'none' : '0 10px 26px rgba(15, 23, 42, 0.06)',
                        }}
                      >
                        <div className="admin-feedback-card__header">
                          <div className="admin-feedback-card__title">
                            <div style={{ color: isDarkMode ? '#f5f7fb' : '#111827', fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
                              {feedback.name}
                            </div>
                            <div style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368', fontSize: 13, lineHeight: 1.5 }}>
                              Created {timeAgo(feedback.createdAt)} | Updated {timeAgo(feedback.updatedAt || feedback.createdAt)}
                            </div>
                          </div>

                          <div className="admin-feedback-card__actions">
                            <button
                              type="button"
                              onClick={() => setEditingFeedback(feedback)}
                              className="admin-button"
                              style={{
                                color: isDarkMode ? '#d6e7ff' : '#1a73e8',
                                borderColor: isDarkMode ? '#29415e' : '#cfe0ff',
                                backgroundColor: isDarkMode ? 'rgba(26, 115, 232, 0.12)' : '#eef5ff',
                              }}
                            >
                              <FiEdit3 />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFeedback(feedback.id)}
                              className="admin-button"
                              style={{
                                color: isDarkMode ? '#f6b2ac' : '#b42318',
                                borderColor: isDarkMode ? '#4a2d2d' : '#f2c7c4',
                                backgroundColor: isDarkMode ? '#241919' : '#fff5f4',
                              }}
                            >
                              <FiTrash2 />
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="admin-feedback-card__meta">
                          <span
                            className="admin-button"
                            style={{
                              minHeight: 34,
                              paddingInline: 12,
                              color: isDarkMode ? '#f5f7fb' : '#111827',
                              borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                              backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                            }}
                          >
                            <FiStar size={13} />
                            {feedback.rating}/5
                          </span>
                          <span
                            className="admin-button"
                            style={{
                              minHeight: 34,
                              paddingInline: 12,
                              color: isDarkMode ? '#f5f7fb' : '#111827',
                              borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                              backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                            }}
                          >
                            <FiThumbsUp size={13} />
                            Helpful {feedback.helpfulCount}
                          </span>
                          <span
                            className="admin-button"
                            style={{
                              minHeight: 34,
                              paddingInline: 12,
                              color: sentiment.color,
                              borderColor: `${sentiment.color}55`,
                              backgroundColor: isDarkMode ? `${sentiment.color}18` : sentiment.bg,
                            }}
                          >
                            {sentiment.label}
                          </span>
                        </div>

                        <div style={{ color: isDarkMode ? '#d7dce2' : '#374151', fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                          {truncateText(feedback.message, 320)}
                        </div>

                        {feedback.tags?.length > 0 ? (
                          <div className="admin-chip-row">
                            {feedback.tags.map((tag) => (
                              <span
                                key={tag.id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 8,
                                  padding: '8px 12px',
                                  borderRadius: 9999,
                                  fontSize: 12,
                                  fontWeight: 600,
                                  color: tag.color,
                                  backgroundColor: isDarkMode ? `${tag.color}18` : `${tag.color}12`,
                                  border: `1px solid ${tag.color}33`,
                                }}
                              >
                                <span
                                  style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: 9999,
                                    backgroundColor: tag.color,
                                  }}
                                />
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        {feedback.attachments?.length > 0 ? (
                          <div className="admin-attachment-row">
                            {feedback.attachments.map((attachment) => (
                              <div
                                key={attachment.id}
                                className="admin-attachment-tile"
                                style={{
                                  borderColor: isDarkMode ? '#34373c' : '#dde3ea',
                                  backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa',
                                }}
                              >
                                {attachment.fileType?.startsWith('image/') ? (
                                  <img
                                    src={attachment.url}
                                    alt={attachment.fileName}
                                    style={{ width: '100%', height: 76, objectFit: 'cover' }}
                                  />
                                ) : (
                                  <div
                                    style={{
                                      width: '100%',
                                      height: 76,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: isDarkMode ? '#cdd1d4' : '#374151',
                                      fontWeight: 700,
                                      fontSize: 12,
                                    }}
                                  >
                                    PDF
                                  </div>
                                )}
                                <div style={{ padding: 10 }}>
                                  <div style={{ color: isDarkMode ? '#e8eaed' : '#202124', fontSize: 11, lineHeight: 1.45, wordBreak: 'break-word' }}>
                                    {attachment.fileName}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </motion.article>
                    );
                  })}
                </section>
              )}
            </>
          ) : null}
        </div>
      </main>

      <AdminFeedbackEditorModal
        key={editingFeedback?.id || 'admin-editor-closed'}
        isOpen={Boolean(editingFeedback)}
        feedback={editingFeedback}
        adminAccessKey={adminAccessKey}
        onClose={() => setEditingFeedback(null)}
      />
    </div>
  );
}
