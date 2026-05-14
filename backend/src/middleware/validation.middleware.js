const { body, query, param, validationResult } = require('express-validator');

/**
 * Middleware to check for validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validation rules for creating feedback
 */
const createFeedbackRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('message')
    .trim()
    .notEmpty().withMessage('Feedback message is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string'),
  body('attachmentIds')
    .optional()
    .isArray().withMessage('Attachment IDs must be an array'),
  validate,
];

/**
 * Validation rules for pagination
 */
const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('sort')
    .optional()
    .isIn(['latest', 'highest', 'helpful']).withMessage('Sort must be latest, highest, or helpful'),
  query('rating')
    .optional()
    .isInt({ min: 1, max: 5 }).withMessage('Rating filter must be between 1 and 5'),
  validate,
];

/**
 * Validation for reaction
 */
const reactionRules = [
  param('id')
    .isUUID().withMessage('Invalid feedback ID'),
  body('sessionId')
    .trim()
    .notEmpty().withMessage('Session ID is required'),
  validate,
];

module.exports = {
  createFeedbackRules,
  paginationRules,
  reactionRules,
};
