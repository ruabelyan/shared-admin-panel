import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Shield, User, ArrowRight } from 'lucide-react';
import { Card, Breadcrumbs, Avatar, Badge, Button } from '../../design-system';
import { useAppSelector } from '../../store';
import './Profile.css';

export const Profile: React.FC = () => {
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const fullName = [user.name, user.surname].filter(Boolean).join(' ') || 'User';

  return (
    <div className="profile-page">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'My profile' },
        ]}
      />
      <motion.div
        className="profile-page__header"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="profile-page__title">My profile</h1>
        <p className="profile-page__subtitle">Your account details</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Card className="profile-page__card" padding="lg">
          <div className="profile-page__profile">
            <Avatar
              name={fullName}
              src={user.image || undefined}
              size={80}
              className="profile-page__avatar"
            />
            <div className="profile-page__info">
              <h2 className="profile-page__name">{fullName}</h2>
              <div className="profile-page__meta">
                <span className="profile-page__meta-item">
                  <Mail size={16} />
                  {user.email}
                </span>
                <span className="profile-page__meta-item">
                  <Shield size={16} />
                  {user.role || '—'}
                </span>
              </div>
              <Badge variant="primary" className="profile-page__role-badge">
                {user.role || 'User'}
              </Badge>
            </div>
          </div>

          <div className="profile-page__details">
            <h3 className="profile-page__section-title">
              <User size={18} />
              Account information
            </h3>
            <dl className="profile-page__dl">
              <div className="profile-page__row">
                <dt>Name</dt>
                <dd>{user.name || '—'}</dd>
              </div>
              <div className="profile-page__row">
                <dt>Surname</dt>
                <dd>{user.surname || '—'}</dd>
              </div>
              <div className="profile-page__row">
                <dt>Email</dt>
                <dd>{user.email || '—'}</dd>
              </div>
              <div className="profile-page__row">
                <dt>Role</dt>
                <dd>{user.role || '—'}</dd>
              </div>
              <div className="profile-page__row">
                <dt>User ID</dt>
                <dd className="profile-page__id">{user.id}</dd>
              </div>
            </dl>
          </div>

          <div className="profile-page__actions">
            <Link to="/settings">
              <Button variant="secondary" size="sm" icon={<ArrowRight size={14} />}>
                Settings
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
