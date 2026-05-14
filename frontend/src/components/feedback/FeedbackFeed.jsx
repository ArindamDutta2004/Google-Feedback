import { useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiInbox, FiRefreshCw } from 'react-icons/fi';
import FeedbackCard from './FeedbackCard';
import SkeletonCard from '../ui/SkeletonCard';
import { useFeedbacks } from '../../hooks/useApi';
import { useAppStore } from '../../store/useAppStore';

export default function FeedbackFeed() {
  const { isDarkMode } = useAppStore();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error, refetch } = useFeedbacks();
  const observerRef = useRef(null);

  const lastCardRef = useCallback(
    (node) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) fetchNextPage();
        },
        { threshold: 0.5 },
      );
      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  const feedbacks = data?.pages?.flatMap((p) => p.data) || [];

  if (isLoading) {
    return (
      <div className="feedback-feed">
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="surface-card empty-state border"
        style={{ backgroundColor: isDarkMode ? '#1e1e1e' : '#fff', borderColor: isDarkMode ? '#3c3c3c' : '#e8eaed' }}
      >
        <div
          className="empty-state__icon"
          style={{ backgroundColor: isDarkMode ? '#2d2d2d' : '#f1f3f4' }}
        >
          <FiRefreshCw className="text-2xl" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }} />
        </div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: isDarkMode ? '#e8eaed' : '#202124' }}>
          Something went wrong
        </h3>
        <p className="text-sm mb-4" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }}>
          {error?.message}
        </p>
        <motion.button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-white"
          style={{ backgroundColor: '#1a73e8' }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <FiRefreshCw /> Try Again
        </motion.button>
      </motion.section>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="surface-card empty-state border"
        style={{ backgroundColor: isDarkMode ? '#1e1e1e' : '#fff', borderColor: isDarkMode ? '#3c3c3c' : '#e8eaed' }}
      >
        <div
          className="empty-state__icon"
          style={{ backgroundColor: isDarkMode ? '#2d2d2d' : '#f1f3f4' }}
        >
          <FiInbox className="text-2xl" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }} />
        </div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: isDarkMode ? '#e8eaed' : '#202124' }}>
          No feedback yet
        </h3>
        <p className="text-sm" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }}>
          Be the first to share your experience.
        </p>
      </motion.section>
    );
  }

  return (
    <div className="feedback-feed">
      <AnimatePresence mode="popLayout">
        {feedbacks.map((fb, i) => (
          <div key={fb.id} ref={i === feedbacks.length - 1 ? lastCardRef : undefined}>
            <FeedbackCard feedback={fb} index={i} />
          </div>
        ))}
      </AnimatePresence>

      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
            <FiRefreshCw className="text-xl" style={{ color: '#1a73e8' }} />
          </motion.div>
        </div>
      )}

      {!hasNextPage && feedbacks.length > 0 && (
        <p className="text-center py-4 text-sm" style={{ color: isDarkMode ? '#5f6368' : '#9aa0a6' }}>
          You&apos;ve reached the end.
        </p>
      )}
    </div>
  );
}
