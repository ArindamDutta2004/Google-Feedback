import { create } from 'zustand';

const getAdminAccessKey = () => localStorage.getItem('feedbackhub_admin_access_key') || '';

export const useAppStore = create((set, get) => ({
  isDarkMode: localStorage.getItem('feedbackhub_theme') === 'dark',
  toggleDarkMode: () => {
    const newMode = !get().isDarkMode;
    localStorage.setItem('feedbackhub_theme', newMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newMode);
    set({ isDarkMode: newMode });
  },

  adminAccessKey: getAdminAccessKey(),
  setAdminAccessKey: (value) => {
    const key = value.trim();
    if (key) {
      localStorage.setItem('feedbackhub_admin_access_key', key);
    } else {
      localStorage.removeItem('feedbackhub_admin_access_key');
    }
    set({ adminAccessKey: key });
  },
  clearAdminAccessKey: () => {
    localStorage.removeItem('feedbackhub_admin_access_key');
    set({ adminAccessKey: '' });
  },
}));
