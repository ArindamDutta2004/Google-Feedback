import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSave, FiTrash2 } from 'react-icons/fi';
import StarRating from '../../../../../frontend/src/components/ui/StarRating';
import FileUpload from '../../../../../frontend/src/components/ui/FileUpload';
import { useAdminDeleteAttachment, useAdminUpdateFeedback, useTags, useUploadFiles } from '../../hooks/useApi';
import { TAG_OPTIONS, formatFileSize } from '../../../../../frontend/src/lib/utils';
import { useAppStore } from '../../store/useAppStore';

export default function AdminFeedbackEditorModal({ isOpen, feedback, adminAccessKey, onClose }) {
  const { isDarkMode } = useAppStore();
  const updateFeedback = useAdminUpdateFeedback(adminAccessKey);
  const deleteAttachment = useAdminDeleteAttachment(adminAccessKey);
  const uploadFiles = useUploadFiles(adminAccessKey);
  const tagsQuery = useTags(adminAccessKey);

  const [name, setName] = useState(() => feedback?.name || '');
  const [rating, setRating] = useState(() => feedback?.rating || 5);
  const [helpfulCount, setHelpfulCount] = useState(() => feedback?.helpfulCount || 0);
  const [message, setMessage] = useState(() => feedback?.message || '');
  const [selectedTags, setSelectedTags] = useState(() => feedback?.tags?.map((tag) => tag.name) || []);
  const [attachments, setAttachments] = useState(() => feedback?.attachments || []);
  const [newFiles, setNewFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const tagOptions = useMemo(() => {
    const byName = new Map(TAG_OPTIONS.map((tag) => [tag.name, tag]));
    (tagsQuery.data?.data || []).forEach((tag) => {
      if (!byName.has(tag.name)) {
        byName.set(tag.name, {
          name: tag.name,
          color: tag.color,
          bg: `${tag.color}15`,
        });
      }
    });
    return [...byName.values()];
  }, [tagsQuery.data]);

  if (!isOpen || !feedback) return null;

  const bg = isDarkMode ? '#1e1e1e' : '#ffffff';
  const border = isDarkMode ? '#3c3c3c' : '#dfe3eb';
  const textPrimary = isDarkMode ? '#e8eaed' : '#202124';
  const textSecondary = isDarkMode ? '#9aa0a6' : '#5f6368';
  const inputBg = isDarkMode ? '#2b2b2b' : '#f8f9fa';

  const toggleTag = (tagName) => {
    setSelectedTags((prev) => (prev.includes(tagName) ? prev.filter((tag) => tag !== tagName) : [...prev, tagName]));
  };

  const handleDeleteAttachment = async (attachmentId) => {
    await deleteAttachment.mutateAsync(attachmentId);
    setAttachments((prev) => prev.filter((attachment) => attachment.id !== attachmentId));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    let newAttachmentIds = [];
    if (newFiles.length > 0) {
      const uploadResult = await uploadFiles.mutateAsync({
        files: newFiles,
        onProgress: setUploadProgress,
      });
      newAttachmentIds = uploadResult.data.map((file) => file.id);
    }

    await updateFeedback.mutateAsync({
      id: feedback.id,
      data: {
        name: name.trim(),
        rating,
        helpfulCount: Number(helpfulCount) || 0,
        message: message.trim(),
        tags: selectedTags,
        attachmentIds: newAttachmentIds,
      },
    });

    onClose();
  };

  const isSaving = updateFeedback.isPending || uploadFiles.isPending || deleteAttachment.isPending;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="admin-modal"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.58)', backdropFilter: 'blur(6px)' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="admin-modal__panel"
          style={{ backgroundColor: bg, borderColor: border }}
        >
          <div className="admin-modal__scroll">
            <div className="admin-modal__header" style={{ backgroundColor: bg, borderColor: border }}>
              <div className="admin-modal__title">
                <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}>Edit Feedback</h2>
                <p style={{ color: textSecondary, fontSize: 13, lineHeight: 1.5 }}>
                  Update review details, manage tags, and clean up attachments.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="admin-button"
                style={{ color: textSecondary, borderColor: border, backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa' }}
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="admin-modal__body">
              <div className="admin-modal__grid">
                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Rating</label>
                  <div className="review-surface" style={{ backgroundColor: inputBg, border: `1px solid ${border}` }}>
                    <StarRating value={rating} onChange={setRating} size={30} showLabel />
                  </div>
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Name</label>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="field-control border outline-none"
                    style={{ backgroundColor: inputBg, borderColor: border, color: textPrimary }}
                  />
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Helpful Count</label>
                  <input
                    type="number"
                    min="0"
                    value={helpfulCount}
                    onChange={(event) => setHelpfulCount(event.target.value)}
                    className="field-control border outline-none"
                    style={{ backgroundColor: inputBg, borderColor: border, color: textPrimary }}
                  />
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Message</label>
                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="field-control field-control--textarea border outline-none resize-none"
                    style={{ backgroundColor: inputBg, borderColor: border, color: textPrimary }}
                  />
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Tags</label>
                  <div className="category-grid">
                    {tagOptions.map((tag) => {
                      const isSelected = selectedTags.includes(tag.name);
                      return (
                        <button
                          key={tag.name}
                          type="button"
                          onClick={() => toggleTag(tag.name)}
                          className="category-option"
                          style={{
                            backgroundColor: isSelected ? (isDarkMode ? `${tag.color}22` : tag.bg) : inputBg,
                            border: `1px solid ${isSelected ? tag.color : border}`,
                            color: isSelected ? tag.color : textSecondary,
                          }}
                        >
                          <span className="category-option__dot" style={{ backgroundColor: tag.color }} />
                          <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.35 }}>{tag.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Current Attachments</label>
                  {attachments.length > 0 ? (
                    <div className="admin-attachment-row">
                      {attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="admin-attachment-tile"
                          style={{ borderColor: border, backgroundColor: inputBg }}
                        >
                          {attachment.fileType?.startsWith('image/') ? (
                            <img
                              src={attachment.url}
                              alt={attachment.fileName}
                              style={{ width: '100%', height: 88, objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{
                                height: 88,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: textSecondary,
                                fontSize: 12,
                                fontWeight: 600,
                                padding: 12,
                                textAlign: 'center',
                              }}
                            >
                              PDF
                            </div>
                          )}
                          <div style={{ padding: 10, display: 'grid', gap: 8 }}>
                            <div style={{ color: textPrimary, fontSize: 11, lineHeight: 1.4, wordBreak: 'break-word' }}>
                              {attachment.fileName}
                            </div>
                            <div style={{ color: textSecondary, fontSize: 10 }}>{formatFileSize(attachment.fileSize)}</div>
                            <button
                              type="button"
                              onClick={() => handleDeleteAttachment(attachment.id)}
                              className="admin-button"
                              style={{ minHeight: 34, paddingInline: 12, color: '#ea4335', borderColor: `${border}`, backgroundColor: 'transparent' }}
                            >
                              <FiTrash2 size={13} />
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="review-surface" style={{ backgroundColor: inputBg, border: `1px solid ${border}`, color: textSecondary }}>
                      No attachments linked to this feedback.
                    </div>
                  )}
                </div>

                <div className="form-field form-field--section">
                  <label className="field-label" style={{ color: textPrimary }}>Add New Attachments</label>
                  <FileUpload
                    files={newFiles}
                    setFiles={setNewFiles}
                    uploadProgress={uploadProgress}
                    isUploading={uploadFiles.isPending}
                  />
                </div>
              </div>

              <div className="admin-modal__actions">
                <button
                  type="button"
                  onClick={onClose}
                  className="admin-button"
                  style={{ color: textSecondary, borderColor: border, backgroundColor: isDarkMode ? '#2b2b2b' : '#f8f9fa' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="admin-button"
                  style={{
                    color: '#ffffff',
                    borderColor: 'transparent',
                    background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
                    minWidth: 164,
                  }}
                >
                  <FiSave />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
