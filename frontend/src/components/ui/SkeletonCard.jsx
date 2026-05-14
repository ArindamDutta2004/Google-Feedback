import { useAppStore } from '../../store/useAppStore';

export default function SkeletonCard() {
  const { isDarkMode } = useAppStore();

  return (
    <div
      className="surface-card feedback-card border transition-colors"
      style={{
        backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
        borderColor: isDarkMode ? '#3c3c3c' : '#e8eaed',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-28 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
      </div>

      {/* Stars */}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton w-4 h-4 rounded" />
        ))}
      </div>

      {/* Text */}
      <div className="space-y-2">
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-5/6 rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
      </div>

      {/* Tags */}
      <div className="flex gap-2">
        <div className="skeleton h-6 w-16 rounded-full" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>

      {/* Footer */}
      <div className="flex justify-between pt-2">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-7 w-20 rounded-full" />
      </div>
    </div>
  );
}
