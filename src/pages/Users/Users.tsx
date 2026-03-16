import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, RefreshCw, Filter, ChevronDown, ChevronUp, Eye, MoreVertical, Columns3, Download, Bookmark, Users as UsersIcon } from 'lucide-react';
import {
  Button, Input, Table, Badge, Avatar, Pagination, ConfirmDialog, Spinner, Checkbox,
  Breadcrumbs, EmptyState, TableSkeleton,
} from '../../design-system';
import type { Column } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  fetchUsers, deleteUserLocal,
  setSearchQuery, setCurrentPage, setPageSize, setSort,
  UserRecord,
} from '../../store/slices/usersSlice';
import { addToast } from '../../store/slices/uiSlice';
import { exportToCSV } from '../../utils/csvExport';
import { useDebounce } from '../../hooks/useDebounce';
import { getSavedFilters, saveFilter, removeSavedFilter, type SavedFilterItem } from '../../utils/savedFilters';
import { UserFormModal } from './UserFormModal';
import './Users.css';

const SAVED_FILTERS_KEY = 'users';
type UsersSavedFilter = { searchQuery: string };

const USER_COLUMN_OPTIONS: { key: string; label: string }[] = [
  { key: 'name', label: 'User' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
];

export const Users: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const {
    users, totalCount, loading, error,
    searchQuery, currentPage, pageSize, sortKey, sortDir,
  } = useAppSelector(s => s.users);

  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<UserRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(['name', 'role', 'status', 'actions']);
  const [showColumnsPopover, setShowColumnsPopover] = useState(false);
  const [rowMenuOpen, setRowMenuOpen] = useState<string | null>(null);
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const savedFiltersRef = useRef<HTMLDivElement>(null);
  const columnsPopoverRef = useRef<HTMLDivElement>(null);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [savedFilters, setSavedFilters] = useState<SavedFilterItem<UsersSavedFilter>[]>(() => getSavedFilters<UsersSavedFilter>(SAVED_FILTERS_KEY));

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
    if (rowMenuOpen) {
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
      setSavedFilters(getSavedFilters<UsersSavedFilter>(SAVED_FILTERS_KEY));
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSavedFilters]);

  const handleSaveCurrentFilter = () => {
    const name = window.prompt('Filter name', 'Active users');
    if (!name?.trim()) return;
    saveFilter<UsersSavedFilter>(SAVED_FILTERS_KEY, name.trim(), { searchQuery });
    setSavedFilters(getSavedFilters<UsersSavedFilter>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: `Saved filter "${name.trim()}"` }));
    setShowSavedFilters(false);
  };

  const handleApplySavedFilter = (item: SavedFilterItem<UsersSavedFilter>) => {
    dispatch(setSearchQuery(item.filters.searchQuery ?? ''));
    setShowSavedFilters(false);
  };

  const handleRemoveSavedFilter = (id: string) => {
    removeSavedFilter(SAVED_FILTERS_KEY, id);
    setSavedFilters(getSavedFilters<UsersSavedFilter>(SAVED_FILTERS_KEY));
    dispatch(addToast({ type: 'success', message: 'Filter removed' }));
  };

  // Build filters from debounced search query (reduces API calls while typing)
  const buildFilters = useCallback(() => {
    const filters: { field: string; value: string }[] = [];
    if (debouncedSearchQuery.trim()) {
      filters.push({ field: 'name', value: debouncedSearchQuery.trim() });
    }
    return filters;
  }, [debouncedSearchQuery]);

  // Fetch users when params change
  const loadUsers = useCallback(() => {
    dispatch(fetchUsers({
      pageNumber: currentPage,
      pageSize,
      sortBy: sortKey,
      desc: sortDir === 'desc',
      filters: buildFilters(),
    }));
  }, [dispatch, currentPage, pageSize, sortKey, sortDir, buildFilters]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const toggleColumn = (key: string) => {
    if (key === 'actions') return;
    setVisibleColumnKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };
  const handleExportCSV = () => {
    exportToCSV(
      users,
      [
        { key: 'name', label: 'Name' },
        { key: 'surname', label: 'Surname' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status' },
      ],
      'users-export'
    );
    dispatch(addToast({ type: 'success', message: 'Users exported to CSV' }));
  };

  const allColumns: Column<UserRecord>[] = [
    {
      key: 'name',
      title: 'User',
      sortable: true,
      render: (_, row) => (
        <div className="users__cell-user">
          <Avatar name={`${row.name} ${row.surname}`} src={row.image || undefined} size={32} />
          <div>
            <div className="users__cell-name">{row.name} {row.surname}</div>
            <div className="users__cell-email">{row.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'role', title: 'Role', sortable: true },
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
      key: 'actions',
      title: '',
      width: '56px',
      render: (_, row) => (
        <div className="users__actions">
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
                  className="users__row-menu-backdrop"
                  onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); }}
                />
                <motion.div
                  className="users__row-menu"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                >
                  <button
                    type="button"
                    className="users__row-menu-item"
                    onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); navigate(`/users/${row.id}`); }}
                  >
                    <Eye size={14} /> View
                  </button>
                  <button
                    type="button"
                    className="users__row-menu-item"
                    onClick={(e) => { e.stopPropagation(); setRowMenuOpen(null); setEditUser(row); setShowForm(true); }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="users__row-menu-item users__row-menu-item--danger"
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

  const handleAdd = () => {
    // UserFormModal already called the API and showed toast, just refetch
    loadUsers();
  };

  const handleEdit = (data: Omit<UserRecord, 'id' | 'createdAt'>) => {
    if (editUser) {
      dispatch(addToast({ type: 'success', message: 'User updated successfully' }));
      setEditUser(null);
      loadUsers();
    }
  };

  const handleDelete = () => {
    if (deleteTarget) {
      // Optimistic remove from list
      dispatch(deleteUserLocal(deleteTarget.id));
      dispatch(addToast({ type: 'success', message: `${deleteTarget.name} has been deleted` }));
      setDeleteTarget(null);
    }
  };

  return (
    <div className="users-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Users' }]} />
      <div className="users-page__header">
        <div>
          <motion.h1
            className="users-page__title"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Users
          </motion.h1>
          <p className="users-page__subtitle">{totalCount} users total</p>
        </div>
        <div className="users-page__header-actions">
          <div className="users-page__header-buttons" ref={columnsPopoverRef}>
            <Button
              variant="default"
              icon={<Columns3 size={14} />}
              onClick={() => setShowColumnsPopover(!showColumnsPopover)}
            >
              Columns
            </Button>
            {showColumnsPopover && (
              <div className="users-page__columns-popover">
                {USER_COLUMN_OPTIONS.map(opt => (
                  <label key={opt.key} className="users-page__columns-option">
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
            disabled={users.length === 0}
          >
            Export CSV
          </Button>
          <div className="users-page__header-buttons" ref={savedFiltersRef}>
            <Button
              variant="default"
              icon={<Bookmark size={14} />}
              onClick={() => setShowSavedFilters(!showSavedFilters)}
            >
              Saved {savedFilters.length > 0 ? `(${savedFilters.length})` : ''}
            </Button>
            {showSavedFilters && (
              <div className="users-page__saved-popover">
                <div className="users-page__saved-list">
                  {savedFilters.length === 0 ? (
                    <p className="users-page__saved-empty">No saved filters</p>
                  ) : (
                    savedFilters.map(item => (
                      <div key={item.id} className="users-page__saved-item">
                        <button
                          type="button"
                          className="users-page__saved-apply"
                          onClick={() => handleApplySavedFilter(item)}
                        >
                          {item.name}
                        </button>
                        <button
                          type="button"
                          className="users-page__saved-delete"
                          onClick={(e) => { e.stopPropagation(); handleRemoveSavedFilter(item.id); }}
                          aria-label="Remove filter"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <button
                  type="button"
                  className="users-page__saved-save"
                  onClick={handleSaveCurrentFilter}
                >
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
            onClick={loadUsers}
            loading={loading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => { setEditUser(null); setShowForm(true); }}
          >
            Add User
          </Button>
        </div>
      </div>

      {showFilters && (
        <motion.div
          className="users-page__filters"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
        >
          <Input
            placeholder="Search users..."
            icon={<Search size={16} />}
            value={searchQuery}
            onChange={e => dispatch(setSearchQuery(e.target.value))}
            inputSize="sm"
            fullWidth
          />
        </motion.div>
      )}

      {error && (
        <motion.div
          className="users-page__error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={loadUsers}>Retry</Button>
        </motion.div>
      )}

      {loading && users.length === 0 ? (
        <div className="users-page__skeleton">
          <TableSkeleton rows={8} cols={4} />
        </div>
      ) : !loading && users.length === 0 ? (
        <EmptyState
          title="No users yet"
          description="Get started by adding your first user to the system."
          actionLabel="Add User"
          onAction={() => { setEditUser(null); setShowForm(true); }}
          icon={<UsersIcon size={48} />}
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
            data={users}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={(key) => dispatch(setSort(key))}
            emptyMessage="No users found"
            stickyHeader
          />
        </div>
      )}

      <div className="users-page__pagination">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={p => dispatch(setCurrentPage(p))}
          pageSize={pageSize}
          onPageSizeChange={s => dispatch(setPageSize(s))}
        />
      </div>

      <UserFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditUser(null); }}
        onSubmit={editUser ? handleEdit : handleAdd}
        initialData={editUser}
        title={editUser ? 'Edit User' : 'Add New User'}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${deleteTarget?.name} ${deleteTarget?.surname || ''}? This action can't be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
