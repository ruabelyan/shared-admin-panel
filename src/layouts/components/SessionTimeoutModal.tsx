import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, LogIn, RefreshCw } from 'lucide-react';
import { Button } from '../../design-system';
import { useSessionTimeout } from '../../hooks/useSessionTimeout';
import './SessionTimeoutModal.css';

export const SessionTimeoutModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    showWarning, showExpired,
    remainingSeconds, minutesExpiredAgo,
    dismiss, extendSession,
  } = useSessionTimeout();

  const handleLoginRedirect = () => {
    dismiss();
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {/* Warning: session about to expire */}
      {showWarning && (
        <motion.div
          key="warning"
          className="session-modal__overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="session-modal session-modal--warning"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="session-modal__icon session-modal__icon--warning">
              <Clock size={32} />
            </div>
            <h2 className="session-modal__title">Session Expiring Soon</h2>
            <p className="session-modal__message">
              Your session will expire in <strong>{remainingSeconds} seconds</strong> due to inactivity.
            </p>
            <div className="session-modal__actions">
              <Button variant="secondary" onClick={handleLoginRedirect}>
                Log Out
              </Button>
              <Button variant="primary" icon={<RefreshCw size={14} />} onClick={extendSession}>
                Stay Signed In
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Expired: session has ended */}
      {showExpired && (
        <motion.div
          key="expired"
          className="session-modal__overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="session-modal session-modal--expired"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="session-modal__icon session-modal__icon--expired">
              <Clock size={32} />
            </div>
            <h2 className="session-modal__title">Session Expired</h2>
            <p className="session-modal__message">
              You were logged out for your security. Your session ended <strong>{minutesExpiredAgo} minute{minutesExpiredAgo !== 1 ? 's' : ''}</strong> ago due to inactivity.
            </p>
            <p className="session-modal__message session-modal__message--sub">
              Please log in again to continue.
            </p>
            <div className="session-modal__actions">
              <Button variant="primary" icon={<LogIn size={14} />} onClick={handleLoginRedirect}>
                Go to Login
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
