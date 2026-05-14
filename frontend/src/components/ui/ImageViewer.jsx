import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useAppStore } from '../../store/useAppStore';

export default function ImageViewer() {
  const { isViewerOpen, viewerImages, viewerIndex, closeViewer } = useAppStore();

  const setIndex = (i) => useAppStore.setState({ viewerIndex: i });

  const goNext = () => {
    if (viewerIndex < viewerImages.length - 1) {
      setIndex(viewerIndex + 1);
    }
  };

  const goPrev = () => {
    if (viewerIndex > 0) {
      setIndex(viewerIndex - 1);
    }
  };

  return (
    <AnimatePresence>
      {isViewerOpen && viewerImages.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.9)' }}
          onClick={closeViewer}
        >
          {/* Close button */}
          <motion.button
            onClick={closeViewer}
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FiX className="text-xl" />
          </motion.button>

          {/* Counter */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium">
            {viewerIndex + 1} / {viewerImages.length}
          </div>

          {/* Prev button */}
          {viewerIndex > 0 && (
            <motion.button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-4 w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-colors"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <FiChevronLeft className="text-xl" />
            </motion.button>
          )}

          {/* Image */}
          <motion.img
            key={viewerIndex}
            src={viewerImages[viewerIndex]?.url || viewerImages[viewerIndex]}
            alt="Preview"
            className="max-w-[90vw] max-h-[85vh] rounded-lg object-contain"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next button */}
          {viewerIndex < viewerImages.length - 1 && (
            <motion.button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-4 w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-colors"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <FiChevronRight className="text-xl" />
            </motion.button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
