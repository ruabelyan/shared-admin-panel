import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  avatar?: string;
  sender?: string;
  /** Deep link: navigate to this path when the notification is clicked (e.g. /users/123, /clients/1) */
  link?: string;
}

interface NotificationsState {
  notifications: Notification[];
  filter: 'all' | 'unread' | 'read';
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'info',
    title: 'New user registered',
    message: 'Julia King has created a new account and is awaiting role assignment.',
    read: false,
    timestamp: '2026-03-11T10:30:00',
    sender: 'System',
    link: '/users',
  },
  {
    id: '2',
    type: 'success',
    title: 'Role updated successfully',
    message: 'The "Editor" role permissions have been updated by Admin User.',
    read: false,
    timestamp: '2026-03-11T09:15:00',
    sender: 'Admin User',
    link: '/roles',
  },
  {
    id: '3',
    type: 'warning',
    title: 'Unusual login activity',
    message: 'Multiple failed login attempts detected for bob@example.com from an unrecognized IP address.',
    read: false,
    timestamp: '2026-03-11T08:45:00',
    sender: 'Security',
  },
  {
    id: '4',
    type: 'error',
    title: 'Storage limit approaching',
    message: 'Your organization has used 85% of allocated storage. Consider upgrading your plan.',
    read: true,
    timestamp: '2026-03-10T16:20:00',
    sender: 'System',
    link: '/settings',
  },
  {
    id: '5',
    type: 'info',
    title: 'Scheduled maintenance',
    message: 'System maintenance is scheduled for March 15th, 2:00 AM - 4:00 AM UTC.',
    read: true,
    timestamp: '2026-03-10T14:00:00',
    sender: 'System',
  },
  {
    id: '6',
    type: 'success',
    title: 'Backup completed',
    message: 'Daily database backup completed successfully. All data is secure.',
    read: true,
    timestamp: '2026-03-10T06:00:00',
    sender: 'System',
  },
  {
    id: '7',
    type: 'info',
    title: 'New client created',
    message: 'John Doe was added as a new client. Review and complete onboarding.',
    read: true,
    timestamp: '2026-03-09T17:30:00',
    sender: 'System',
    link: '/clients',
  },
  {
    id: '8',
    type: 'warning',
    title: 'User deactivated',
    message: 'Diana Evans account has been automatically deactivated due to 30 days of inactivity.',
    read: true,
    timestamp: '2026-03-09T12:00:00',
    sender: 'System',
    link: '/users',
  },
  {
    id: '9',
    type: 'success',
    title: 'Permission request approved',
    message: 'Your request for "Manage Settings" permission has been approved by the admin team.',
    read: true,
    timestamp: '2026-03-08T11:00:00',
    sender: 'Admin User',
    link: '/settings',
  },
  {
    id: '10',
    type: 'info',
    title: 'Welcome to the admin panel',
    message: 'Your admin account has been set up. Explore the dashboard to get started.',
    read: true,
    timestamp: '2026-03-01T09:00:00',
    sender: 'System',
    link: '/dashboard',
  },
];

const initialState: NotificationsState = {
  notifications: mockNotifications,
  filter: 'all',
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    markAsRead(state, action: PayloadAction<string>) {
      const n = state.notifications.find(n => n.id === action.payload);
      if (n) n.read = true;
    },
    markAllAsRead(state) {
      state.notifications.forEach(n => { n.read = true; });
    },
    deleteNotification(state, action: PayloadAction<string>) {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearAll(state) {
      state.notifications = [];
    },
    setFilter(state, action: PayloadAction<'all' | 'unread' | 'read'>) {
      state.filter = action.payload;
    },
    /** Push a new notification (for real-time / SSE / WebSocket) */
    pushNotification(state, action: PayloadAction<Omit<Notification, 'id' | 'read' | 'timestamp'> & { id?: string; read?: boolean; timestamp?: string }>) {
      const n = action.payload;
      state.notifications.unshift({
        id: n.id ?? `notif-${Date.now()}`,
        type: n.type,
        title: n.title,
        message: n.message,
        read: n.read ?? false,
        timestamp: n.timestamp ?? new Date().toISOString(),
        avatar: n.avatar,
        sender: n.sender,
        link: n.link,
      });
    },
  },
});

export const { markAsRead, markAllAsRead, deleteNotification, clearAll, setFilter, pushNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
