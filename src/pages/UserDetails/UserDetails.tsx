import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Mail, Calendar, Shield, Pencil, Trash2,
  Activity, Clock, CheckCircle, XCircle,
} from 'lucide-react';
import {
  Button, Card, Badge, Avatar, Tabs, Switch, ConfirmDialog, Breadcrumbs,
} from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateUserLocal, deleteUserLocal, UserRecord } from '../../store/slices/usersSlice';
import { addToast } from '../../store/slices/uiSlice';
import { UserFormModal } from '../Users/UserFormModal';
import './UserDetails.css';

// Mock activity log per user
const mockActivityLog = [
  { id: '1', action: 'Logged in', timestamp: '2026-03-11T10:30:00', type: 'auth' },
  { id: '2', action: 'Updated profile photo', timestamp: '2026-03-10T16:45:00', type: 'profile' },
  { id: '3', action: 'Changed password', timestamp: '2026-03-09T09:20:00', type: 'security' },
  { id: '4', action: 'Logged in', timestamp: '2026-03-08T08:00:00', type: 'auth' },
  { id: '5', action: 'Updated email preferences', timestamp: '2026-03-07T14:30:00', type: 'settings' },
  { id: '6', action: 'Logged in', timestamp: '2026-03-05T11:15:00', type: 'auth' },
  { id: '7', action: 'Account created', timestamp: '2026-01-15T09:00:00', type: 'system' },
];

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const UserDetails: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const user = useAppSelector(s => s.users.users.find(u => u.id === userId));
  const allPermissions = useAppSelector(s => s.roles.permissions);
  const role = useAppSelector(s => s.roles.roles.find(r => r.name === user?.role));

  const [activeTab, setActiveTab] = useState('overview');
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  if (!user) {
    return (
      <div className="user-details">
        <div className="user-details__not-found">
          <h2>User not found</h2>
          <p>The user you're looking for doesn't exist or was removed.</p>
          <Button variant="primary" onClick={() => navigate('/users')}>
            Back to Users
          </Button>
        </div>
      </div>
    );
  }

  const userPermissions = role?.permissions || [];

  const handleStatusToggle = (active: boolean) => {
    dispatch(updateUserLocal({ ...user, status: active ? 'active' : 'inactive' }));
    dispatch(addToast({
      type: 'success',
      message: `${user.name} has been ${active ? 'activated' : 'deactivated'}`,
    }));
  };

  const handleEdit = (data: Omit<UserRecord, 'id'>) => {
    dispatch(updateUserLocal({ ...user, ...data }));
    dispatch(addToast({ type: 'success', message: 'User updated successfully' }));
  };

  const handleDelete = () => {
    dispatch(deleteUserLocal(user.id));
    dispatch(addToast({ type: 'success', message: `${user.name} has been deleted` }));
    navigate('/users');
  };

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'activity', label: 'Activity Log' },
    { key: 'permissions', label: 'Permissions' },
  ];

  return (
    <div className="user-details">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Users', href: '/users' },
          { label: `${user.name} ${user.surname}` },
        ]}
      />
      {/* Back button */}
      <motion.button
        className="user-details__back"
        onClick={() => navigate('/users')}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ArrowLeft size={16} />
        Back to Users
      </motion.button>

      {/* Profile Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="user-details__profile-card" padding="lg">
          <div className="user-details__profile-top">
            <div className="user-details__profile-info">
              <Avatar name={`${user.name} ${user.surname}`} src={user.image || undefined} size={72} />
              <div className="user-details__profile-text">
                <h1 className="user-details__name">{user.name} {user.surname}</h1>
                <div className="user-details__meta-row">
                  <span className="user-details__meta-item">
                    <Mail size={14} /> {user.email}
                  </span>
                  <span className="user-details__meta-item">
                    <Shield size={14} /> {user.role}
                  </span>
                </div>
                <div className="user-details__badges">
                  <Badge variant={user.status === 'active' ? 'success' : 'default'} dot>
                    {user.status === 'active' ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant="primary">{user.role}</Badge>
                </div>
              </div>
            </div>
            <div className="user-details__profile-actions">
              <Switch
                checked={user.status === 'active'}
                onChange={handleStatusToggle}
                label={user.status === 'active' ? 'Active' : 'Inactive'}
                color={user.status === 'active' ? 'green' : 'red'}
              />
              <Button
                variant="default"
                size="sm"
                icon={<Pencil size={14} />}
                onClick={() => setShowEdit(true)}
              >
                Edit
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={14} />}
                onClick={() => setShowDelete(true)}
              >
                Delete
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="user-details__tab-content"
      >
        {activeTab === 'overview' && (
          <div className="user-details__overview-grid">
            <Card className="user-details__info-card">
              <h3 className="user-details__section-title">User Information</h3>
              <div className="user-details__info-list">
                <div className="user-details__info-row">
                  <span className="user-details__info-label">Full Name</span>
                  <span className="user-details__info-value">{user.name} {user.surname}</span>
                </div>
                <div className="user-details__info-row">
                  <span className="user-details__info-label">Email</span>
                  <span className="user-details__info-value">{user.email}</span>
                </div>
                <div className="user-details__info-row">
                  <span className="user-details__info-label">Role</span>
                  <span className="user-details__info-value">
                    <Badge variant="primary">{user.role}</Badge>
                  </span>
                </div>
                <div className="user-details__info-row">
                  <span className="user-details__info-label">Status</span>
                  <span className="user-details__info-value">
                    <Badge variant={user.status === 'active' ? 'success' : 'default'} dot>
                      {user.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </span>
                </div>
                <div className="user-details__info-row">
                  <span className="user-details__info-label">Partner ID</span>
                  <span className="user-details__info-value">{user.partnerId}</span>
                </div>
              </div>
            </Card>

            <Card className="user-details__stats-card">
              <h3 className="user-details__section-title">Quick Stats</h3>
              <div className="user-details__stats-grid">
                <div className="user-details__stat">
                  <div className="user-details__stat-icon user-details__stat-icon--blue">
                    <Activity size={18} />
                  </div>
                  <div className="user-details__stat-info">
                    <span className="user-details__stat-value">47</span>
                    <span className="user-details__stat-label">Total Logins</span>
                  </div>
                </div>
                <div className="user-details__stat">
                  <div className="user-details__stat-icon user-details__stat-icon--green">
                    <Clock size={18} />
                  </div>
                  <div className="user-details__stat-info">
                    <span className="user-details__stat-value">12h 30m</span>
                    <span className="user-details__stat-label">Avg. Session</span>
                  </div>
                </div>
                <div className="user-details__stat">
                  <div className="user-details__stat-icon user-details__stat-icon--purple">
                    <Shield size={18} />
                  </div>
                  <div className="user-details__stat-info">
                    <span className="user-details__stat-value">{userPermissions.length}</span>
                    <span className="user-details__stat-label">Permissions</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'activity' && (
          <Card>
            <h3 className="user-details__section-title">Activity Log</h3>
            <div className="user-details__activity-list">
              {mockActivityLog.map((log, i) => (
                <motion.div
                  key={log.id}
                  className="user-details__activity-item"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                >
                  <div className="user-details__activity-line">
                    <div className="user-details__activity-dot" />
                    {i < mockActivityLog.length - 1 && (
                      <div className="user-details__activity-connector" />
                    )}
                  </div>
                  <div className="user-details__activity-content">
                    <span className="user-details__activity-action">{log.action}</span>
                    <span className="user-details__activity-time">{formatDate(log.timestamp)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'permissions' && (
          <Card>
            <div className="user-details__perm-header">
              <h3 className="user-details__section-title">
                Permissions ({userPermissions.length}/{allPermissions.length})
              </h3>
              <Badge variant="primary">{user.role} Role</Badge>
            </div>
            <p className="user-details__perm-hint">
              Permissions are inherited from the user's role. To change permissions, update the role.
            </p>
            <div className="user-details__perm-list">
              {allPermissions.map(perm => {
                const hasPermission = userPermissions.includes(perm.key);
                return (
                  <div
                    key={perm.key}
                    className={`user-details__perm-item ${hasPermission ? 'user-details__perm-item--granted' : ''}`}
                  >
                    <div className="user-details__perm-status">
                      {hasPermission ? (
                        <CheckCircle size={16} className="user-details__perm-icon--granted" />
                      ) : (
                        <XCircle size={16} className="user-details__perm-icon--denied" />
                      )}
                    </div>
                    <div className="user-details__perm-info">
                      <span className="user-details__perm-name">{perm.label}</span>
                      <span className="user-details__perm-desc">{perm.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </motion.div>

      {/* Modals */}
      <UserFormModal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        onSubmit={handleEdit}
        initialData={user}
        title="Edit User"
      />

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${user.name} ${user.surname}? This action can't be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
