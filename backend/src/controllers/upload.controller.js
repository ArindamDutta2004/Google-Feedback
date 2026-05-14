const prisma = require('../config/database');
const { uploadToCloudinary, cloudinary } = require('../config/cloudinary');

/**
 * Upload files to Cloudinary
 */
async function uploadFiles(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: 'No files provided' });
    }

    const attachments = await Promise.all(
      req.files.map(async (file) => {
        // Upload to Cloudinary
        const result = await uploadToCloudinary(file.path);

        const attachment = await prisma.attachment.create({
          data: {
            url: result.secure_url,
            publicId: result.public_id,
            fileName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size || 0,
            feedbackId: null,
          },
        });

        return {
          id: attachment.id,
          url: attachment.url,
          fileName: attachment.fileName,
          fileType: attachment.fileType,
          fileSize: attachment.fileSize,
        };
      })
    );

    res.status(201).json({ success: true, data: attachments });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete an uploaded file
 */
async function deleteFile(req, res, next) {
  try {
    const { id } = req.params;
    const attachment = await prisma.attachment.findUnique({ where: { id } });

    if (!attachment) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    if (attachment.publicId) {
      await cloudinary.uploader.destroy(attachment.publicId);
    }

    await prisma.attachment.delete({ where: { id } });
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = { uploadFiles, deleteFile };
