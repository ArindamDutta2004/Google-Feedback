const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getFeedbacks,
  getFeedbackById,
  toggleHelpful,
} = require('../controllers/feedback.controller');
const {
  createFeedbackRules,
  paginationRules,
  reactionRules,
} = require('../middleware/validation.middleware');

// GET /api/feedbacks - Get paginated feedbacks
router.get('/', paginationRules, getFeedbacks);

// GET /api/feedbacks/:id - Get single feedback
router.get('/:id', getFeedbackById);

// POST /api/feedbacks - Create new feedback
router.post('/', createFeedbackRules, createFeedback);

// POST /api/feedbacks/:id/helpful - Toggle helpful reaction
router.post('/:id/helpful', reactionRules, toggleHelpful);

module.exports = router;
