import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coins, Clock, Bell, Search, Info, CheckCircle, AlertTriangle, AlertCircle, ArrowRight,
  Sun, Moon,
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store';
import { markAsRead } from '../../store/slices/notificationsSlice';
import { toggleTheme } from '../../store/slices/uiSlice';
import { Avatar } from '../../design-system';
import type { NotificationType } from '../../store/slices/notificationsSlice';
import './Navbar.css';

const typeIcons: Record<NotificationType, React.ReactNode> = {
  info: <Info size={14} />,
  success: <CheckCircle size={14} />,
  warning: <AlertTriangle size={14} />,
  error: <AlertCircle size={14} />,
};

const formatTimeAgo = (timestamp: string) => {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const Navbar: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector(state => state.ui.sidebarCollapsed);
  const user = useAppSelector(state => state.auth.user);
  const theme = useAppSelector(state => state.ui.theme);
  const notifications = useAppSelector(state => state.notifications.notifications);
  const unreadCount = notifications.filter(n => !n.read).length;
  const recentNotifications = notifications.slice(0, 5);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close popover on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowNotifPopover(false);
      }
    };
    if (showNotifPopover) {
      document.addEventListener('mousedown', handler);
    }
    return () => document.removeEventListener('mousedown', handler);
  }, [showNotifPopover]);

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleNotifClick = (id: string, read: boolean) => {
    if (!read) dispatch(markAsRead(id));
    setShowNotifPopover(false);
    navigate('/notifications');
  };

  return (
    <motion.header
      className="navbar"
      style={{ left: collapsed ? 68 : 260 }}
      animate={{ left: collapsed ? 68 : 260 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
    >
      <div className="navbar__left">
        <div className="navbar__search">
          <Search size={16} className="navbar__search-icon" />
          <input
            type="text"
            placeholder="Search..."
            className="navbar__search-input"
          />
        </div>
      </div>

      <div className="navbar__right">
        {/* <div className="navbar__widget">
          <Coins size={16} />
          <span className="navbar__widget-value">1,250</span>
          <span className="navbar__widget-label">coins</span>
        </div> */}

        {/* <div className="navbar__divider" /> */}

        <div className="navbar__widget">
          <Clock size={16} />
          <span className="navbar__widget-value">{formatTime(time)}</span>
          <span className="navbar__widget-label">{formatDate(time)}</span>
        </div>

        <div className="navbar__divider" />

        {/* Theme Toggle */}
        <motion.button
          type="button"
          className="navbar__icon-btn"
          onClick={() => dispatch(toggleTheme())}
          whileTap={{ scale: 0.9, rotate: 15 }}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          <AnimatePresence mode="wait">
            {theme === 'light' ? (
              <motion.span
                key="moon"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex' }}
              >
                <Moon size={18} />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex' }}
              >
                <Sun size={18} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Notification Bell + Popover */}
        <div className="navbar__notif-wrapper" ref={popoverRef}>
          <button
            type="button"
            className={`navbar__icon-btn ${showNotifPopover ? 'navbar__icon-btn--active' : ''}`}
            onClick={() => setShowNotifPopover(!showNotifPopover)}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="navbar__notification-dot">
                <span className="navbar__notification-count">{unreadCount}</span>
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifPopover && (
              <motion.div
                className="navbar__notif-popover"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="navbar__notif-header">
                  <h4 className="navbar__notif-title">
                    Notifications
                    {unreadCount > 0 && (
                      <span className="navbar__notif-badge">{unreadCount}</span>
                    )}
                  </h4>
                </div>

                <div className="navbar__notif-list">
                  {recentNotifications.length === 0 ? (
                    <div className="navbar__notif-empty">
                      <Bell size={24} strokeWidth={1.5} />
                      <span>No notifications</span>
                    </div>
                  ) : (
                    recentNotifications.map((notif, i) => (
                      <motion.button
                        key={notif.id}
                        type="button"
                        className={`navbar__notif-item ${!notif.read ? 'navbar__notif-item--unread' : ''}`}
                        onClick={() => handleNotifClick(notif.id, notif.read)}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.15 }}
                      >
                        <div className={`navbar__notif-icon navbar__notif-icon--${notif.type}`}>
                          {typeIcons[notif.type]}
                        </div>
                        <div className="navbar__notif-content">
                          <span className="navbar__notif-item-title">{notif.title}</span>
                          <span className="navbar__notif-item-time">{formatTimeAgo(notif.timestamp)}</span>
                        </div>
                        {!notif.read && <span className="navbar__notif-unread-dot" />}
                      </motion.button>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  className="navbar__notif-footer"
                  onClick={() => { setShowNotifPopover(false); navigate('/notifications'); }}
                >
                  See all notifications
                  <ArrowRight size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link to="/profile" className="navbar__user">
          <Avatar name={user ? `${user.name} ${(user as any).surname || ''}`.trim() : 'Admin User'} size={32} />
          <div className="navbar__user-info">
            <span className="navbar__user-name">{user ? `${user.name} ${(user as any).surname || ''}`.trim() : 'Admin User'}</span>
            <span className="navbar__user-role">{user?.role || 'Administrator'}</span>
          </div>
        </Link>
      </div>
    </motion.header>
  );
};
