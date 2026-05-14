const prisma = require('../config/database');

/**
 * Get all tags
 */
async function getTags(req, res, next) {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { feedbacks: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: tags.map(tag => ({
        id: tag.id,
        name: tag.name,
        color: tag.color,
        feedbackCount: tag._count.feedbacks,
      })),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getTags };
