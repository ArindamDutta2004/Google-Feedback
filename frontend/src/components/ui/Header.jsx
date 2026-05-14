import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSun, FiMoon, FiSearch, FiMessageSquare, FiX } from 'react-icons/fi';
import { useAppStore } from '../../store/useAppStore';

export default function Header({ stats }) {
  const { isDarkMode, toggleDarkMode, openSubmitModal, searchQuery, setSearchQuery } = useAppStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(localSearch), 400);
    return () => clearTimeout(timer);
  }, [localSearch, setSearchQuery]);

  const bg = isDarkMode ? 'rgba(30, 30, 30, 0.92)' : 'rgba(255, 255, 255, 0.92)';
  const border = isDarkMode ? '#3c3c3c' : '#e0e0e0';
  const textPrimary = isDarkMode ? '#e8eaed' : '#191c1d';
  const textSecondary = isDarkMode ? '#9aa0a6' : '#414754';

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl"
      style={{ backgroundColor: bg, borderBottom: `1px solid ${border}` }}
    >
      <div className="app-container navbar-shell">
        <motion.div
          className="navbar-brand cursor-pointer shrink-0"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div
            className="flex items-center justify-center"
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
            }}
          >
            <FiMessageSquare className="text-white" style={{ fontSize: 19 }} />
          </div>
          <div className="hidden sm:block">
            <h1 style={{ fontSize: 16, fontWeight: 600, lineHeight: '20px', color: textPrimary, letterSpacing: '-0.01em' }}>
              FeedbackHub
            </h1>
            <p style={{ fontSize: 11, lineHeight: '14px', color: textSecondary, marginTop: 4 }}>
              {stats?.totalFeedbacks || 0} reviews | {stats?.averageRating || '0.0'} avg
            </p>
          </div>
        </motion.div>

        <div className="navbar-actions">
          <AnimatePresence mode="wait">
            {isSearchOpen ? (
              <motion.div
                key="search-bar"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 'clamp(160px, 34vw, 252px)', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="navbar-search relative"
              >
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search feedback..."
                  autoFocus
                  className="w-full outline-none transition-colors"
                  style={{
                    padding: '10px 36px 10px 40px',
                    fontSize: 13,
                    borderRadius: 9999,
                    backgroundColor: isDarkMode ? '#2d2d2d' : '#f1f3f4',
                    border: `1px solid ${isDarkMode ? '#5f6368' : '#dadce0'}`,
                    color: textPrimary,
                  }}
                />
                <FiSearch className="absolute top-1/2 -translate-y-1/2" style={{ left: 14, fontSize: 14, color: textSecondary }} />
                <button
                  onClick={() => {
                    setIsSearchOpen(false);
                    setLocalSearch('');
                    setSearchQuery('');
                  }}
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{ right: 10 }}
                >
                  <FiX style={{ fontSize: 14, color: textSecondary }} />
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="search-icon"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center justify-center rounded-full transition-colors"
                style={{ width: 44, height: 44, color: textSecondary }}
                whileHover={{ backgroundColor: isDarkMode ? '#3c3c3c' : '#f1f3f4' }}
                whileTap={{ scale: 0.92 }}
                aria-label="Search"
              >
                <FiSearch style={{ fontSize: 18 }} />
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            onClick={toggleDarkMode}
            className="flex items-center justify-center rounded-full transition-colors"
            style={{ width: 44, height: 44, color: isDarkMode ? '#fbbc04' : textSecondary }}
            whileHover={{ backgroundColor: isDarkMode ? '#3c3c3c' : '#f1f3f4' }}
            whileTap={{ scale: 0.92 }}
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? <FiSun style={{ fontSize: 18 }} /> : <FiMoon style={{ fontSize: 18 }} />}
          </motion.button>

          <motion.button
            onClick={openSubmitModal}
            className="hidden sm:flex items-center text-white"
            style={{
              gap: 10,
              padding: '12px 22px',
              borderRadius: 9999,
              fontSize: 13,
              fontWeight: 500,
              background: 'linear-gradient(135deg, #4285f4, #1a73e8)',
            }}
            whileHover={{ scale: 1.03, boxShadow: '0 4px 16px rgba(26,115,232,0.35)' }}
            whileTap={{ scale: 0.97 }}
          >
            <FiMessageSquare style={{ fontSize: 15 }} />
            Write a Review
          </motion.button>
        </div>
      </div>
    </header>
  );
}
