import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  FolderOpen,
  UserCircle,
  History,
  BarChart3,
  Bell,
  Settings,
  Search,
} from 'lucide-react';
import { getRecentPaths } from '../../utils/recentPaths';
import './CommandPalette.css';

export type CommandItem = {
  id: string;
  label: string;
  keywords?: string[];
  icon: React.ReactNode;
  href?: string;
  action?: 'addUser' | 'addClient';
};

const NAV_ITEMS: CommandItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={18} />, keywords: ['home'] },
  { id: 'profile', label: 'My profile', href: '/profile', icon: <UserCircle size={18} />, keywords: ['account', 'me'] },
  { id: 'users', label: 'Users', href: '/users', icon: <Users size={18} /> },
  { id: 'clients', label: 'Clients', href: '/clients', icon: <FolderOpen size={18} />, keywords: ['customers'] },
  { id: 'history', label: 'History', href: '/history', icon: <History size={18} /> },
  { id: 'reports', label: 'Reports', href: '/reports', icon: <BarChart3 size={18} /> },
  { id: 'notifications', label: 'Notifications', href: '/notifications', icon: <Bell size={18} /> },
  { id: 'settings', label: 'Settings', href: '/settings', icon: <Settings size={18} /> },
];

const ACTION_ITEMS: CommandItem[] = [
  { id: 'add-user', label: 'Add user', action: 'addUser', icon: <UserPlus size={18} />, keywords: ['new user', 'create'] },
  { id: 'add-client', label: 'Add client', action: 'addClient', icon: <UserCircle size={18} />, keywords: ['new client', 'create'] },
];

const ALL_ITEMS = [...NAV_ITEMS, ...ACTION_ITEMS];

function matchItem(item: CommandItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (item.label.toLowerCase().includes(q)) return true;
  if (item.keywords?.some(k => k.includes(q))) return true;
  return false;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const recentPaths = useMemo(() => getRecentPaths(), [isOpen]); // refresh when palette opens
  const recentItems = useMemo(
    () => recentPaths.map(path => NAV_ITEMS.find(n => n.href === path)).filter(Boolean) as CommandItem[],
    [recentPaths]
  );

  const navFiltered = useMemo(
    () => ALL_ITEMS.filter(i => NAV_ITEMS.some(n => n.id === i.id) && matchItem(i, query)),
    [query]
  );
  const actionFiltered = useMemo(
    () => ALL_ITEMS.filter(i => ACTION_ITEMS.some(a => a.id === i.id) && matchItem(i, query)),
    [query]
  );
  const recentFiltered = useMemo(
    () => (query.trim() ? recentItems.filter(i => matchItem(i, query)) : recentItems),
    [query, recentItems]
  );
  const navWithoutRecent = useMemo(
    () => navFiltered.filter(n => !recentPaths.includes(n.href ?? '')),
    [navFiltered, recentPaths]
  );

  const flatList = useMemo(() => {
    if (query.trim()) return [...navFiltered, ...actionFiltered];
    return [...recentFiltered, ...navWithoutRecent, ...actionFiltered];
  }, [query, recentFiltered, navWithoutRecent, navFiltered, actionFiltered]);

  const runItem = useCallback((item: CommandItem) => {
    if (!item) return;
    if (item.href) {
      navigate(item.href);
      onClose();
      return;
    }
    if (item.action === 'addUser') {
      navigate('/users?add=1');
      onClose();
      return;
    }
    if (item.action === 'addClient') {
      navigate('/clients?add=1');
      onClose();
      return;
    }
  }, [navigate, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => (i + 1) % flatList.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => (i - 1 + flatList.length) % flatList.length);
        return;
      }
      if (e.key === 'Enter' && flatList[selectedIndex]) {
        e.preventDefault();
        runItem(flatList[selectedIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, flatList, selectedIndex, runItem]);

  // Scroll selected into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="command-palette-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="command-palette"
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          transition={{ type: 'spring', duration: 0.25 }}
          onClick={e => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div className="command-palette__search">
            <Search size={18} className="command-palette__search-icon" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search or run a command..."
              className="command-palette__input"
              aria-autocomplete="list"
              aria-controls="command-palette-list"
              aria-activedescendant={
                flatList[selectedIndex]
                  ? (recentFiltered.includes(flatList[selectedIndex])
                      ? `cmd-recent-${flatList[selectedIndex].id}`
                      : `cmd-${flatList[selectedIndex].id}`)
                  : undefined
              }
            />
            <kbd className="command-palette__kbd">Esc</kbd>
          </div>
          <div
            id="command-palette-list"
            ref={listRef}
            className="command-palette__list"
            role="listbox"
          >
            {recentFiltered.length > 0 && (
              <div className="command-palette__group">
                <div className="command-palette__group-title">Recent</div>
                {recentFiltered.map((item) => {
                  const globalIndex = flatList.indexOf(item);
                  const selected = globalIndex === selectedIndex;
                  return (
                    <button
                      key={`recent-${item.id}`}
                      type="button"
                      role="option"
                      id={`cmd-recent-${item.id}`}
                      data-index={globalIndex}
                      aria-selected={selected}
                      className={`command-palette__item ${selected ? 'command-palette__item--selected' : ''}`}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      onClick={() => runItem(item)}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {navWithoutRecent.length > 0 && (
              <div className="command-palette__group">
                <div className="command-palette__group-title">Navigate</div>
                {navWithoutRecent.map((item) => {
                  const globalIndex = flatList.indexOf(item);
                  const selected = globalIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      id={`cmd-${item.id}`}
                      data-index={globalIndex}
                      aria-selected={selected}
                      className={`command-palette__item ${selected ? 'command-palette__item--selected' : ''}`}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      onClick={() => runItem(item)}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {actionFiltered.length > 0 && (
              <div className="command-palette__group">
                <div className="command-palette__group-title">Actions</div>
                {actionFiltered.map((item) => {
                  const globalIndex = flatList.indexOf(item);
                  const selected = globalIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      id={`cmd-${item.id}`}
                      data-index={globalIndex}
                      aria-selected={selected}
                      className={`command-palette__item ${selected ? 'command-palette__item--selected' : ''}`}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      onClick={() => runItem(item)}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {flatList.length === 0 && (
              <div className="command-palette__empty">No results</div>
            )}
          </div>
          <div className="command-palette__footer">
            <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
            <span><kbd>↵</kbd> Select</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
