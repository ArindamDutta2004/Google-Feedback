import { useState, memo } from 'react';
import { motion } from 'framer-motion';
import { FiThumbsUp, FiChevronDown, FiChevronUp, FiClock, FiExternalLink, FiFileText } from 'react-icons/fi';
import { StarDisplay } from '../ui/StarRating';
import { useToggleHelpful } from '../../hooks/useApi';
import { useAppStore } from '../../store/useAppStore';
import { timeAgo, getSentimentInfo, truncateText, getRandomColor, formatFileSize } from '../../lib/utils';

const FeedbackCard = memo(function FeedbackCard({ feedback, index }) {
  const { isDarkMode, openViewer } = useAppStore();
  const toggleHelpful = useToggleHelpful();
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    id,
    name,
    avatarUrl,
    rating,
    message,
    sentiment,
    helpfulCount,
    createdAt,
    attachments = [],
    tags = [],
  } = feedback;

  const sentimentInfo = getSentimentInfo(sentiment);
  const isLong = message.length > 200;
  const displayMessage = isExpanded ? message : truncateText(message, 200);
  const imageAttachments = attachments.filter((a) => a.fileType?.startsWith('image/'));
  const getImageIndex = (attachment) => imageAttachments.findIndex((image) => image.id === attachment.id);

  const cardBg = isDarkMode ? '#1e1e1e' : '#ffffff';
  const cardBorder = isDarkMode ? '#3c3c3c' : '#e0e0e0';
  const textPrimary = isDarkMode ? '#e8eaed' : '#191c1d';
  const textSecondary = isDarkMode ? '#9aa0a6' : '#414754';
  const textBody = isDarkMode ? '#bdc1c6' : '#3c4043';
  const divider = isDarkMode ? '#3c3c3c' : '#f1f3f4';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3), type: 'spring', stiffness: 120 }}
      className="surface-card feedback-card transition-shadow duration-300"
      style={{
        backgroundColor: cardBg,
        borderColor: cardBorder,
        boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <div className="feedback-card__header">
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            overflow: 'hidden',
            flexShrink: 0,
            border: `2px solid ${isDarkMode ? '#3c3c3c' : '#e0e0e0'}`,
          }}
        >
          <img
            src={avatarUrl}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            loading="lazy"
            onError={(e) => {
              const color = getRandomColor(name);
              e.target.style.display = 'none';
              e.target.parentElement.style.backgroundColor = color;
              e.target.parentElement.innerHTML = `<span style="color:white;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center;width:100%;height:100%">${name.charAt(0).toUpperCase()}</span>`;
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="flex items-center flex-wrap" style={{ gap: 8 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: textPrimary, lineHeight: '20px' }}>{name}</h3>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 9999,
                backgroundColor: isDarkMode ? `${sentimentInfo.color}20` : sentimentInfo.bg,
                color: sentimentInfo.color,
              }}
            >
              {sentimentInfo.label}
            </span>
          </div>
          <div className="flex items-center flex-wrap" style={{ gap: 8, marginTop: 6 }}>
            <StarDisplay rating={rating} size={14} />
            <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: textSecondary }}>
              <FiClock style={{ fontSize: 10 }} />
              {timeAgo(createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="feedback-card__content">
        <p style={{ fontSize: 14, lineHeight: '22px', color: textBody, whiteSpace: 'pre-wrap' }}>{displayMessage}</p>
        {isLong && (
          <motion.button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center"
            style={{
              gap: 4,
              fontSize: 12,
              fontWeight: 500,
              color: '#1a73e8',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
            whileTap={{ scale: 0.95 }}
          >
            {isExpanded ? (
              <>
                Show less <FiChevronUp style={{ fontSize: 12 }} />
              </>
            ) : (
              <>
                Read more <FiChevronDown style={{ fontSize: 12 }} />
              </>
            )}
          </motion.button>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="feedback-card__attachments hide-scrollbar">
          {attachments.map((att) => {
            const isImage = att.fileType?.startsWith('image/');
            const isSingle = attachments.length === 1;
            const imageIndex = getImageIndex(att);

            if (isImage) {
              return (
                <motion.button
                  key={att.id}
                  onClick={() => openViewer(imageAttachments, imageIndex)}
                  className="flex-shrink-0 overflow-hidden"
                  style={{
                    width: isSingle ? '100%' : 108,
                    height: isSingle ? 196 : 80,
                    borderRadius: 14,
                    border: `1px solid ${cardBorder}`,
                    cursor: 'pointer',
                    background: 'none',
                    padding: 0,
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <img src={att.url} alt={att.fileName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                </motion.button>
              );
            }

            return (
              <motion.a
                key={att.id}
                href={att.url}
                target="_blank"
                rel="noreferrer"
                className="flex-shrink-0"
                style={{
                  width: isSingle ? '100%' : 188,
                  minHeight: 80,
                  borderRadius: 14,
                  border: `1px solid ${cardBorder}`,
                  backgroundColor: isDarkMode ? '#2d2d2d' : '#f8f9fa',
                  color: textPrimary,
                  display: 'grid',
                  gridTemplateColumns: '36px minmax(0, 1fr) 16px',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  textDecoration: 'none',
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDarkMode ? '#3c3c3c' : '#e8f0fe',
                    color: '#1a73e8',
                  }}
                >
                  <FiFileText style={{ fontSize: 18 }} />
                </span>
                <span style={{ minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 12,
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {att.fileName || 'Attachment'}
                  </span>
                  <span style={{ display: 'block', marginTop: 3, fontSize: 11, color: textSecondary }}>
                    {att.fileType === 'application/pdf' ? 'PDF' : 'File'}
                    {att.fileSize ? ` | ${formatFileSize(att.fileSize)}` : ''}
                  </span>
                </span>
                <FiExternalLink style={{ fontSize: 14, color: textSecondary }} />
              </motion.a>
            );
          })}
        </div>
      )}

      {tags.length > 0 && (
        <div className="feedback-card__tags">
          {tags.map((tag) => (
            <span
              key={tag.id}
              style={{
                fontSize: 11,
                fontWeight: 500,
                padding: '5px 12px',
                borderRadius: 9999,
                backgroundColor: isDarkMode ? `${tag.color}20` : `${tag.color}15`,
                color: tag.color,
                border: `1px solid ${tag.color}30`,
              }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="feedback-card__footer" style={{ borderTop: `1px solid ${divider}` }}>
        <motion.button
          onClick={() => toggleHelpful.mutate(id)}
          className="flex items-center transition-all"
          style={{
            gap: 8,
            padding: '8px 16px',
            borderRadius: 9999,
            fontSize: 12,
            fontWeight: 500,
            background: 'none',
            cursor: 'pointer',
            backgroundColor: feedback._hasReacted ? (isDarkMode ? '#1a73e820' : '#e8f0fe') : 'transparent',
            color: feedback._hasReacted ? '#1a73e8' : textSecondary,
            border: `1px solid ${feedback._hasReacted ? '#1a73e840' : isDarkMode ? '#3c3c3c' : '#dadce0'}`,
          }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiThumbsUp style={{ fontSize: 12 }} />
          Helpful{helpfulCount > 0 ? ` (${helpfulCount})` : ''}
        </motion.button>
      </div>
    </motion.article>
  );
});

export default FeedbackCard;
