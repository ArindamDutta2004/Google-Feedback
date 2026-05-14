import { Navigate, Route, Routes } from 'react-router-dom';
import PublicFeedbackPage from './pages/PublicFeedbackPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicFeedbackPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
