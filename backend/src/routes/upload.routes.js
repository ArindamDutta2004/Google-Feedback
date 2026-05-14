const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { uploadFiles, deleteFile } = require('../controllers/upload.controller');

// POST /api/upload - Upload files (multer handles disk storage, then we upload to Cloudinary)
router.post('/', upload.array('files', 5), uploadFiles);

// DELETE /api/upload/:id - Delete a file
router.delete('/:id', deleteFile);

module.exports = router;
