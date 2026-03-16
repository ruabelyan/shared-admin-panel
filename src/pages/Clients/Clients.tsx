import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Phone, Mail, Plus, Trash2, Filter, X, Eye, ChevronDown, ChevronUp, MoreVertical, Columns3, Download, Bookmark, UserCheck } from 'lucide-react';
import {
  Button, Input, Table, Badge, Avatar, Pagination, Spinner, ConfirmDialog, Select, Checkbox,
  Breadcrumbs, EmptyState, TableSkeleton,
} from '../../design-system';
import type { Column, SelectOption } from '../../design-system';
import { exportToCSV } from '../../utils/csvExport';
import { useDebounce } from '../../hooks/useDebounce';
import { getSavedFilters, saveFilter, removeSavedFilter, type SavedFilterItem } from '../../utils/savedFilters';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  fetchClients, deleteClientLocal,
  setCurrentPage, setPageSize, setSort,
  ClientRecord,
} from '../../store/slices/clientsSlice';
import { addToast } from '../../store/slices/uiSlice';
import { clientService, ClientCreateRequest } from '../../services/clientService';
import { settingsService } from '../../services/settingsService';
import { ClientFormModal } from './ClientFormModal';
import './Clients.css';

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const STATUS_OPTIONS: SelectOption[] = [
  { value: '', label: 'All' },
  { value: '1', label: 'Active' },
  { value: '2', label: 'Inactive' },
];

interface ClientFilters {
  nameENG: string;
  surnameENG: string;
  patronymicENG: string;
  passportOrIdNumber: string;
  ssn: string;
  dateOfBirth: string;
  state: string;
  createdByUserId: string;
  agentUserId: string;
}

const emptyFilters: ClientFilters = {
  nameENG: '',
  surnameENG: '',
  patronymicENG: '',
  passportOrIdNumber: '',
  ssn: '',
  dateOfBirth: '',
  state: '',
  createdByUserId: '',
  agentUserId: '',
};

const CLIENT_COLUMN_OPTIONS: { key: string; label: string }[] = [
  { key: 'nameENG', label: 'Client' },
  { key: 'contact', label: 'Contact' },
  { key: 'passportOrIdNumber', label: 'ID / Passport' },
  { key: 'occupation', label: 'Occupation' },
  { key: 'status', label: 'Status' },
  { key: 'creationDate', label: 'Created' },
];

