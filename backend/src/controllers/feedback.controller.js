const prisma = require('../config/database');
const {
  TAG_COLOR_MAP,
  feedbackInclude,
  getSentiment,
  generateAvatar,
  formatFeedback,
  normalizeTags,
} = require('../utils/feedback.utils');

/**
 * Create a new feedback entry
 */
async function createFeedback(req, res, next) {
  try {
    const { name, rating, message, tags, attachmentIds } = req.body;

    const avatarUrl = generateAvatar(name);
    const sentiment = getSentiment(rating);

    // Build the create data
    const createData = {
      name,
      avatarUrl,
      rating: parseInt(rating),
      message,
      sentiment,
    };

    // Create feedback with transaction for tags
    const feedback = await prisma.$transaction(async (tx) => {
      // Create the feedback
      const newFeedback = await tx.feedback.create({
        data: createData,
      });

      // Handle tags if provided
      const normalizedTags = normalizeTags(tags);
      if (normalizedTags.length > 0) {
        for (const tagName of normalizedTags) {
          // Find or create tag
          let tag = await tx.tag.findUnique({ where: { name: tagName } });
          if (!tag) {
            tag = await tx.tag.create({
              data: {
                name: tagName,
                color: TAG_COLOR_MAP[tagName] || '#6366f1',
              },
            });
          }

          // Create feedback-tag relation
          await tx.feedbackTag.create({
            data: {
              feedbackId: newFeedback.id,
              tagId: tag.id,
            },
          });
        }
      }

      // Link attachments if provided
      if (attachmentIds && attachmentIds.length > 0) {
        await tx.attachment.updateMany({
          where: {
            id: { in: attachmentIds },
            feedbackId: null, // only unlinked attachments
          },
          data: {
            feedbackId: newFeedback.id,
          },
        });
      }

      // Fetch complete feedback with relations
      return tx.feedback.findUnique({
        where: { id: newFeedback.id },
        include: feedbackInclude,
      });
    });

    res.status(201).json({
      success: true,
      data: formatFeedback(feedback),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all feedbacks with pagination and sorting
 */
async function getFeedbacks(req, res, next) {
  try {
    const {
      page = 1,
      limit = 10,
      sort = 'latest',
      rating,
      tag,
      search,
      sessionId,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {};
    if (rating) {
      where.rating = parseInt(rating);
    }
    if (tag) {
      where.tags = {
        some: {
          tag: { name: tag },
        },
      };
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Build orderBy
    let orderBy = {};
    switch (sort) {
      case 'highest':
        orderBy = { rating: 'desc' };
        break;
      case 'helpful':
        orderBy = { helpfulCount: 'desc' };
        break;
      case 'latest':
      default:
        orderBy = { createdAt: 'desc' };
    }

    // Execute queries in parallel
    const [feedbacks, total] = await Promise.all([
      prisma.feedback.findMany({
        where,
        include: feedbackInclude,
        orderBy,
        skip,
        take,
      }),
      prisma.feedback.count({ where }),
    ]);

    // Calculate aggregate stats
    const stats = await prisma.feedback.aggregate({
      _avg: { rating: true },
      _count: { id: true },
    });

    // Rating distribution
    const ratingDistribution = await prisma.feedback.groupBy({
      by: ['rating'],
      _count: { id: true },
      orderBy: { rating: 'desc' },
    });

    res.json({
      success: true,
      data: feedbacks.map((feedback) => formatFeedback(feedback, { sessionId })),
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
        hasMore: skip + take < total,
      },
      stats: {
        averageRating: stats._avg.rating ? parseFloat(stats._avg.rating.toFixed(1)) : 0,
        totalFeedbacks: stats._count.id,
        ratingDistribution: ratingDistribution.map(r => ({
          rating: r.rating,
          count: r._count.id,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single feedback by ID
 */
async function getFeedbackById(req, res, next) {
  try {
    const { id } = req.params;
    const { sessionId } = req.query;

    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: feedbackInclude,
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        error: 'Feedback not found',
      });
    }

    res.json({
      success: true,
      data: formatFeedback(feedback, { sessionId }),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle helpful reaction on a feedback
 */
async function toggleHelpful(req, res, next) {
  try {
    const { id } = req.params;
    const { sessionId } = req.body;

    // Check if feedback exists
    const feedback = await prisma.feedback.findUnique({ where: { id } });
    if (!feedback) {
      return res.status(404).json({
        success: false,
        error: 'Feedback not found',
      });
    }

    // Check if reaction already exists
    const existingReaction = await prisma.reaction.findUnique({
      where: {
        sessionId_feedbackId_type: {
          sessionId,
          feedbackId: id,
          type: 'helpful',
        },
      },
    });

    if (existingReaction) {
      // Remove reaction
      await prisma.$transaction([
        prisma.reaction.delete({ where: { id: existingReaction.id } }),
        prisma.feedback.update({
          where: { id },
          data: { helpfulCount: { decrement: 1 } },
        }),
      ]);

      return res.json({
        success: true,
        data: { helpful: false, helpfulCount: feedback.helpfulCount - 1 },
      });
    } else {
      // Add reaction
      await prisma.$transaction([
        prisma.reaction.create({
          data: {
            type: 'helpful',
            sessionId,
            feedbackId: id,
          },
        }),
        prisma.feedback.update({
          where: { id },
          data: { helpfulCount: { increment: 1 } },
        }),
      ]);

      return res.json({
        success: true,
        data: { helpful: true, helpfulCount: feedback.helpfulCount + 1 },
      });
    }
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createFeedback,
  getFeedbacks,
  getFeedbackById,
  toggleHelpful,
};
