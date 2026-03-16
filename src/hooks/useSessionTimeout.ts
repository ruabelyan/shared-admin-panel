import { useEffect, useRef, useCallback, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';
import { getLastApiCallTime } from '../services/api';
import { getRememberMe } from '../utils/userPreferences';

const DEFAULT_TIMEOUT_MINUTES = 10;
const STORAGE_KEY = 'sessionTimeoutMinutes';
const REMEMBER_ME_MAX_MINUTES = 120; // cap extended session at 2 hours

export const getSessionTimeoutMinutes = (): number => {
  const stored = localStorage.getItem(STORAGE_KEY);
  const val = stored ? Number(stored) : DEFAULT_TIMEOUT_MINUTES;
  const base = val >= 1 && val <= 1440 ? val : DEFAULT_TIMEOUT_MINUTES;
  if (getRememberMe()) {
    return Math.min(base * 2, REMEMBER_ME_MAX_MINUTES);
  }
  return base;
};

export const setSessionTimeoutMinutes = (minutes: number) => {
  localStorage.setItem(STORAGE_KEY, String(minutes));
};

const CHECK_INTERVAL_MS = 10 * 1000;        // check every 10 seconds
const WARNING_BEFORE_MS = 60 * 1000;         // show warning 1 min before expiry

export interface SessionTimeoutState {
  showWarning: boolean;
  showExpired: boolean;
  remainingSeconds: number;
  minutesExpiredAgo: number;
  dismiss: () => void;
  extendSession: () => void;
}

export const useSessionTimeout = (): SessionTimeoutState => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  const lastMouseMove = useRef(Date.now());
  const [showWarning, setShowWarning] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [minutesExpiredAgo, setMinutesExpiredAgo] = useState(0);

  // Track mouse movement
  useEffect(() => {
    if (!isAuthenticated) return;

    const handler = () => {
      lastMouseMove.current = Date.now();
    };

    window.addEventListener('mousemove', handler);
    window.addEventListener('mousedown', handler);
    window.addEventListener('keydown', handler);
    window.addEventListener('touchstart', handler);
    window.addEventListener('scroll', handler);

    return () => {
      window.removeEventListener('mousemove', handler);
      window.removeEventListener('mousedown', handler);
      window.removeEventListener('keydown', handler);
      window.removeEventListener('touchstart', handler);
      window.removeEventListener('scroll', handler);
    };
  }, [isAuthenticated]);

  // Check idle state periodically
  useEffect(() => {
    if (!isAuthenticated) {
      setShowWarning(false);
      setShowExpired(false);
      return;
    }

    const check = () => {
      const now = Date.now();
      // Last activity = most recent of: mouse move OR api call
      const lastActivity = Math.max(lastMouseMove.current, getLastApiCallTime());
      const idleMs = now - lastActivity;
      const timeoutMs = getSessionTimeoutMinutes() * 60 * 1000;
      const remaining = timeoutMs - idleMs;

      if (remaining <= 0) {
        // Session expired
        setShowWarning(false);
        setShowExpired(true);
        const expiredMinutes = Math.ceil(Math.abs(remaining) / 60000);
        setMinutesExpiredAgo(expiredMinutes);
      } else if (remaining <= WARNING_BEFORE_MS) {
        // About to expire — show warning
        setShowExpired(false);
        setShowWarning(true);
        setRemainingSeconds(Math.ceil(remaining / 1000));
      } else {
        setShowWarning(false);
        setShowExpired(false);
      }
    };

    const interval = setInterval(check, CHECK_INTERVAL_MS);
    check(); // run immediately

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const extendSession = useCallback(() => {
    lastMouseMove.current = Date.now();
    setShowWarning(false);
    setShowExpired(false);
  }, []);

  const dismiss = useCallback(() => {
    dispatch(logout());
    setShowExpired(false);
    setShowWarning(false);
  }, [dispatch]);

  return {
    showWarning,
    showExpired,
    remainingSeconds,
    minutesExpiredAgo,
    dismiss,
    extendSession,
  };
};
