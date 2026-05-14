const { v4: uuidv4 } = require('uuid');

const TAG_COLOR_MAP = {
  Refund: '#ef4444',
  'Product Issue': '#f97316',
  'Feature Request': '#8b5cf6',
  Appreciation: '#22c55e',
  Complaint: '#ef4444',
  Suggestion: '#3b82f6',
};

const feedbackInclude = {
  attachments: true,
  tags: {
    include: { tag: true },
  },
  reactions: true,
};

function getSentiment(rating) {
  if (rating >= 4) return 'positive';
  if (rating >= 3) return 'neutral';
  return 'negative';
}

function generateAvatar(name) {
  const seed = `${name}-${uuidv4().slice(0, 8)}`;
  const styles = ['adventurer', 'adventurer-neutral', 'avataaars', 'big-ears', 'bottts', 'fun-emoji', 'lorelei', 'micah', 'miniavs', 'personas', 'pixel-art'];
  const style = styles[Math.floor(Math.random() * styles.length)];
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

function formatFeedback(feedback, options = {}) {
  const { includePublicId = false, sessionId = null } = options;
  const hasReacted = Boolean(
    sessionId &&
    feedback.reactions?.some((reaction) => reaction.sessionId === sessionId && reaction.type === 'helpful'),
  );

  return {
    id: feedback.id,
    name: feedback.name,
    avatarUrl: feedback.avatarUrl,
    rating: feedback.rating,
    message: feedback.message,
    sentiment: feedback.sentiment,
    helpfulCount: feedback.helpfulCount,
    createdAt: feedback.createdAt,
    updatedAt: feedback.updatedAt,
    attachments: feedback.attachments?.map((a) => ({
      id: a.id,
      url: a.url,
      ...(includePublicId ? { publicId: a.publicId } : {}),
      fileName: a.fileName,
      fileType: a.fileType,
      fileSize: a.fileSize,
    })) || [],
    tags: feedback.tags?.map((ft) => ({
      id: ft.tag.id,
      name: ft.tag.name,
      color: ft.tag.color,
    })) || [],
    reactionCount: feedback.reactions?.length || 0,
    _hasReacted: hasReacted,
  };
}

function normalizeTags(tags = []) {
  return [...new Set(
    tags
      .filter((tag) => typeof tag === 'string')
      .map((tag) => tag.trim())
      .filter(Boolean),
  )];
}

module.exports = {
  TAG_COLOR_MAP,
  feedbackInclude,
  getSentiment,
  generateAvatar,
  formatFeedback,
  normalizeTags,
};
