import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Filter, ChevronDown, ChevronUp, X, Bookmark, Trash2, History as HistoryIcon } from 'lucide-react';
import {
  Button, Input, Table, Badge, Avatar, Pagination, Spinner, Select,
  Breadcrumbs, EmptyState, TableSkeleton,
} from '../../design-system';
import type { Column, SelectOption } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  fetchHistory, setCurrentPage, setPageSize, setSort,
  HistoryRecord,
} from '../../store/slices/historySlice';
import { addToast } from '../../store/slices/uiSlice';
import { getSavedFilters, saveFilter, removeSavedFilter, type SavedFilterItem } from '../../utils/savedFilters';
import './History.css';

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ACTION_OPTIONS: SelectOption[] = [
  { value: '', label: 'All' },
  { value: 'Create', label: 'Create' },
  { value: 'Edit', label: 'Edit' },
  { value: 'Delete', label: 'Delete' },
];

const TYPE_OPTIONS: SelectOption[] = [
  { value: '', label: 'All' },
  { value: 'Client', label: 'Client' },
  { value: 'Card', label: 'Card' },
  { value: 'User', label: 'User' },
];

interface HistoryFilters {
  createdByUser: string;
  clientName: string;
  action: string;
  type: string;
  dateFrom: string;
  dateTo: string;
}

const emptyFilters: HistoryFilters = {
  createdByUser: '',
  clientName: '',
  action: '',
  type: '',
  dateFrom: '',
  dateTo: '',
};

const SAVED_FILTERS_KEY = 'history';

