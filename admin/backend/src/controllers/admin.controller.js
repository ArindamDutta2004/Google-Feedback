const prisma = require('../../../../backend/src/config/database');
const { cloudinary } = require('../../../../backend/src/config/cloudinary');
const {
  TAG_COLOR_MAP,
  feedbackInclude,
  formatFeedback,
  getSentiment,
  normalizeTags,
} = require('../../../../backend/src/utils/feedback.utils');

function buildFeedbackWhere(query) {
  const { rating, tag, search } = query;
  const where = {};

  if (rating) {
    where.rating = parseInt(rating, 10);
  }

  if (tag) {
    where.tags = {
      some: {
        tag: {
          name: { equals: tag, mode: 'insensitive' },
        },
      },
    };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { message: { contains: search, mode: 'insensitive' } },
      {
        tags: {
          some: {
            tag: {
              name: { contains: search, mode: 'insensitive' },
            },
          },
        },
      },
    ];
  }

  return where;
}

function buildFeedbackOrder(sort = 'latest') {
  switch (sort) {
    case 'oldest':
      return { createdAt: 'asc' };
    case 'highest':
      return { rating: 'desc' };
    case 'lowest':
      return { rating: 'asc' };
    case 'helpful':
      return { helpfulCount: 'desc' };
    case 'latest':
    default:
      return { createdAt: 'desc' };
  }
}

async function ensureTag(tx, tagName) {
  const existingTag = await tx.tag.findUnique({
    where: { name: tagName },
  });

  if (existingTag) {
    return existingTag;
  }

  return tx.tag.create({
    data: {
      name: tagName,
      color: TAG_COLOR_MAP[tagName] || '#6366f1',
    },
  });
}

async function destroyCloudinaryAsset(publicId) {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.warn(`Failed to delete Cloudinary asset ${publicId}: ${error.message}`);
  }
}

async function getAdminSession(req, res, next) {
  try {
    const [feedbackCount, attachmentCount, tagCount] = await Promise.all([
      prisma.feedback.count(),
      prisma.attachment.count(),
      prisma.tag.count(),
    ]);

    res.json({
      success: true,
      data: {
        mode: process.env.ADMIN_ACCESS_KEY ? 'protected' : 'development-open',
        feedbackCount,
        attachmentCount,
        tagCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminFeedbacks(req, res, next) {
  try {
    const {
      page = 1,
      limit = 25,
      sort = 'latest',
    } = req.query;

    const take = Math.min(parseInt(limit, 10), 100);
    const currentPage = parseInt(page, 10);
    const skip = (currentPage - 1) * take;
    const where = buildFeedbackWhere(req.query);
    const orderBy = buildFeedbackOrder(sort);

    const [feedbacks, filteredTotal, overallCount, overallStats, attachmentsCount] = await Promise.all([
      prisma.feedback.findMany({
        where,
        include: feedbackInclude,
        orderBy,
        skip,
        take,
      }),
      prisma.feedback.count({ where }),
      prisma.feedback.count(),
      prisma.feedback.aggregate({
        _avg: { rating: true },
      }),
      prisma.attachment.count({
        where: {
          feedbackId: { not: null },
        },
      }),
    ]);

    res.json({
      success: true,
      data: feedbacks.map((feedback) => formatFeedback(feedback, { includePublicId: true })),
      pagination: {
        page: currentPage,
        limit: take,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / take)),
        hasMore: skip + take < filteredTotal,
      },
      stats: {
        totalFeedbacks: overallCount,
        visibleFeedbacks: feedbacks.length,
        filteredFeedbacks: filteredTotal,
        averageRating: overallStats._avg.rating ? parseFloat(overallStats._avg.rating.toFixed(1)) : 0,
        attachmentsCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function updateAdminFeedback(req, res, next) {
  try {
    const { id } = req.params;
    const { name, rating, message, helpfulCount, tags = [], attachmentIds = [] } = req.body;

    const normalizedTags = normalizeTags(tags);
    const normalizedAttachmentIds = [...new Set(
      (attachmentIds || [])
        .filter((attachmentId) => typeof attachmentId === 'string')
        .map((attachmentId) => attachmentId.trim())
        .filter(Boolean),
    )];

    const updatedFeedback = await prisma.$transaction(async (tx) => {
      const existingFeedback = await tx.feedback.findUnique({
        where: { id },
      });

      if (!existingFeedback) {
        const error = new Error('Feedback not found');
        error.statusCode = 404;
        throw error;
      }

      await tx.feedback.update({
        where: { id },
        data: {
          name,
          rating: parseInt(rating, 10),
          message,
          helpfulCount: typeof helpfulCount === 'number' ? helpfulCount : parseInt(helpfulCount ?? existingFeedback.helpfulCount, 10),
          sentiment: getSentiment(parseInt(rating, 10)),
        },
      });

      await tx.feedbackTag.deleteMany({
        where: { feedbackId: id },
      });

      for (const tagName of normalizedTags) {
        const tag = await ensureTag(tx, tagName);
        await tx.feedbackTag.create({
          data: {
            feedbackId: id,
            tagId: tag.id,
          },
        });
      }

      if (normalizedAttachmentIds.length > 0) {
        await tx.attachment.updateMany({
          where: {
            id: { in: normalizedAttachmentIds },
            OR: [
              { feedbackId: null },
              { feedbackId: id },
            ],
          },
          data: { feedbackId: id },
        });
      }

      return tx.feedback.findUnique({
        where: { id },
        include: feedbackInclude,
      });
    });

    res.json({
      success: true,
      data: formatFeedback(updatedFeedback, { includePublicId: true }),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteAdminFeedback(req, res, next) {
  try {
    const { id } = req.params;
    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: {
        attachments: true,
      },
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        error: 'Feedback not found',
      });
    }

    await Promise.allSettled(
      feedback.attachments.map((attachment) => destroyCloudinaryAsset(attachment.publicId)),
    );

    await prisma.feedback.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Feedback deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

async function deleteAdminAttachment(req, res, next) {
  try {
    const { id } = req.params;
    const attachment = await prisma.attachment.findUnique({
      where: { id },
    });

    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: 'Attachment not found',
      });
    }

    await destroyCloudinaryAsset(attachment.publicId);

    await prisma.attachment.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Attachment deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminSession,
  getAdminFeedbacks,
  updateAdminFeedback,
  deleteAdminFeedback,
  deleteAdminAttachment,
};
