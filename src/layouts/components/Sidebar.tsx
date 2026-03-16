import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Shield,
  Bell,
  History,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCircle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { usePermissions } from '../../hooks/usePermissions';
import './Sidebar.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/profile', label: 'My profile', icon: UserCircle },
  { path: '/users', label: 'Users', icon: Users },
  { path: '/clients', label: 'Clients', icon: UserCheck },
  { path: '/roles', label: 'Roles & Permissions', icon: Shield },
  { path: '/history', label: 'History', icon: History },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const collapsed = useAppSelector(state => state.ui.sidebarCollapsed);
  const { canAccessRoute } = usePermissions();

  const visibleNavItems = navItems.filter(item => canAccessRoute(item.path));

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <motion.aside
      className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}
      animate={{ width: collapsed ? 68 : 260 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
    >
      <div className="sidebar__header">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              className="sidebar__logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              Admin Panel
            </motion.span>
          )}
        </AnimatePresence>
        <button
          type="button"
          className="sidebar__toggle"
          onClick={() => dispatch(toggleSidebar())}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="sidebar__nav">
        {visibleNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <item.icon size={20} className="sidebar__link-icon" />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span
                  className="sidebar__link-label"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <button type="button" className="sidebar__link sidebar__logout" onClick={handleLogout}>
          <LogOut size={20} className="sidebar__link-icon" />
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                className="sidebar__link-label"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
};
