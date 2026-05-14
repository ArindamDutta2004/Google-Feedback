import { useState } from 'react';
import { motion } from 'framer-motion';

const starLabels = ['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'];

export default function StarRating({ value = 0, onChange, size = 28, interactive = true, showLabel = false }) {
  const [hoverValue, setHoverValue] = useState(0);
  const displayValue = hoverValue || value;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <div className="flex flex-wrap justify-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => interactive && setHoverValue(star)}
            onMouseLeave={() => interactive && setHoverValue(0)}
            className="relative p-0.5 rounded-full transition-colors"
            style={{ cursor: interactive ? 'pointer' : 'default' }}
            whileHover={interactive ? { scale: 1.2 } : {}}
            whileTap={interactive ? { scale: 0.85 } : {}}
          >
            <motion.div
              animate={{
                scale: star <= displayValue ? 1 : 0.9,
                rotate: star <= displayValue && interactive ? [0, -15, 15, 0] : 0,
              }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 300 }}
            >
              {star <= displayValue ? (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="#fbbc04" stroke="none">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ) : (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#dadce0" strokeWidth="1.5">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              )}
            </motion.div>
          </motion.button>
        ))}
      </div>
      {showLabel && displayValue > 0 && (
        <motion.span
          key={displayValue}
          initial={{ opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0 }}
          className="basis-full text-center text-sm font-medium sm:basis-auto sm:text-left"
          style={{ color: '#fbbc04', fontFamily: "'Google Sans', sans-serif", lineHeight: 1.3 }}
        >
          {starLabels[displayValue]}
        </motion.span>
      )}
    </div>
  );
}

// Compact star display for cards
export function StarDisplay({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} width={size} height={size} viewBox="0 0 24 24"
          fill={star <= rating ? '#fbbc04' : '#dadce0'}
          stroke="none"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}