export const Clients: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const userId = useAppSelector(s => s.auth.user?.id || '');
  const {
    clients, totalCount, loading, error,
    currentPage, pageSize, sortKey, sortDir,
  } = useAppSelector(s => s.clients);

  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClientRecord | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<ClientFilters>({ ...emptyFilters });
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(['nameENG', 'contact', 'passportOrIdNumber', 'occupation', 'status', 'creationDate', 'actions']);
  const [showColumnsPopover, setShowColumnsPopover] = useState(false);
  const [rowMenuOpen, setRowMenuOpen] = useState<string | number | null>(null);
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [savedFilters, setSavedFilters] = useState<SavedFilterItem<ClientFilters>[]>([]);
  const savedFiltersRef = useRef<HTMLDivElement>(null);
  const columnsPopoverRef = useRef<HTMLDivElement>(null);

  const debouncedFilters = useDebounce(filters, 300);
  const SAVED_FILTERS_KEY = 'clients';

  // Dropdown data for filters
  const [agentOptions, setAgentOptions] = useState<SelectOption[]>([{ value: '', label: 'All' }]);
  const [userOptions, setUserOptions] = useState<SelectOption[]>([{ value: '', label: 'All' }]);

  // Open add modal when navigated with ?add=1 (e.g. from command palette)
  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setShowForm(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (columnsPopoverRef.current && !columnsPopoverRef.current.contains(e.target as Node)) {
        setShowColumnsPopover(false);
      }
    };
    if (showColumnsPopover) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showColumnsPopover]);

  useEffect(() => {
    const closeRowMenu = () => setRowMenuOpen(null);
    if (rowMenuOpen !== null) {
      document.addEventListener('mousedown', closeRowMenu);
      return () => document.removeEventListener('mousedown', closeRowMenu);
    }
  }, [rowMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (savedFiltersRef.current && !savedFiltersRef.current.contains(e.target as Node)) {
        setShowSavedFilters(false);
      }
    };
    if (showSavedFilters) {
      setSavedFilters(getSavedFilters<ClientFilters>(SAVED_FILTERS_KEY));
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSavedFilters]);

  // Load dropdown data once
  useEffect(() => {
    settingsService.getAgents().then(res => {
      if (res?.data && Array.isArray(res.data)) {
        const opts = res.data.map((a: any) => ({
          value: a.id ?? a.userId ?? '',
          label: a.fullName ?? a.name ?? '',
        }));
        setAgentOptions([{ value: '', label: 'All' }, ...opts]);
        setUserOptions([{ value: '', label: 'All' }, ...opts]);
      }
    }).catch(() => {});
  }, []);

  const setFilter = (key: keyof ClientFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const buildFilters = useCallback(() => {
    const f = debouncedFilters;
    const result: { field: string; value: string }[] = [];
    if (f.nameENG.trim()) result.push({ field: 'nameENG', value: f.nameENG.trim() });
    if (f.surnameENG.trim()) result.push({ field: 'surnameENG', value: f.surnameENG.trim() });
    if (f.patronymicENG.trim()) result.push({ field: 'patronymicENG', value: f.patronymicENG.trim() });
    if (f.passportOrIdNumber.trim()) result.push({ field: 'passportOrIdNumber', value: f.passportOrIdNumber.trim() });
    if (f.ssn.trim()) result.push({ field: 'ssn', value: f.ssn.trim() });
    if (f.dateOfBirth) result.push({ field: 'dateOfBirth', value: f.dateOfBirth });
    if (f.state) result.push({ field: 'state', value: f.state });
    if (f.createdByUserId) result.push({ field: 'createdByUserId', value: f.createdByUserId });
    if (f.agentUserId) result.push({ field: 'agentUserId', value: f.agentUserId });
    return result;
  }, [debouncedFilters]);

  const loadClients = useCallback(() => {
    dispatch(fetchClients({
      userId,
      pageNumber: currentPage,
      pageSize,
      sortBy: sortKey,
      desc: sortDir === 'desc',
      filters: buildFilters(),
    }));
  }, [dispatch, userId, currentPage, pageSize, sortKey, sortDir, buildFilters]);

  useEffect(() => {
    if (userId) loadClients();
  }, [loadClients, userId]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleClearFilters = () => {
    setFilters({ ...emptyFilters });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  const toggleColumn = (key: string) => {
    if (key === 'actions') return;
    setVisibleColumnKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleSaveCurrentFilter = () => {
    const name = window.prompt('Filter name', 'Clients this month');
    if (!name?.trim()) return;
    saveFilter<ClientFilters>(SAVED_FILTERS_KEY, name.trim(), { ...filters });
    setSavedFilters(getSavedFilters<ClientFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: `Saved filter "${name.trim()}"` }));
    setShowSavedFilters(false);
  };

  const handleApplySavedFilter = (item: SavedFilterItem<ClientFilters>) => {
    setFilters({ ...item.filters });
    setShowSavedFilters(false);
  };

  const handleRemoveSavedFilter = (id: string) => {
    removeSavedFilter(SAVED_FILTERS_KEY, id);
    setSavedFilters(getSavedFilters<ClientFilters>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: 'Filter removed' }));
  };

  const handleExportCSV = () => {
    exportToCSV(
      clients,
      [
        { key: 'nameENG', label: 'Name' },
        { key: 'surnameENG', label: 'Surname' },
        { key: 'clientCode', label: 'Client Code' },
        { key: 'email', label: 'Email' },
        { key: 'mobileCode', label: 'Mobile Code' },
        { key: 'mobileNumber', label: 'Mobile Number' },
        { key: 'passportOrIdNumber', label: 'ID / Passport' },
        { key: 'occupation', label: 'Occupation' },
        { key: 'status', label: 'Status' },
        { key: 'creationDate', label: 'Created' },
      ],
      'clients-export'
    );
    dispatch(addToast({ type: 'success', message: 'Clients exported to CSV' }));
  };

  const handleCreate = async (data: ClientCreateRequest) => {
    setCreating(true);
    try {
      await clientService.create(data);
      dispatch(addToast({ type: 'success', message: 'Client created successfully' }));
      setShowForm(false);
      loadClients();
    } catch (err: any) {
      dispatch(addToast({ type: 'error', message: err.message || 'Failed to create client' }));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await clientService.remove(deleteTarget.id);
      dispatch(deleteClientLocal(deleteTarget.id));
      dispatch(addToast({ type: 'success', message: `${deleteTarget.nameENG} has been deleted` }));
      setDeleteTarget(null);
    } catch (err: any) {
      dispatch(addToast({ type: 'error', message: err.message || 'Failed to delete client' }));
    }
  };

  const allColumns: Column<ClientRecord>[] = [
    {
      key: 'nameENG',
      title: 'Client',
      sortable: true,
      render: (_, row) => (
        <div className="clients__cell-user">
          <Avatar name={`${row.nameENG} ${row.surnameENG}`} size={32} />
          <div>
            <div className="clients__cell-name">{row.nameENG} {row.surnameENG}</div>
            <div className="clients__cell-sub">{row.clientCode}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      title: 'Contact',
      render: (_, row) => (
        <div className="clients__cell-contact">
          {row.email && (
            <span className="clients__cell-contact-item">
              <Mail size={12} /> {row.email}
            </span>
          )}
          {row.mobileNumber && (
            <span className="clients__cell-contact-item">
              <Phone size={12} /> {row.mobileCode}{row.mobileNumber}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'passportOrIdNumber',
      title: 'ID / Passport',
      render: (val) => <span className="clients__cell-mono">{val || '—'}</span>,
    },
    {
      key: 'occupation',
      title: 'Occupation',
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (val) => (
        <Badge variant={val === 'active' ? 'success' : 'default'} dot>
          {val === 'active' ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'creationDate',
      title: 'Created',
      sortable: true,
      render: (val) => formatDate(val as string),
    },
    {
      key: 'actions',
      title: '',
      width: '56px',
      render: (_, row) => (
        <div className="clients__actions">
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon={<MoreVertical size={16} />}
            onClick={(e) => {
              e.stopPropagation();
              setRowMenuOpen(prev => (prev === row.id ? null : row.id));
            }}
          />
          <AnimatePresence>
            {rowMenuOpen === row.id && (
              <>
                <div
                  className="clients__row-menu-backdrop"
                  onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); }}
                />
                <motion.div
                  className="clients__row-menu"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                >
                  <button
                    type="button"
                    className="clients__row-menu-item"
                    onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); navigate(`/clients/${row.id}`); }}
                  >
                    <Eye size={14} /> View
                  </button>
                  <button
                    type="button"
                    className="clients__row-menu-item clients__row-menu-item--danger"
                    onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); setDeleteTarget(row); }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      ),
    },
  ];

  const columns = allColumns.filter(c => visibleColumnKeys.includes(c.key));

  return (
    <div className="clients-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Clients' }]} />
      <div className="clients-page__header">
        <div>
          <motion.h1
            className="clients-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Clients
          </motion.h1>
          <p className="clients-page__subtitle">{totalCount} clients total</p>
        </div>
        <div className="clients-page__header-actions">
          <div className="clients-page__header-buttons" ref={columnsPopoverRef}>
            <Button
              variant="default"
              icon={<Columns3 size={14} />}
              onClick={() => setShowColumnsPopover(!showColumnsPopover)}
            >
              Columns
            </Button>
            {showColumnsPopover && (
              <div className="clients-page__columns-popover">
                {CLIENT_COLUMN_OPTIONS.map(opt => (
                  <label key={opt.key} className="clients-page__columns-option">
                    <Checkbox
                      checked={visibleColumnKeys.includes(opt.key)}
                      onChange={() => toggleColumn(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <Button
            variant="default"
            icon={<Download size={14} />}
            onClick={handleExportCSV}
            disabled={clients.length === 0}
          >
            Export CSV
          </Button>
          <div className="clients-page__header-buttons" ref={savedFiltersRef}>
            <Button
              variant="default"
              icon={<Bookmark size={14} />}
              onClick={() => setShowSavedFilters(!showSavedFilters)}
            >
              Saved {savedFilters.length > 0 ? `(${savedFilters.length})` : ''}
            </Button>
            {showSavedFilters && (
              <div className="clients-page__saved-popover">
                <div className="clients-page__saved-list">
                  {savedFilters.length === 0 ? (
                    <p className="clients-page__saved-empty">No saved filters</p>
                  ) : (
                    savedFilters.map(item => (
                      <div key={item.id} className="clients-page__saved-item">
                        <button type="button" className="clients-page__saved-apply" onClick={() => handleApplySavedFilter(item)}>
                          {item.name}
                        </button>
                        <button type="button" className="clients-page__saved-delete" onClick={() => handleRemoveSavedFilter(item.id)} aria-label="Remove filter">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <button type="button" className="clients-page__saved-save" onClick={handleSaveCurrentFilter}>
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
            onClick={loadClients}
            loading={loading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setShowForm(true)}
          >
            Add Client
          </Button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          className="clients-page__filters"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
        >
          <div className="clients-page__filters-row">
            <Input
              label="Name"
              placeholder="Type Name"
              value={filters.nameENG}
              onChange={e => setFilter('nameENG', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="Surname"
              placeholder="Type Surname"
              value={filters.surnameENG}
              onChange={e => setFilter('surnameENG', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="Patronymic"
              placeholder="Type Patronymic"
              value={filters.patronymicENG}
              onChange={e => setFilter('patronymicENG', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="Passport"
              placeholder="Type Passport"
              value={filters.passportOrIdNumber}
              onChange={e => setFilter('passportOrIdNumber', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Input
              label="SSN"
              placeholder="Type SSN"
              value={filters.ssn}
              onChange={e => setFilter('ssn', e.target.value)}
              inputSize="sm"
              fullWidth
            />
          </div>
          <div className="clients-page__filters-row">
            <Input
              label="Date of Birth"
              type="date"
              value={filters.dateOfBirth}
              onChange={e => setFilter('dateOfBirth', e.target.value)}
              inputSize="sm"
              fullWidth
            />
            <Select
              label="Status"
              options={STATUS_OPTIONS}
              value={filters.state}
              onChange={v => setFilter('state', v)}
              placeholder="All"
              fullWidth
              size="sm"
            />
            <Select
              label="Created By"
              options={userOptions}
              value={filters.createdByUserId}
              onChange={v => setFilter('createdByUserId', v)}
              placeholder="All"
              fullWidth
              size="sm"
            />
            <Select
              label="Relationship Manager"
              options={agentOptions}
              value={filters.agentUserId}
              onChange={v => setFilter('agentUserId', v)}
              placeholder="All"
              fullWidth
              size="sm"
            />
            {hasActiveFilters && (
              <div className="clients-page__filters-clear">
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
          </div>
        </motion.div>
      )}

      {error && (
        <motion.div
          className="clients-page__error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={loadClients}>Retry</Button>
        </motion.div>
      )}

      {loading && clients.length === 0 ? (
        <div className="clients-page__skeleton">
          <TableSkeleton rows={8} cols={5} />
        </div>
      ) : !loading && clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          description="Add your first client to get started."
          actionLabel="Add Client"
          onAction={() => setShowForm(true)}
          icon={<UserCheck size={48} />}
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
            data={clients}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={(key) => dispatch(setSort(key))}
            emptyMessage="No clients found"
            stickyHeader
          />
        </div>
      )}

      <div className="clients-page__pagination">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={p => dispatch(setCurrentPage(p))}
          pageSize={pageSize}
          onPageSizeChange={s => dispatch(setPageSize(s))}
        />
      </div>

      <ClientFormModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreate}
        loading={creating}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Client"
        message={`Are you sure you want to delete ${deleteTarget?.nameENG} ${deleteTarget?.surnameENG}? This action can't be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
