import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Clock, RotateCcw, Settings as SettingsIcon, FileText } from 'lucide-react';
import { Button, Input, Select, Breadcrumbs, Table } from '../../design-system';
import type { SelectOption } from '../../design-system';
import { getSessionTimeoutMinutes, setSessionTimeoutMinutes } from '../../hooks/useSessionTimeout';
import {
  getDefaultTablePageSize,
  setDefaultTablePageSize,
  getDateFormat,
  setDateFormat as persistDateFormat,
  getTimezone,
  setTimezone as persistTimezone,
  type DateFormatPreference,
  type TimezonePreference,
} from '../../utils/userPreferences';
import './Settings.css';

const TIMEOUT_OPTIONS: SelectOption[] = [
  { value: '5', label: '5 minutes' },
  { value: '10', label: '10 minutes' },
  { value: '15', label: '15 minutes' },
  { value: '20', label: '20 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '1 hour' },
  { value: '120', label: '2 hours' },
  { value: 'custom', label: 'Custom' },
];

const PAGE_SIZE_OPTIONS: SelectOption[] = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
];

const DATE_FORMAT_OPTIONS: SelectOption[] = [
  { value: 'locale', label: 'Browser default' },
  { value: 'MM/dd/yyyy', label: 'MM/dd/yyyy' },
  { value: 'dd/MM/yyyy', label: 'dd/MM/yyyy' },
  { value: 'yyyy-MM-dd', label: 'yyyy-MM-dd' },
];

const TIMEZONE_OPTIONS: SelectOption[] = [
  { value: 'local', label: 'Local' },
  { value: 'UTC', label: 'UTC' },
];

// Mock audit log (replace with API when backend supports it)
const MOCK_AUDIT_LOG = [
  { id: '1', who: 'Admin User', action: 'Updated user role', target: 'Jane Editor', when: '2026-03-14T10:30:00Z' },
  { id: '2', who: 'Jane Editor', action: 'Created client', target: 'John Doe', when: '2026-03-14T09:15:00Z' },
  { id: '3', who: 'Admin User', action: 'Changed settings', target: 'Session timeout', when: '2026-03-13T16:00:00Z' },
  { id: '4', who: 'System', action: 'User logged in', target: 'Admin User', when: '2026-03-14T08:00:00Z' },
  { id: '5', who: 'Admin User', action: 'Deleted notification', target: '—', when: '2026-03-13T14:22:00Z' },
];

