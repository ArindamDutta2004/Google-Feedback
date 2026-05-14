import { motion } from 'framer-motion';
import { FiEdit3 } from 'react-icons/fi';
import { useAppStore } from '../../store/useAppStore';

export default function FloatingActionButton() {
  const { openSubmitModal } = useAppStore();

  return (
    <motion.button
      onClick={openSubmitModal}
      className="fixed bottom-5 right-5 sm:hidden w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl z-50"
      style={{ background: 'linear-gradient(135deg, #4285f4, #1a73e8)' }}
      whileHover={{ scale: 1.1, boxShadow: '0 8px 24px rgba(26, 115, 232, 0.5)' }}
      whileTap={{ scale: 0.9 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, type: 'spring' }}
      aria-label="Write a review"
    >
      <FiEdit3 className="text-xl" />
    </motion.button>
  );
}
