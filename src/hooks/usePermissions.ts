import { useMemo } from 'react';
import { useAppSelector } from '../store';

// ── Route-level permission map per role ─────────────────────
// Maps each role name (from API) to the routes & actions it can access.
// Role names are case-insensitive.

export type PermissionKey =
  | 'dashboard.view'
  | 'users.view' | 'users.create' | 'users.edit' | 'users.delete'
  | 'clients.view' | 'clients.create' | 'clients.edit' | 'clients.delete'
  | 'roles.view' | 'roles.create' | 'roles.edit' | 'roles.delete'
  | 'history.view'
  | 'reports.view'
  | 'notifications.view'
  | 'settings.manage';

const ALL_PERMISSIONS: PermissionKey[] = [
  'dashboard.view',
  'users.view', 'users.create', 'users.edit', 'users.delete',
  'clients.view', 'clients.create', 'clients.edit', 'clients.delete',
  'roles.view', 'roles.create', 'roles.edit', 'roles.delete',
  'history.view',
  'reports.view',
  'notifications.view',
  'settings.manage',
];

const OPERATOR_PERMISSIONS: PermissionKey[] = [
  'dashboard.view',
  'clients.view', 'clients.create', 'clients.edit',
  'history.view',
  'reports.view',
  'notifications.view',
];

const ROLE_PERMISSIONS: Record<string, PermissionKey[]> = {
  superadmin: [...ALL_PERMISSIONS],
  admin: [...ALL_PERMISSIONS],
  relationshipmanager: OPERATOR_PERMISSIONS,
  wilcouser: OPERATOR_PERMISSIONS,
  operator: OPERATOR_PERMISSIONS,
  viewer: [
    'dashboard.view',
    'users.view',
    'clients.view',
    'history.view',
    'reports.view',
    'notifications.view',
  ],
};

// Maps route paths to the permission needed to see them
export const ROUTE_PERMISSION_MAP: Record<string, PermissionKey> = {
  '/dashboard': 'dashboard.view',
  '/users': 'users.view',
  '/clients': 'clients.view',
  '/roles': 'roles.view',
  '/history': 'history.view',
  '/reports': 'reports.view',
  '/notifications': 'notifications.view',
  '/settings': 'settings.manage',
};

export const usePermissions = () => {
  const role = useAppSelector(s => s.auth.user?.role || '');

  const permissions = useMemo(() => {
    const normalized = role.toLowerCase().replace(/[\s_-]/g, '');
    return ROLE_PERMISSIONS[normalized] || ROLE_PERMISSIONS['viewer'] || [];
  }, [role]);

  const hasPermission = (key: PermissionKey) => permissions.includes(key);

  const canAccessRoute = (path: string) => {
    const permKey = ROUTE_PERMISSION_MAP[path];
    if (!permKey) return true; // no restriction defined
    return permissions.includes(permKey);
  };

  return { role, permissions, hasPermission, canAccessRoute };
};
