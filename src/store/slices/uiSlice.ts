import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ToastItem, ToastType } from '../../design-system/components/Toast/Toast';

export type Theme = 'light' | 'dark';

const getInitialTheme = (): Theme => {
  const stored = localStorage.getItem('theme');
  if (stored === 'dark' || stored === 'light') return stored;
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
};

interface UIState {
  sidebarCollapsed: boolean;
  toasts: ToastItem[];
  theme: Theme;
}

const initialTheme = getInitialTheme();
document.documentElement.setAttribute('data-theme', initialTheme);

const initialState: UIState = {
  sidebarCollapsed: false,
  toasts: [],
  theme: initialTheme,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    addToast(state, action: PayloadAction<{ type: ToastType; message: string }>) {
      state.toasts.push({
        id: Date.now().toString(),
        type: action.payload.type,
        message: action.payload.message,
      });
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('theme', state.theme);
    },
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('theme', state.theme);
    },
  },
});

export const { toggleSidebar, setSidebarCollapsed, addToast, removeToast, toggleTheme, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