const formatAuditDate = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const Settings: React.FC = () => {
  const [timeoutMinutes, setTimeoutMinutes] = useState(String(getSessionTimeoutMinutes()));
  const [customMinutes, setCustomMinutes] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [saved, setSaved] = useState(false);

  const [pageSize, setPageSize] = useState(String(getDefaultTablePageSize()));
  const [dateFormat, setDateFormatState] = useState<DateFormatPreference>(getDateFormat());
  const [timezone, setTimezoneState] = useState<TimezonePreference>(getTimezone());
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    const current = String(getSessionTimeoutMinutes());
    const isPreset = TIMEOUT_OPTIONS.some(o => o.value === current);
    if (isPreset) {
      setTimeoutMinutes(current);
      setIsCustom(false);
    } else {
      setTimeoutMinutes('custom');
      setCustomMinutes(current);
      setIsCustom(true);
    }
  }, []);

  const handleSelectChange = (value: string) => {
    setTimeoutMinutes(value);
    setIsCustom(value === 'custom');
    if (value !== 'custom') {
      setCustomMinutes('');
    }
    setSaved(false);
  };

  const handleSave = () => {
    const minutes = isCustom ? Number(customMinutes) : Number(timeoutMinutes);
    if (!minutes || minutes < 1 || minutes > 1440) return;
    setSessionTimeoutMinutes(minutes);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setSessionTimeoutMinutes(10);
    setTimeoutMinutes('10');
    setIsCustom(false);
    setCustomMinutes('');
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const currentValue = isCustom ? Number(customMinutes) : Number(timeoutMinutes);
  const isValid = currentValue >= 1 && currentValue <= 1440;

  const handleSavePrefs = () => {
    setDefaultTablePageSize(Number(pageSize));
    persistDateFormat(dateFormat);
    persistTimezone(timezone);
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 3000);
  };

  return (
    <div className="settings-page">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Settings' }]} />
      <div className="settings-page__header">
        <motion.h1
          className="settings-page__title"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          Settings
        </motion.h1>
        <p className="settings-page__subtitle">Manage application settings</p>
      </div>

      <motion.div
        className="settings-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="settings-card__header">
          <div className="settings-card__icon">
            <Clock size={20} />
          </div>
          <div>
            <h3 className="settings-card__title">Session Expiration</h3>
            <p className="settings-card__desc">
              Set the idle timeout duration. Users will be logged out after this period of inactivity.
            </p>
          </div>
        </div>

        <div className="settings-card__body">
          <div className="settings-card__field">
            <Select
              label="Timeout Duration"
              options={TIMEOUT_OPTIONS}
              value={timeoutMinutes}
              onChange={handleSelectChange}
              fullWidth
            />
          </div>

          {isCustom && (
            <motion.div
              className="settings-card__field"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.2 }}
            >
              <Input
                label="Custom Duration (minutes)"
                type="number"
                value={customMinutes}
                onChange={e => { setCustomMinutes(e.target.value); setSaved(false); }}
                placeholder="Enter minutes (1–1440)"
                fullWidth
                inputSize="sm"
              />
              {customMinutes && !isValid && (
                <span className="settings-card__error">Must be between 1 and 1440 minutes</span>
              )}
            </motion.div>
          )}

          <div className="settings-card__info">
            <Clock size={14} />
            <span>
              Current setting: <strong>{getSessionTimeoutMinutes()} minutes</strong>
            </span>
          </div>
        </div>

        <div className="settings-card__actions">
          <Button
            variant="default"
            size="sm"
            icon={<RotateCcw size={14} />}
            onClick={handleReset}
          >
            Reset to Default
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Save size={14} />}
            onClick={handleSave}
            disabled={!isValid}
          >
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>
      </motion.div>

      {/* User preferences */}
      <motion.div
        className="settings-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="settings-card__header">
          <div className="settings-card__icon">
            <SettingsIcon size={20} />
          </div>
          <div>
            <h3 className="settings-card__title">User preferences</h3>
            <p className="settings-card__desc">
              Default table page size, date format, and timezone. Table page size applies on next page load.
            </p>
          </div>
        </div>
        <div className="settings-card__body">
          <div className="settings-card__field">
            <Select
              label="Default table page size"
              options={PAGE_SIZE_OPTIONS}
              value={pageSize}
              onChange={(v) => { setPageSize(v); setPrefsSaved(false); }}
              fullWidth
            />
          </div>
          <div className="settings-card__field">
            <Select
              label="Date format"
              options={DATE_FORMAT_OPTIONS}
              value={dateFormat}
              onChange={(v) => { setDateFormatState(v as DateFormatPreference); setPrefsSaved(false); }}
              fullWidth
            />
          </div>
          <div className="settings-card__field">
            <Select
              label="Timezone"
              options={TIMEZONE_OPTIONS}
              value={timezone}
              onChange={(v) => { setTimezoneState(v as TimezonePreference); setPrefsSaved(false); }}
              fullWidth
            />
          </div>
        </div>
        <div className="settings-card__actions">
          <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={handleSavePrefs}>
            {prefsSaved ? 'Saved!' : 'Save preferences'}
          </Button>
        </div>
      </motion.div>

      {/* Audit log */}
      <motion.div
        className="settings-card settings-card--audit"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="settings-card__header">
          <div className="settings-card__icon">
            <FileText size={20} />
          </div>
          <div>
            <h3 className="settings-card__title">Audit log</h3>
            <p className="settings-card__desc">
              Who changed what and when. When the backend supports it, this will show live audit data.
            </p>
          </div>
        </div>
        <div className="settings-card__body settings-card__body--table">
          <Table
            columns={[
              { key: 'who', title: 'User' },
              { key: 'action', title: 'Action' },
              { key: 'target', title: 'Target' },
              { key: 'when', title: 'When', render: (val) => formatAuditDate(val as string) },
            ]}
            data={MOCK_AUDIT_LOG}
            emptyMessage="No audit entries yet"
          />
        </div>
      </motion.div>
    </div>
  );
};
