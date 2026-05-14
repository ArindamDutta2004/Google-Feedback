const express = require('express');
const router = express.Router();
const { getTags } = require('../controllers/tag.controller');

// GET /api/tags - Get all tags
router.get('/', getTags);

module.exports = router;
