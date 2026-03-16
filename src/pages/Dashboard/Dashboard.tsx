import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, CreditCard, Wallet, BarChart3, ArrowUpRight, ArrowDownRight, UserPlus, UserCircle, BarChart2, ArrowRight } from 'lucide-react';
import { Card, Breadcrumbs, Button } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchReportSummary } from '../../store/slices/reportsSlice';
import { historyService } from '../../services/historyService';
import type { ApiHistoryRecord } from '../../services/historyService';
import './Dashboard.css';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ReactNode;
  delay: number;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, trend, icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3 }}
  >
    <Card className="stat-card">
      <div className="stat-card__top">
        <div className="stat-card__icon-wrap">{icon}</div>
        <span className={`stat-card__change stat-card__change--${trend}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {change}
        </span>
      </div>
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__title">{title}</div>
    </Card>
  </motion.div>
);

// Mock last 7 days for chart (replace with API when available)
const LAST_7_DAYS = [
  { label: 'Mon', value: 42 },
  { label: 'Tue', value: 58 },
  { label: 'Wed', value: 51 },
  { label: 'Thu', value: 67 },
  { label: 'Fri', value: 73 },
  { label: 'Sat', value: 45 },
  { label: 'Sun', value: 62 },
];
const CHART_MAX = Math.max(...LAST_7_DAYS.map(d => d.value));

const formatTimeAgo = (iso: string) => {
  const now = Date.now();
  const date = new Date(iso).getTime();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { summary, summaryLoading } = useAppSelector(state => state.reports);
  const [recentActivity, setRecentActivity] = useState<ApiHistoryRecord[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchReportSummary());
  }, [dispatch]);

  useEffect(() => {
    historyService
      .getAll({ pageNumber: 1, pageSize: 10, sortBy: 'creationDate', desc: true })
      .then((res) => {
        if (res?.data?.items) setRecentActivity(res.data.items);
      })
      .catch(() => {})
      .finally(() => setRecentLoading(false));
  }, []);

  const clients = summary?.clients;
  const accounts = summary?.accounts;
  const cards = summary?.cards;

  const trendToDir = (t: number) => (t === 1 ? 'up' : t === 2 ? 'down' : 'up');
  const formatChange = (item: { percentageChange: number } | undefined) =>
    item ? `${item.percentageChange >= 0 ? '+' : ''}${item.percentageChange.toFixed(1)}%` : '—';

  const stats = [
    {
      title: 'Clients',
      value: summaryLoading ? '—' : (clients?.currentCount ?? 0).toString(),
      change: formatChange(clients),
      trend: trendToDir(clients?.trend ?? 1) as 'up' | 'down',
      icon: <Users size={20} />,
    },
    {
      title: 'Accounts',
      value: summaryLoading ? '—' : (accounts?.currentCount ?? 0).toString(),
      change: formatChange(accounts),
      trend: trendToDir(accounts?.trend ?? 1) as 'up' | 'down',
      icon: <Wallet size={20} />,
    },
    {
      title: 'Cards',
      value: summaryLoading ? '—' : (cards?.currentCount ?? 0).toString(),
      change: formatChange(cards),
      trend: trendToDir(cards?.trend ?? 1) as 'up' | 'down',
      icon: <CreditCard size={20} />,
    },
    {
      title: 'Activity (7 days)',
      value: LAST_7_DAYS.reduce((a, d) => a + d.value, 0).toString(),
      change: 'vs last week',
      trend: 'up' as const,
      icon: <BarChart3 size={20} />,
    },
  ];

  return (
    <div className="dashboard">
      <Breadcrumbs items={[{ label: 'Dashboard' }]} />
      <div className="dashboard__header">
        <motion.h1
          className="dashboard__title"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          Dashboard
        </motion.h1>
        <p className="dashboard__subtitle">Welcome back! Here's what's happening.</p>
      </div>

      <motion.div
        className="dashboard__quick-actions"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.3 }}
      >
        <Button
          variant="primary"
          size="sm"
          icon={<UserPlus size={16} />}
          onClick={() => navigate('/users?add=1')}
        >
          Add user
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={<UserCircle size={16} />}
          onClick={() => navigate('/clients?add=1')}
        >
          Add client
        </Button>
        <Link to="/reports" className="dashboard__quick-link">
          <Button variant="secondary" size="sm" icon={<BarChart2 size={16} />}>
            View reports
          </Button>
        </Link>
      </motion.div>

      <div className="dashboard__stats">
        {stats.map((stat, i) => (
          <StatCard key={stat.title} {...stat} delay={i * 0.1} />
        ))}
      </div>

      <motion.div
        className="dashboard__chart-section"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
      >
        <Card className="dashboard__chart-card">
          <h3 className="dashboard__section-title">Last 7 days</h3>
          <div className="dashboard__chart" role="img" aria-label="Bar chart of activity over last 7 days">
            {LAST_7_DAYS.map((day, i) => (
              <div key={day.label} className="dashboard__chart-bar-wrap">
                <motion.div
                  className="dashboard__chart-bar"
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.value / CHART_MAX) * 100}%` }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.4 }}
                />
                <span className="dashboard__chart-label">{day.label}</span>
                <span className="dashboard__chart-value">{day.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      <div className="dashboard__grid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
        >
          <Card className="dashboard__activity">
            <div className="dashboard__activity-header">
              <h3 className="dashboard__section-title">Recent Activity</h3>
              <Link to="/history" className="dashboard__activity-link">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="activity-list">
              {recentLoading ? (
                <div className="dashboard__activity-loading">Loading…</div>
              ) : recentActivity.length === 0 ? (
                <div className="dashboard__activity-empty">No recent activity</div>
              ) : (
                recentActivity.map((item, i) => {
                  const label = `${item.type} ${item.action}: ${item.clientName}`;
                  const linkTo = item.clientId ? `/clients/${item.clientId}` : '/history';
                  return (
                    <motion.div
                      key={item.id}
                      className="activity-item activity-item--clickable"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.05, duration: 0.2 }}
                    >
                      <div className="activity-item__dot" />
                      <Link
                        to={linkTo}
                        className="activity-item__content activity-item__content-link"
                      >
                        <span className="activity-item__action">{label}</span>
                        <span className="activity-item__user">by {item.createdByUser}</span>
                      </Link>
                      <span className="activity-item__time">{formatTimeAgo(item.creationDate)}</span>
                    </motion.div>
                  );
                })
              )}
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <Card className="dashboard__roles-overview">
            <h3 className="dashboard__section-title">Roles Overview</h3>
            <div className="roles-bars">
              {['Admin', 'Editor', 'Viewer'].map((role, i) => {
                const counts = [3, 4, 5];
                const pct = (counts[i] / 12) * 100;
                return (
                  <div key={role} className="roles-bar">
                    <div className="roles-bar__info">
                      <span className="roles-bar__name">{role}</span>
                      <span className="roles-bar__count">{counts[i]} users</span>
                    </div>
                    <div className="roles-bar__track">
                      <motion.div
                        className="roles-bar__fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
