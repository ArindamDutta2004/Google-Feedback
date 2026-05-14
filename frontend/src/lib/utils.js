import { formatDistanceToNow } from 'date-fns';

/**
 * Format a date to relative time (e.g., "2 days ago")
 */
export function timeAgo(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

/**
 * Format file size to human-readable
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ` ${sizes[i]}`;
}

/**
 * Get sentiment info
 */
export function getSentimentInfo(sentiment) {
  switch (sentiment) {
    case 'positive':
      return { label: 'Positive', color: '#34a853', bg: '#e6f4ea' };
    case 'negative':
      return { label: 'Negative', color: '#ea4335', bg: '#fce8e6' };
    default:
      return { label: 'Neutral', color: '#fbbc04', bg: '#fef7e0' };
  }
}

/**
 * Get tag color variants
 */
export const TAG_OPTIONS = [
  { name: 'Refund', color: '#ef4444', bg: '#fef2f2' },
  { name: 'Product Issue', color: '#f97316', bg: '#fff7ed' },
  { name: 'Feature Request', color: '#8b5cf6', bg: '#f5f3ff' },
  { name: 'Appreciation', color: '#22c55e', bg: '#f0fdf4' },
  { name: 'Complaint', color: '#ef4444', bg: '#fef2f2' },
  { name: 'Suggestion', color: '#3b82f6', bg: '#eff6ff' },
];

/**
 * Truncate text with ellipsis
 */
export function truncateText(text, maxLength = 200) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '...';
}

/**
 * Generate random color for avatar fallback
 */
export function getRandomColor(name) {
  const colors = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4'];
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[index % colors.length];
}
