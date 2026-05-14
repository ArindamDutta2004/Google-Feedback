import { motion } from 'framer-motion';
import { StarDisplay } from '../ui/StarRating';
import { useAppStore } from '../../store/useAppStore';

export default function StatsCard({ stats }) {
  const { isDarkMode } = useAppStore();

  if (!stats || stats.totalFeedbacks === 0) return null;

  const cardBg = isDarkMode ? '#1e1e1e' : '#ffffff';
  const border = isDarkMode ? '#3c3c3c' : '#e0e0e0';
  const textPrimary = isDarkMode ? '#e8eaed' : '#191c1d';
  const textSecondary = isDarkMode ? '#9aa0a6' : '#414754';
  const barBg = isDarkMode ? '#3c3c3c' : '#edeeef';

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface-card"
      style={{
        backgroundColor: cardBg,
        borderColor: border,
        boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <div className="stats-layout">
        <div className="stats-summary">
          <div style={{ fontSize: 36, fontWeight: 700, color: textPrimary, lineHeight: '40px', letterSpacing: '-0.02em' }}>
            {stats.averageRating}
          </div>
          <StarDisplay rating={Math.round(stats.averageRating)} size={14} />
          <p style={{ fontSize: 12, color: textSecondary }}>
            {stats.totalFeedbacks} review{stats.totalFeedbacks !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="stats-bars">
          {[5, 4, 3, 2, 1].map((r) => {
            const item = stats.ratingDistribution?.find((d) => d.rating === r);
            const count = item?.count || 0;
            const pct = stats.totalFeedbacks > 0 ? (count / stats.totalFeedbacks) * 100 : 0;

            return (
              <div key={r} className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 12, width: 12, textAlign: 'right', color: textSecondary }}>{r}</span>
                <svg width={10} height={10} viewBox="0 0 24 24" fill="#fbbc04">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <div style={{ flex: 1, height: 8, borderRadius: 9999, overflow: 'hidden', backgroundColor: barBg }}>
                  <motion.div
                    style={{ height: '100%', borderRadius: 9999, backgroundColor: '#1a73e8' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, delay: 0.1 * (5 - r) }}
                  />
                </div>
                <span style={{ fontSize: 11, width: 20, textAlign: 'right', color: textSecondary }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
