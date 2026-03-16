import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Shield, Users, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Button, Input, Card, Badge, ConfirmDialog } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import { addRole, updateRole, deleteRole, setSearchQuery, Role } from '../../store/slices/rolesSlice';
import { addToast } from '../../store/slices/uiSlice';
import { RoleFormModal } from './RoleFormModal';
import './Roles.css';

export const Roles: React.FC = () => {
  const dispatch = useAppDispatch();
  const { roles, searchQuery, permissions: allPermissions } = useAppSelector(s => s.roles);

  const [showForm, setShowForm] = useState(false);
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    if (!searchQuery) return roles;
    const q = searchQuery.toLowerCase();
    return roles.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q)
    );
  }, [roles, searchQuery]);

  const handleAdd = (data: { name: string; description: string; permissions: string[] }) => {
    dispatch(addRole(data));
    dispatch(addToast({ type: 'success', message: 'Role created successfully' }));
  };

  const handleEdit = (data: { name: string; description: string; permissions: string[] }) => {
    if (editRole) {
      dispatch(updateRole({ ...editRole, ...data }));
      dispatch(addToast({ type: 'success', message: 'Role updated successfully' }));
      setEditRole(null);
    }
  };

  const handleDelete = () => {
    if (deleteTarget) {
      dispatch(deleteRole(deleteTarget.id));
      dispatch(addToast({ type: 'success', message: `${deleteTarget.name} role deleted` }));
      setDeleteTarget(null);
    }
  };

  return (
    <div className="roles-page">
      <div className="roles-page__header">
        <div>
          <motion.h1
            className="roles-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Roles & Permissions
          </motion.h1>
          <p className="roles-page__subtitle">{roles.length} roles configured</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            variant="default"
            icon={<Filter size={14} />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => { setEditRole(null); setShowForm(true); }}
          >
            Add Role
          </Button>
        </div>
      </div>

      {showFilters && (
        <motion.div
          className="roles-page__filters"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
        >
          <Input
            placeholder="Search roles..."
            icon={<Search size={16} />}
            value={searchQuery}
            onChange={e => dispatch(setSearchQuery(e.target.value))}
            inputSize="sm"
            fullWidth
          />
        </motion.div>
      )}

      <div className="roles-page__grid">
        {filtered.map((role, i) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.25 }}
          >
            <Card className="role-card" padding="md">
              <div className="role-card__header">
                <div className="role-card__icon">
                  <Shield size={20} />
                </div>
                <div className="role-card__actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    icon={<Pencil size={14} />}
                    onClick={() => { setEditRole(role); setShowForm(true); }}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    icon={<Trash2 size={14} />}
                    onClick={() => setDeleteTarget(role)}
                  />
                </div>
              </div>

              <h3 className="role-card__name">{role.name}</h3>
              <p className="role-card__description">{role.description}</p>

              <div className="role-card__meta">
                <div className="role-card__stat">
                  <Users size={14} />
                  <span>{role.usersCount} users</span>
                </div>
                <Badge variant="primary">
                  {role.permissions.length}/{allPermissions.length} permissions
                </Badge>
              </div>

              <div className="role-card__permissions">
                {role.permissions.slice(0, 4).map(pKey => {
                  const perm = allPermissions.find(p => p.key === pKey);
                  return perm ? (
                    <Badge key={pKey} variant="default">{perm.label}</Badge>
                  ) : null;
                })}
                {role.permissions.length > 4 && (
                  <Badge variant="default">+{role.permissions.length - 4} more</Badge>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <RoleFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditRole(null); }}
        onSubmit={editRole ? handleEdit : handleAdd}
        initialData={editRole}
        title={editRole ? 'Edit Role' : 'Create New Role'}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Role"
        message={`Are you sure you want to delete the "${deleteTarget?.name}" role? Users with this role will lose their permissions.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};
