import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { SessionTimeoutModal } from './components/SessionTimeoutModal';
import { CommandPalette } from '../components/CommandPalette';
import { ToastContainer } from '../design-system';
import { useAppSelector, useAppDispatch } from '../store';
import { removeToast } from '../store/slices/uiSlice';
import { pushRecentPath } from '../utils/recentPaths';
import './MainLayout.css';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const collapsed = useAppSelector(state => state.ui.sidebarCollapsed);
  const toasts = useAppSelector(state => state.ui.toasts);
  const dispatch = useAppDispatch();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    pushRecentPath(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Sidebar />
      <Navbar />
      <motion.main
        id="main-content"
        className="layout__content"
        animate={{ marginLeft: collapsed ? 68 : 260 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        tabIndex={-1}
      >
        <Outlet />
      </motion.main>
      <ToastContainer toasts={toasts} onDismiss={(id) => dispatch(removeToast(id))} />
      <SessionTimeoutModal />
      <CommandPalette isOpen={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />
    </div>
  );
};
