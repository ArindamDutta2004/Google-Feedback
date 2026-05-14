const { body, query, param, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

const adminFeedbackQueryRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .isIn(['latest', 'oldest', 'highest', 'lowest', 'helpful']).withMessage('Invalid admin sort option'),
  query('rating')
    .optional()
    .isInt({ min: 1, max: 5 }).withMessage('Rating filter must be between 1 and 5'),
  validate,
];

const adminUpdateFeedbackRules = [
  param('id')
    .isUUID().withMessage('Invalid feedback ID'),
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
  body('helpfulCount')
    .optional()
    .isInt({ min: 0 }).withMessage('Helpful count must be zero or greater'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string'),
  body('attachmentIds')
    .optional()
    .isArray().withMessage('Attachment IDs must be an array'),
  body('attachmentIds.*')
    .optional()
    .isUUID().withMessage('Each attachment ID must be a valid UUID'),
  validate,
];

module.exports = {
  adminFeedbackQueryRules,
  adminUpdateFeedbackRules,
};
