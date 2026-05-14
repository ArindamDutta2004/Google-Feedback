const express = require('express');
const router = express.Router();

const { requireAdmin } = require('../middleware/admin.middleware');
const {
  adminFeedbackQueryRules,
  adminUpdateFeedbackRules,
} = require('../middleware/admin.validation.middleware');
const {
  getAdminSession,
  getAdminFeedbacks,
  updateAdminFeedback,
  deleteAdminFeedback,
  deleteAdminAttachment,
} = require('../controllers/admin.controller');

router.use(requireAdmin);

router.get('/session', getAdminSession);
router.get('/feedbacks', adminFeedbackQueryRules, getAdminFeedbacks);
router.patch('/feedbacks/:id', adminUpdateFeedbackRules, updateAdminFeedback);
router.delete('/feedbacks/:id', deleteAdminFeedback);
router.delete('/attachments/:id', deleteAdminAttachment);

module.exports = router;
