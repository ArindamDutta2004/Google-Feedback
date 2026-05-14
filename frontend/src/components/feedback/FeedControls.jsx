import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { useAppStore } from '../../store/useAppStore';

const sortOptions = [
  { value: 'latest', label: 'Latest' },
  { value: 'highest', label: 'Highest Rated' },
  { value: 'helpful', label: 'Most Helpful' },
];

export default function FeedControls() {
  const { isDarkMode, sortBy, setSortBy, filterRating, setFilterRating, resetFilters } = useAppStore();
  const textSecondary = isDarkMode ? '#9aa0a6' : '#414754';
  const border = isDarkMode ? '#3c3c3c' : '#dadce0';
  const panelBg = isDarkMode ? '#1e1e1e' : '#ffffff';
  const hasFilters = filterRating !== null;

  const pillBase = {
    fontSize: 12,
    fontWeight: 500,
    padding: '8px 14px',
    borderRadius: 9999,
    cursor: 'pointer',
    background: 'none',
    flexShrink: 0,
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface-card surface-card--compact"
      style={{
        backgroundColor: panelBg,
        borderColor: border,
        boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <div className="control-strip overflow-x-auto hide-scrollbar">
        {sortOptions.map((opt) => (
          <motion.button
            key={opt.value}
            onClick={() => setSortBy(opt.value)}
            className="transition-all"
            style={{
              ...pillBase,
              backgroundColor: sortBy === opt.value ? (isDarkMode ? '#1a73e820' : '#e8f0fe') : 'transparent',
              border: `1px solid ${sortBy === opt.value ? '#1a73e8' : border}`,
              color: sortBy === opt.value ? '#1a73e8' : textSecondary,
            }}
            whileTap={{ scale: 0.95 }}
          >
            {opt.label}
          </motion.button>
        ))}

        <div style={{ width: 1, height: 24, backgroundColor: border, flexShrink: 0, marginInline: 2 }} />

        {[5, 4, 3, 2, 1].map((r) => (
          <motion.button
            key={r}
            onClick={() => setFilterRating(filterRating === r ? null : r)}
            className="flex items-center transition-all"
            style={{
              ...pillBase,
              gap: 4,
              backgroundColor: filterRating === r ? (isDarkMode ? '#fbbc0420' : '#fef7e0') : 'transparent',
              border: `1px solid ${filterRating === r ? '#fbbc04' : border}`,
              color: filterRating === r ? '#f9a825' : textSecondary,
            }}
            whileTap={{ scale: 0.95 }}
          >
            {r}
            <svg width={11} height={11} viewBox="0 0 24 24" fill={filterRating === r ? '#fbbc04' : '#c1c6d6'}>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </motion.button>
        ))}

        {hasFilters && (
          <motion.button
            onClick={resetFilters}
            className="flex items-center"
            style={{
              ...pillBase,
              gap: 4,
              color: '#ea4335',
              border: 'none',
            }}
            whileTap={{ scale: 0.95 }}
          >
            <FiX style={{ fontSize: 12 }} /> Clear
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
