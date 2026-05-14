import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSend } from 'react-icons/fi';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import StarRating from '../ui/StarRating';
import FileUpload from '../ui/FileUpload';
import { useAppStore } from '../../store/useAppStore';
import { useCreateFeedback, useUploadFiles } from '../../hooks/useApi';
import { TAG_OPTIONS } from '../../lib/utils';
import confetti from 'canvas-confetti';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  message: z.string().min(10, 'Feedback must be at least 10 characters').max(2000),
});

export default function SubmitModal() {
  const { isDarkMode, isSubmitModalOpen, closeSubmitModal } = useAppStore();
  const createFeedback = useCreateFeedback();
  const uploadFiles = useUploadFiles();

  const [rating, setRating] = useState(0);
  const [ratingError, setRatingError] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [files, setFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const textareaRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const messageValue = useWatch({
    control,
    name: 'message',
    defaultValue: '',
  });

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [messageValue]);

  useEffect(() => {
    if (isSubmitModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isSubmitModalOpen]);

  const toggleTag = (tagName) => {
    setSelectedTags((prev) => (prev.includes(tagName) ? prev.filter((t) => t !== tagName) : [...prev, tagName]));
  };

  const onSubmit = async (formData) => {
    if (rating === 0) {
      setRatingError('Please select a rating');
      return;
    }

    setRatingError('');

    try {
      let attachmentIds = [];

      if (files.length > 0) {
        const uploadResult = await uploadFiles.mutateAsync({
          files,
          onProgress: setUploadProgress,
        });
        attachmentIds = uploadResult.data.map((a) => a.id);
      }

      await createFeedback.mutateAsync({
        name: formData.name,
        rating,
        message: formData.message,
        tags: selectedTags,
        attachmentIds,
      });

      if (rating >= 4) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4285f4', '#34a853', '#fbbc04', '#ea4335'],
        });
      }

      reset();
      setRating(0);
      setSelectedTags([]);
      setFiles([]);
      setUploadProgress(0);
    } catch {
      // Errors are handled in the mutation hooks.
    }
  };

  const bg = isDarkMode ? '#1e1e1e' : '#ffffff';
  const border = isDarkMode ? '#3c3c3c' : '#dadce0';
  const textPrimary = isDarkMode ? '#e8eaed' : '#202124';
  const textSecondary = isDarkMode ? '#9aa0a6' : '#5f6368';
  const inputBg = isDarkMode ? '#2d2d2d' : '#f8f9fa';
  const surfaceBg = isDarkMode ? '#232323' : '#fbfcff';

  return (
    <AnimatePresence>
      {isSubmitModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80]"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={closeSubmitModal}
          />

          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="review-modal fixed inset-x-3 top-5 sm:top-6 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full z-[90] rounded-[32px] border overflow-hidden"
            style={{ backgroundColor: bg, borderColor: border, maxHeight: '92vh' }}
          >
            <div className="overflow-y-auto " style={{ maxHeight: '92vh' }}>
              <div
                className="review-modal__header sticky top-0 z-10 px-5 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5 border-b"
                style={{ backgroundColor: bg, borderColor: border }}
              >
               
                <motion.button
                  onClick={closeSubmitModal}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0"
                  style={{ color: textSecondary }}
                  whileHover={{ backgroundColor: isDarkMode ? '#3c3c3c' : '#f1f3f4' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <FiX className="text-lg" />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="modal-body form-stack">
                <div className="review-surface text-center" style={{ backgroundColor: surfaceBg, border: `1px solid ${border}` }}>
                  <p className="text-base font-semibold mb-4" style={{ color: textPrimary }}>
                    How was your experience?
                  </p>
                  <div className="flex justify-center">
                    <StarRating value={rating} onChange={setRating} size={38} showLabel />
                  </div>
                  {ratingError && (
                    <p className="field-support mt-4" style={{ color: '#ea4335' }}>
                      {ratingError}
                    </p>
                  )}
                </div>

                <div className="form-field form-field--section">
                  <div className="field-meta">
                    <label className="field-label block" style={{ color: textPrimary }}>
                      Your Name
                    </label>
                    <p className="field-support" style={{ color: textSecondary }}>
                      Use the name you want displayed with your review.
                    </p>
                  </div>
                  <input
                    {...register('name')}
                    placeholder="Enter your full name"
                    className="field-control border outline-none transition-all focus:ring-2"
                    style={{ backgroundColor: inputBg, borderColor: border, color: textPrimary, '--tw-ring-color': '#1a73e8' }}
                  />
                  {errors.name && (
                    <p className="field-support" style={{ color: '#ea4335' }}>
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="form-field form-field--section">
                  <div className="field-meta">
                    <label className="field-label block" style={{ color: textPrimary }}>
                      Your Feedback
                    </label>
                    <p className="field-support" style={{ color: textSecondary }}>
                      Tell us what happened in a few clear sentences.
                    </p>
                  </div>
                  <textarea
                    {...register('message')}
                    ref={(e) => {
                      register('message').ref(e);
                      textareaRef.current = e;
                    }}
                    placeholder="Share your experience in detail..."
                    rows={4}
                    className="field-control field-control--textarea border outline-none resize-none transition-all focus:ring-2"
                    style={{ backgroundColor: inputBg, borderColor: border, color: textPrimary, '--tw-ring-color': '#1a73e8' }}
                  />
                  <div className="form-field__meta">
                    <div className="min-w-0">
                      {errors.message && (
                        <p className="field-support" style={{ color: '#ea4335' }}>
                          {errors.message.message}
                        </p>
                      )}
                    </div>
                    <p className="field-support shrink-0" style={{ color: (messageValue?.length || 0) > 1800 ? '#ea4335' : textSecondary }}>
                      {messageValue?.length || 0}/2000
                    </p>
                  </div>
                </div>

                <div className="form-field form-field--section">
                  <div className="field-meta">
                    <label className="field-label block" style={{ color: textPrimary }}>
                      Category (optional)
                    </label>
                    <p className="field-support" style={{ color: textSecondary }}>
                      Pick the option that matches your feedback best.
                    </p>
                  </div>
                  <div className="category-grid">
                    {TAG_OPTIONS.map((tag) => (
                      <motion.button
                        key={tag.name}
                        type="button"
                        onClick={() => toggleTag(tag.name)}
                        className="category-option border transition-all"
                        style={{
                          backgroundColor: selectedTags.includes(tag.name) ? (isDarkMode ? `${tag.color}30` : tag.bg) : 'transparent',
                          borderColor: selectedTags.includes(tag.name) ? tag.color : border,
                          color: selectedTags.includes(tag.name) ? tag.color : textSecondary,
                          boxShadow: selectedTags.includes(tag.name) ? `0 0 0 1px ${tag.color}25 inset` : 'none',
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span className="category-option__dot" style={{ backgroundColor: tag.color }} />
                        <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.35 }}>{tag.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="form-field form-field--section">
                  <div className="field-meta">
                    <label className="field-label block" style={{ color: textPrimary }}>
                      Attachments (optional)
                    </label>
                    <p className="field-support" style={{ color: textSecondary }}>
                      Add screenshots or files to give more context.
                    </p>
                  </div>
                  <FileUpload
                    files={files}
                    setFiles={setFiles}
                    uploadProgress={uploadProgress}
                    isUploading={uploadFiles.isPending}
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={createFeedback.isPending || uploadFiles.isPending}
                  className="form-submit w-full flex items-center justify-center gap-2 rounded-[20px] text-white text-base font-semibold disabled:opacity-60"
                  style={{
                    minHeight: 60,
                    background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
                    fontFamily: "'Google Sans', sans-serif",
                    boxShadow: '0 14px 30px rgba(26, 115, 232, 0.28)',
                  }}
                  whileHover={{ scale: 1.01, boxShadow: '0 4px 16px rgba(26, 115, 232, 0.4)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  {createFeedback.isPending ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      <FiSend className="text-base" /> Submit Review
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
