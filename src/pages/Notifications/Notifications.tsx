import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, BellOff, CheckCheck, Trash2, Info, CheckCircle, AlertTriangle, AlertCircle, X, Zap,
} from 'lucide-react';
import { Button, Card, Badge, SelectButtons, ConfirmDialog, Breadcrumbs } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  markAsRead, markAllAsRead, deleteNotification, clearAll, setFilter, pushNotification,
  Notification, NotificationType,
} from '../../store/slices/notificationsSlice';
import { addToast } from '../../store/slices/uiSlice';
import './Notifications.css';

const typeIcons: Record<NotificationType, React.ReactNode> = {
  info: <Info size={18} />,
  success: <CheckCircle size={18} />,
  warning: <AlertTriangle size={18} />,
  error: <AlertCircle size={18} />,
};

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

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

const NotificationItem: React.FC<{
  notification: Notification;
  onRead: () => void;
  onDelete: () => void;
  onNavigate?: (link: string) => void;
}> = ({ notification, onRead, onDelete, onNavigate }) => {
  const handleClick = () => {
    if (notification.link) {
      onNavigate?.(notification.link);
      if (!notification.read) onRead();
    } else if (!notification.read) {
      onRead();
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 50, height: 0, marginBottom: 0, padding: 0 }}
      transition={{ duration: 0.2 }}
      className={`notif-item notif-item--${notification.type} ${!notification.read ? 'notif-item--unread' : ''} ${notification.link ? 'notif-item--clickable' : ''}`}
      onClick={handleClick}
    >
      <div className={`notif-item__icon notif-item__icon--${notification.type}`}>
        {typeIcons[notification.type]}
      </div>
      <div className="notif-item__content">
        <div className="notif-item__header">
          <h4 className="notif-item__title">{notification.title}</h4>
          <div className="notif-item__meta">
            <span className="notif-item__time">{formatTimeAgo(notification.timestamp)}</span>
            {!notification.read && <span className="notif-item__dot" />}
          </div>
        </div>
        <p className="notif-item__message">{notification.message}</p>
        <div className="notif-item__footer">
          {notification.sender && (
            <span className="notif-item__sender">From {notification.sender}</span>
          )}
          {notification.link && (
            <span className="notif-item__link-hint">Click to open</span>
          )}
        </div>
      </div>
      <div className="notif-item__actions">
        {!notification.read && (
          <button
            type="button"
            className="notif-item__action-btn"
            title="Mark as read"
            onClick={(e) => { e.stopPropagation(); onRead(); }}
          >
            <CheckCheck size={14} />
          </button>
        )}
        <button
          type="button"
          className="notif-item__action-btn notif-item__action-btn--delete"
          title="Delete"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
};

export const Notifications: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { notifications, filter } = useAppSelector(s => s.notifications);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter(n => !n.read).length,
    [notifications]
  );

  const filtered = useMemo(() => {
    switch (filter) {
      case 'unread': return notifications.filter(n => !n.read);
      case 'read': return notifications.filter(n => n.read);
      default: return notifications;
    }
  }, [notifications, filter]);

  const handleMarkAllRead = () => {
    dispatch(markAllAsRead());
    dispatch(addToast({ type: 'success', message: 'All notifications marked as read' }));
  };

  const handleClearAll = () => {
    dispatch(clearAll());
    setShowClearConfirm(false);
    dispatch(addToast({ type: 'success', message: 'All notifications cleared' }));
  };

  const handleSimulatePush = () => {
    dispatch(pushNotification({
      type: 'info',
      title: 'New notification (simulated)',
      message: 'This notification was pushed in real time. When the backend supports WebSocket or SSE, new notifications will appear here automatically.',
      sender: 'System',
      link: '/notifications',
    }));
    dispatch(addToast({ type: 'info', message: 'Simulated notification added' }));
  };

  return (
    <div className="notifications-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Notifications' }]} />
      <div className="notifications-page__header">
        <div>
          <motion.h1
            className="notifications-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Notifications
          </motion.h1>
          <p className="notifications-page__subtitle">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="notifications-page__actions">
          <Button
            variant="primary"
            size="sm"
            icon={<CheckCheck size={14} />}
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            title="Mark all as read"
          >
            Mark all as read
          </Button>
          <Button
            variant="default"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={() => setShowClearConfirm(true)}
            disabled={notifications.length === 0}
            title="Clear all notifications"
          >
            Clear all
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Zap size={14} />}
            onClick={handleSimulatePush}
            title="Simulate real-time push (demo)"
          >
            Simulate push
          </Button>
        </div>
      </div>

      <div className="notifications-page__toolbar">
        <SelectButtons
          options={filterOptions}
          value={filter}
          onChange={(v) => dispatch(setFilter(v as any))}
          size="sm"
        />
        {unreadCount > 0 && (
          <Badge variant="danger">{unreadCount} new</Badge>
        )}
      </div>

      <Card padding="none" className="notifications-page__list">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              className="notifications-page__empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key="empty"
            >
              <BellOff size={48} strokeWidth={1} />
              <h3>No notifications</h3>
              <p>
                {filter === 'unread'
                  ? "You've read all your notifications."
                  : filter === 'read'
                  ? 'No read notifications yet.'
                  : "You're all caught up! No notifications to show."}
              </p>
            </motion.div>
          ) : (
            filtered.map(notification => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={() => dispatch(markAsRead(notification.id))}
                onDelete={() => dispatch(deleteNotification(notification.id))}
                onNavigate={(link) => navigate(link)}
              />
            ))
          )}
        </AnimatePresence>
      </Card>

      <ConfirmDialog
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearAll}
        title="Clear all notifications"
        message="Are you sure you want to clear all notifications? This cannot be undone."
        confirmText="Clear all"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
