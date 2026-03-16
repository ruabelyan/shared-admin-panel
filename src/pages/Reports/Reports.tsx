import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  RefreshCw, Filter, ChevronDown, ChevronUp, X,
  UserRound, Wallet, CreditCard, TrendingUp, TrendingDown, Minus,
  Bookmark, Trash2, BarChart3,
} from 'lucide-react';
import {
  Button, Input, Table, Pagination, Spinner, Select,
  Breadcrumbs, EmptyState, TableSkeleton,
} from '../../design-system';
import type { Column, SelectOption } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  fetchReportSummary, fetchReportList,
  setCurrentPage, setPageSize, setSort,
  ReportRecord,
} from '../../store/slices/reportsSlice';
import { addToast } from '../../store/slices/uiSlice';
import { settingsService } from '../../services/settingsService';
import { getSavedFilters, saveFilter, removeSavedFilter, type SavedFilterItem } from '../../utils/savedFilters';
import './Reports.css';

interface ReportsFilters {
  userName: string;
  clientName: string;
  agentUser: string;
  dateFrom: string;
  dateTo: string;
}

const SAVED_FILTERS_KEY = 'reports';

export const Reports: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    summary, summaryLoading,
    records, totalCount, loading, error,
    currentPage, pageSize, sortKey, sortDir,
  } = useAppSelector(s => s.reports);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<ReportsFilters>({ userName: '', clientName: '', agentUser: '', dateFrom: '', dateTo: '' });
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [savedFilters, setSavedFilters] = useState<SavedFilterItem<ReportsFilters>[]>([]);
  const savedFiltersRef = useRef<HTMLDivElement>(null);

  // Dropdown options
  const [agentOptions, setAgentOptions] = useState<SelectOption[]>([{ value: '', label: 'All' }]);
  const [userOptions, setUserOptions] = useState<SelectOption[]>([{ value: '', label: 'All' }]);

  useEffect(() => {
    settingsService.getAgents().then(res => {
      if (res?.data && Array.isArray(res.data)) {
        const opts = res.data.map((a: any) => ({
          value: a.fullName ?? a.name ?? '',
          label: a.fullName ?? a.name ?? '',
        }));
        setUserOptions([{ value: '', label: 'All' }, ...opts]);
        setAgentOptions([{ value: '', label: 'All' }, ...opts]);
      }
    }).catch(() => {});
  }, []);

  const setFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const buildFilters = useCallback(() => {
    const result: { field: string; value: string }[] = [];
    if (filters.userName) result.push({ field: 'userName', value: filters.userName });
    if (filters.clientName.trim()) result.push({ field: 'clientName', value: filters.clientName.trim() });
    if (filters.agentUser) result.push({ field: 'agentUser', value: filters.agentUser });
    if (filters.dateFrom) result.push({ field: 'dateFrom', value: filters.dateFrom });
    if (filters.dateTo) result.push({ field: 'dateTo', value: filters.dateTo });
    return result;
  }, [filters]);

  const loadList = useCallback(() => {
    dispatch(fetchReportList({
      pageNumber: currentPage,
      pageSize,
      sortBy: sortKey,
      desc: sortDir === 'desc',
      filters: buildFilters(),
    }));
  }, [dispatch, currentPage, pageSize, sortKey, sortDir, buildFilters]);

  useEffect(() => {
    dispatch(fetchReportSummary());
  }, [dispatch]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (savedFiltersRef.current && !savedFiltersRef.current.contains(e.target as Node)) {
        setShowSavedFilters(false);
      }
    };
    if (showSavedFilters) {
      setSavedFilters(getSavedFilters<ReportsFilters>(SAVED_FILTERS_KEY));
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSavedFilters]);

  const totalPages = Math.ceil(totalCount / pageSize);
  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  const handleClearFilters = () => {
    setFilters({ userName: '', clientName: '', agentUser: '', dateFrom: '', dateTo: '' });
  };

  const handleSaveCurrentFilter = () => {
    const name = window.prompt('Filter name', 'Reports this month');
    if (!name?.trim()) return;
    saveFilter<ReportsFilters>(SAVED_FILTERS_KEY, name.trim(), { ...filters });
    setSavedFilters(getSavedFilters<ReportsFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: `Saved filter "${name.trim()}"` }));
    setShowSavedFilters(false);
  };

  const handleApplySavedFilter = (item: SavedFilterItem<ReportsFilters>) => {
    setFilters({ ...item.filters });
    setShowSavedFilters(false);
  };

  const handleRemoveSavedFilter = (id: string) => {
    removeSavedFilter(SAVED_FILTERS_KEY, id);
    setSavedFilters(getSavedFilters<ReportsFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: 'Filter removed' }));
  };

  const handleRefresh = () => {
    dispatch(fetchReportSummary());
    loadList();
  };

  // Trend icon helper
  const TrendIcon = ({ trend }: { trend: number }) => {
    if (trend === 1) return <TrendingUp size={14} />;
    if (trend === 2) return <TrendingDown size={14} />;
    return <Minus size={14} />;
  };

  const trendClass = (trend: number) => {
    if (trend === 1) return 'report-card__change--up';
    if (trend === 2) return 'report-card__change--down';
    return 'report-card__change--neutral';
  };

  const columns: Column<ReportRecord>[] = [
    {
      key: 'no',
      title: 'NO',
      width: '70px',
      render: (_, _row, index) => (
        <span className="reports__cell-count">
          {(currentPage - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      key: 'userName',
      title: 'User',
      sortable: true,
      render: (val) => <span className="reports__cell-name">{val || '—'}</span>,
    },
    {
      key: 'clientsCount',
      title: 'Clients',
      sortable: true,
      render: (val) => <span className="reports__cell-count">{val}</span>,
    },
    {
      key: 'accountsCount',
      title: 'Accounts',
      sortable: true,
      render: (val) => <span className="reports__cell-count">{val}</span>,
    },
    {
      key: 'cardsCount',
      title: 'Cards',
      sortable: true,
      render: (val) => <span className="reports__cell-count">{val}</span>,
    },
  ];

  return (
    <div className="reports-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Reports' }]} />
      <div className="reports-page__header">
        <div>
          <motion.h1
            className="reports-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Reports
          </motion.h1>
          <p className="reports-page__subtitle">{totalCount} users in report</p>
        </div>
        <div className="reports-page__header-actions">
          <div className="reports-page__header-buttons" ref={savedFiltersRef}>
            <Button
              variant="default"
              icon={<Bookmark size={14} />}
              onClick={() => setShowSavedFilters(!showSavedFilters)}
            >
              Saved {savedFilters.length > 0 ? `(${savedFilters.length})` : ''}
            </Button>
            {showSavedFilters && (
              <div className="reports-page__saved-popover">
                <div className="reports-page__saved-list">
                  {savedFilters.length === 0 ? (
                    <p className="reports-page__saved-empty">No saved filters</p>
                  ) : (
                    savedFilters.map(item => (
                      <div key={item.id} className="reports-page__saved-item">
                        <button type="button" className="reports-page__saved-apply" onClick={() => handleApplySavedFilter(item)}>
                          {item.name}
                        </button>
                        <button type="button" className="reports-page__saved-delete" onClick={() => handleRemoveSavedFilter(item.id)} aria-label="Remove filter">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <button type="button" className="reports-page__saved-save" onClick={handleSaveCurrentFilter}>
                  Save current filters
                </button>
              </div>
            )}
          </div>
          <Button
            variant="default"
            icon={<Filter size={14} />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Button>
          <Button
            variant="default"
            icon={<RefreshCw size={14} />}
            onClick={handleRefresh}
            loading={loading || summaryLoading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="reports-page__summary">
        {[
          { key: 'clients', label: 'Client', icon: <UserRound size={16} />, data: summary?.clients },
          { key: 'accounts', label: 'Account', icon: <Wallet size={16} />, data: summary?.accounts },
          { key: 'cards', label: 'Card', icon: <CreditCard size={16} />, data: summary?.cards },
        ].map((item, i) => (
          <motion.div
            key={item.key}
            className="report-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.25 }}
          >
            <div className="report-card__top">
              <span className="report-card__count">
                {summaryLoading ? '...' : (item.data?.currentCount ?? 0)}
              </span>
              <span className="report-card__icon">
                {item.icon} {item.label}
              </span>
            </div>
            <div className="report-card__trend">
              <span>vs last month</span>
              {item.data && (
                <>
                  <TrendIcon trend={item.data.trend} />
                  <span className={`report-card__change ${trendClass(item.data.trend)}`}>
                    {item.data.percentageChange > 0 ? '+' : ''}{item.data.percentageChange}%
                  </span>
                </>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          className="reports-page__filters"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
        >
          <div className="reports-page__filters-row">
            <Select
              label="User"
              options={userOptions}
              value={filters.userName}
              onChange={v => setFilter('userName', v)}
              placeholder="All"
              fullWidth
              size="sm"
            />
            <Input
              label="Client"
              placeholder="Select a client"
              value={filters.clientName}
              onChange={e => setFilter('clientName', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Select
              label="Manager"
              options={agentOptions}
              value={filters.agentUser}
              onChange={v => setFilter('agentUser', v)}
              placeholder="Select a manager"
              fullWidth
              size="sm"
            />
            <Input
              label="Date from"
              type="date"
              value={filters.dateFrom}
              onChange={e => setFilter('dateFrom', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="Date to"
              type="date"
              value={filters.dateTo}
              onChange={e => setFilter('dateTo', e.target.value)}
              inputSize="sm"
              fullWidth
            />
          </div>
          {hasActiveFilters && (
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="ghost"
                size="sm"
                icon={<X size={14} />}
                onClick={handleClearFilters}
              >
                Clear
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {error && (
        <motion.div
          className="reports-page__error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={loadList}>Retry</Button>
        </motion.div>
      )}

      {loading && records.length === 0 ? (
        <div className="reports-page__skeleton">
          <TableSkeleton rows={8} cols={4} />
        </div>
      ) : !loading && records.length === 0 ? (
        <EmptyState
          title="No report data"
          description="Report data will appear here once available."
          icon={<BarChart3 size={48} />}
        />
      ) : (
        <div className={`table-container ${loading ? 'table-container--loading' : ''}`}>
          {loading && (
            <div className="table-overlay">
              <div className="table-overlay__spinner">
                <Spinner size={18} />
                <span>Refreshing...</span>
              </div>
            </div>
          )}
          <Table
            columns={columns}
            data={records}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={(key) => dispatch(setSort(key))}
            emptyMessage="No report data found"
          />
        </div>
      )}

      <div className="reports-page__pagination">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={p => dispatch(setCurrentPage(p))}
          pageSize={pageSize}
          onPageSizeChange={s => dispatch(setPageSize(s))}
        />
      </div>
    </div>
  );
};
