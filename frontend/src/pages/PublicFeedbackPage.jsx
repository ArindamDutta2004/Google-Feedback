import { useMemo } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/ui/Header';
import FloatingActionButton from '../components/ui/FloatingActionButton';
import ImageViewer from '../components/ui/ImageViewer';
import StatsCard from '../components/feedback/StatsCard';
import FeedControls from '../components/feedback/FeedControls';
import FeedbackFeed from '../components/feedback/FeedbackFeed';
import SubmitModal from '../components/feedback/SubmitModal';
import { useFeedbacks } from '../hooks/useApi';
import { useAppStore } from '../store/useAppStore';

export default function PublicFeedbackPage() {
  const { isDarkMode } = useAppStore();
  const { data } = useFeedbacks();
  const stats = data?.pages?.[0]?.stats;

  const gradients = useMemo(
    () => [
      { color: '#4285f4', top: '10%', left: '-5%', delay: 0 },
      { color: '#34a853', top: '60%', right: '-10%', delay: 2 },
      { color: '#fbbc04', bottom: '10%', left: '20%', delay: 4 },
    ],
    [],
  );

  return (
    <div
      className="app-shell min-h-screen relative transition-colors duration-300"
      style={{ backgroundColor: isDarkMode ? '#121212' : '#f8f9fa' }}
    >
      {gradients.map((g, i) => (
        <div
          key={i}
          className="floating-gradient"
          style={{
            backgroundColor: g.color,
            top: g.top,
            left: g.left,
            right: g.right,
            bottom: g.bottom,
            animationDelay: `${g.delay}s`,
          }}
        />
      ))}

      <Header stats={stats} />

      <main className="app-container app-main relative z-10">
        <div className="section-stack">
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="hero-block"
          >
            <h2
              style={{
                fontSize: 24,
                fontWeight: 600,
                lineHeight: '32px',
                letterSpacing: '-0.01em',
                color: isDarkMode ? '#e8eaed' : '#191c1d',
              }}
            >
              What People Are Saying
            </h2>
            <p
              className="hero-copy"
              style={{ fontSize: 14, lineHeight: '20px', color: isDarkMode ? '#9aa0a6' : '#414754' }}
            >
              Real feedback from real users. Your voice matters.
            </p>
          </motion.section>

          <StatsCard stats={stats} />
          <FeedControls />
          <FeedbackFeed />
        </div>
      </main>

      <SubmitModal />
      <FloatingActionButton />
      <ImageViewer />
    </div>
  );
}
