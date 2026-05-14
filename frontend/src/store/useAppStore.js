import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

// Generate a persistent session ID for anonymous reactions
const getSessionId = () => {
  let sessionId = localStorage.getItem('feedbackhub_session');
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem('feedbackhub_session', sessionId);
  }
  return sessionId;
};

export const useAppStore = create((set, get) => ({
  // Theme
  isDarkMode: localStorage.getItem('feedbackhub_theme') === 'dark',
  toggleDarkMode: () => {
    const newMode = !get().isDarkMode;
    localStorage.setItem('feedbackhub_theme', newMode ? 'dark' : 'light');
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ isDarkMode: newMode });
  },

  // Session
  sessionId: getSessionId(),

  // Modal
  isSubmitModalOpen: false,
  openSubmitModal: () => set({ isSubmitModalOpen: true }),
  closeSubmitModal: () => set({ isSubmitModalOpen: false }),

  // Feed controls
  sortBy: 'latest',
  filterRating: null,
  filterTag: null,
  searchQuery: '',
  setSortBy: (sort) => set({ sortBy: sort }),
  setFilterRating: (rating) => set({ filterRating: rating }),
  setFilterTag: (tag) => set({ filterTag: tag }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  resetFilters: () => set({ sortBy: 'latest', filterRating: null, filterTag: null, searchQuery: '' }),

  // Image viewer
  viewerImages: [],
  viewerIndex: 0,
  isViewerOpen: false,
  openViewer: (images, index = 0) => set({ viewerImages: images, viewerIndex: index, isViewerOpen: true }),
  closeViewer: () => set({ isViewerOpen: false, viewerImages: [], viewerIndex: 0 }),
}));
