import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Permission {
  key: string;
  label: string;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  usersCount: number;
  createdAt: string;
}

interface RolesState {
  roles: Role[];
  permissions: Permission[];
  loading: boolean;
  searchQuery: string;
}

const allPermissions: Permission[] = [
  { key: 'users.view', label: 'View Users', description: 'Can view user list and profiles' },
  { key: 'users.create', label: 'Create Users', description: 'Can create new users' },
  { key: 'users.edit', label: 'Edit Users', description: 'Can edit user details' },
  { key: 'users.delete', label: 'Delete Users', description: 'Can delete users' },
  { key: 'roles.view', label: 'View Roles', description: 'Can view roles and permissions' },
  { key: 'roles.create', label: 'Create Roles', description: 'Can create new roles' },
  { key: 'roles.edit', label: 'Edit Roles', description: 'Can edit role permissions' },
  { key: 'roles.delete', label: 'Delete Roles', description: 'Can delete roles' },
  { key: 'dashboard.view', label: 'View Dashboard', description: 'Can view dashboard analytics' },
  { key: 'settings.manage', label: 'Manage Settings', description: 'Can manage system settings' },
];

const mockRoles: Role[] = [
  {
    id: '1',
    name: 'Admin',
    description: 'Full system access with all permissions',
    permissions: allPermissions.map(p => p.key),
    usersCount: 3,
    createdAt: '2025-01-01',
  },
  {
    id: '2',
    name: 'Editor',
    description: 'Can manage content and users but not roles',
    permissions: ['users.view', 'users.create', 'users.edit', 'dashboard.view'],
    usersCount: 4,
    createdAt: '2025-01-15',
  },
  {
    id: '3',
    name: 'Viewer',
    description: 'Read-only access to the system',
    permissions: ['users.view', 'roles.view', 'dashboard.view'],
    usersCount: 5,
    createdAt: '2025-02-01',
  },
];

const initialState: RolesState = {
  roles: mockRoles,
  permissions: allPermissions,
  loading: false,
  searchQuery: '',
};

const rolesSlice = createSlice({
  name: 'roles',
  initialState,
  reducers: {
    addRole(state, action: PayloadAction<Omit<Role, 'id' | 'createdAt' | 'usersCount'>>) {
      const newRole: Role = {
        ...action.payload,
        id: Date.now().toString(),
        usersCount: 0,
        createdAt: new Date().toISOString().split('T')[0],
      };
      state.roles.unshift(newRole);
    },
    updateRole(state, action: PayloadAction<Role>) {
      const idx = state.roles.findIndex(r => r.id === action.payload.id);
      if (idx !== -1) state.roles[idx] = action.payload;
    },
    deleteRole(state, action: PayloadAction<string>) {
      state.roles = state.roles.filter(r => r.id !== action.payload);
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
});

export const { addRole, updateRole, deleteRole, setSearchQuery } = rolesSlice.actions;
export default rolesSlice.reducer;