export const History: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    records, totalCount, loading, error,
    currentPage, pageSize, sortKey, sortDir,
  } = useAppSelector(s => s.history);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<HistoryFilters>({ ...emptyFilters });
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [savedFilters, setSavedFilters] = useState<SavedFilterItem<HistoryFilters>[]>([]);
  const savedFiltersRef = useRef<HTMLDivElement>(null);

  const setFilter = (key: keyof HistoryFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const buildFilters = useCallback(() => {
    const result: { field: string; value: string }[] = [];
    if (filters.createdByUser.trim()) result.push({ field: 'createdByUser', value: filters.createdByUser.trim() });
    if (filters.clientName.trim()) result.push({ field: 'clientName', value: filters.clientName.trim() });
    if (filters.action) result.push({ field: 'action', value: filters.action });
    if (filters.type) result.push({ field: 'type', value: filters.type });
    if (filters.dateFrom) result.push({ field: 'creationDateFrom', value: filters.dateFrom });
    if (filters.dateTo) result.push({ field: 'creationDateTo', value: filters.dateTo });
    return result;
  }, [filters]);

  const loadHistory = useCallback(() => {
    dispatch(fetchHistory({
      pageNumber: currentPage,
      pageSize,
      sortBy: sortKey,
      desc: sortDir === 'desc',
      filters: buildFilters(),
    }));
  }, [dispatch, currentPage, pageSize, sortKey, sortDir, buildFilters]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (savedFiltersRef.current && !savedFiltersRef.current.contains(e.target as Node)) {
        setShowSavedFilters(false);
      }
    };
    if (showSavedFilters) {
      setSavedFilters(getSavedFilters<HistoryFilters>(SAVED_FILTERS_KEY));
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSavedFilters]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleClearFilters = () => {
    setFilters({ ...emptyFilters });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  const handleSaveCurrentFilter = () => {
    const name = window.prompt('Filter name', 'History this month');
    if (!name?.trim()) return;
    saveFilter<HistoryFilters>(SAVED_FILTERS_KEY, name.trim(), { ...filters });
    setSavedFilters(getSavedFilters<HistoryFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: `Saved filter "${name.trim()}"` }));
    setShowSavedFilters(false);
  };

  const handleApplySavedFilter = (item: SavedFilterItem<HistoryFilters>) => {
    setFilters({ ...item.filters });
    setShowSavedFilters(false);
  };

  const handleRemoveSavedFilter = (id: string) => {
    removeSavedFilter(SAVED_FILTERS_KEY, id);
    setSavedFilters(getSavedFilters<HistoryFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: 'Filter removed' }));
  };

  const actionVariant = (action: string): 'success' | 'warning' | 'danger' | 'default' => {
    switch (action) {
      case 'Create': return 'success';
      case 'Edit': return 'warning';
      case 'Delete': return 'danger';
      default: return 'default';
    }
  };

  const typeVariant = (type: string): 'primary' | 'default' => {
    switch (type) {
      case 'Client': return 'primary';
      default: return 'default';
    }
  };

  const columns: Column<HistoryRecord>[] = [
    {
      key: 'id',
      title: 'ID',
      sortable: true,
      width: '80px',
    },
    {
      key: 'createdByUserImage',
      title: 'User Image',
      width: '100px',
      render: (_, row) => (
        <Avatar name={row.createdByUser} src={row.createdByUserImage} size={32} />
      ),
    },
    {
      key: 'createdByUser',
      title: 'User',
      sortable: true,
      render: (val) => <span className="history__cell-name">{val || '—'}</span>,
    },
    {
      key: 'clientName',
      title: 'Client Name',
      sortable: true,
      render: (val) => <span className="history__cell-name">{val || '—'}</span>,
    },
    {
      key: 'agentUser',
      title: 'Manager',
      sortable: true,
      render: (val) => <span className="history__cell-name">{val || '—'}</span>,
    },
    {
      key: 'agentUserImage',
      title: 'Manager Image',
      width: '120px',
      render: (_, row) => (
        <Avatar name={row.agentUser} src={row.agentUserImage} size={32} />
      ),
    },
    {
      key: 'type',
      title: 'Type',
      sortable: true,
      render: (val) => (
        <Badge variant={typeVariant(val as string)}>
          {val || '—'}
        </Badge>
      ),
    },
    {
      key: 'action',
      title: 'Action',
      sortable: true,
      render: (val) => (
        <Badge variant={actionVariant(val as string)}>
          {val || '—'}
        </Badge>
      ),
    },
    {
      key: 'creationDate',
      title: 'Date',
      sortable: true,
      render: (val) => <span className="history__cell-date">{formatDate(val as string)}</span>,
    },
  ];

  return (
    <div className="history-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'History' }]} />
      <div className="history-page__header">
        <div>
          <motion.h1
            className="history-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            History
          </motion.h1>
          <p className="history-page__subtitle">{totalCount} records total</p>
        </div>
        <div className="history-page__header-actions">
          <div className="history-page__header-buttons" ref={savedFiltersRef}>
            <Button
              variant="default"
              icon={<Bookmark size={14} />}
              onClick={() => setShowSavedFilters(!showSavedFilters)}
            >
              Saved {savedFilters.length > 0 ? `(${savedFilters.length})` : ''}
            </Button>
            {showSavedFilters && (
              <div className="history-page__saved-popover">
                <div className="history-page__saved-list">
                  {savedFilters.length === 0 ? (
                    <p className="history-page__saved-empty">No saved filters</p>
                  ) : (
                    savedFilters.map(item => (
                      <div key={item.id} className="history-page__saved-item">
                        <button type="button" className="history-page__saved-apply" onClick={() => handleApplySavedFilter(item)}>
                          {item.name}
                        </button>
                        <button type="button" className="history-page__saved-delete" onClick={() => handleRemoveSavedFilter(item.id)} aria-label="Remove filter">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <button type="button" className="history-page__saved-save" onClick={handleSaveCurrentFilter}>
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
            onClick={loadHistory}
            loading={loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          className="history-page__filters"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
        >
          <div className="history-page__filters-row">
            <Input
              label="User"
              placeholder="User name"
              value={filters.createdByUser}
              onChange={e => setFilter('createdByUser', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="Client"
              placeholder="Client name"
              value={filters.clientName}
              onChange={e => setFilter('clientName', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Select
              label="Action"
              options={ACTION_OPTIONS}
              value={filters.action}
              onChange={v => setFilter('action', v)}
              placeholder="All"
              fullWidth
              size="sm"
            />
            <Select
              label="Type"
              options={TYPE_OPTIONS}
              value={filters.type}
              onChange={v => setFilter('type', v)}
              placeholder="All"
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
            <div className="history-page__filters-clear" style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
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
          className="history-page__error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={loadHistory}>Retry</Button>
        </motion.div>
      )}

      {loading && records.length === 0 ? (
        <div className="history-page__skeleton">
          <TableSkeleton rows={8} cols={6} />
        </div>
      ) : !loading && records.length === 0 ? (
        <EmptyState
          title="No history records"
          description="Activity history will appear here once actions are performed."
          icon={<HistoryIcon size={48} />}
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
            emptyMessage="No history records found"
          />
        </div>
      )}

      <div className="history-page__pagination">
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
