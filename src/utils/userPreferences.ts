/**
 * User preferences (persisted in localStorage).
 * Used for default table page size, date format, timezone.
 */

const KEY_PREFIX = 'admin.preferences.';

export const DEFAULT_TABLE_PAGE_SIZE = 10;
export const DEFAULT_DATE_FORMAT = 'locale'; // 'locale' | 'MM/dd/yyyy' | 'dd/MM/yyyy' | 'yyyy-MM-dd'
export const DEFAULT_TIMEZONE = 'local'; // 'local' | 'UTC' | IANA string

export type DateFormatPreference = 'locale' | 'MM/dd/yyyy' | 'dd/MM/yyyy' | 'yyyy-MM-dd';
export type TimezonePreference = 'local' | 'UTC';

export interface UserPreferences {
  defaultTablePageSize: number;
  dateFormat: DateFormatPreference;
  timezone: TimezonePreference;
}

function getNumber(key: string, defaultVal: number, min: number, max: number): number {
  const raw = localStorage.getItem(KEY_PREFIX + key);
  const num = raw ? Number(raw) : defaultVal;
  return Number.isFinite(num) && num >= min && num <= max ? num : defaultVal;
}

function getString(key: string, defaultVal: string, allowed: string[]): string {
  const raw = localStorage.getItem(KEY_PREFIX + key);
  return raw && allowed.includes(raw) ? raw : defaultVal;
}

export function getDefaultTablePageSize(): number {
  return getNumber('defaultTablePageSize', DEFAULT_TABLE_PAGE_SIZE, 5, 100);
}

export function setDefaultTablePageSize(size: number): void {
  const val = Math.max(5, Math.min(100, size));
  localStorage.setItem(KEY_PREFIX + 'defaultTablePageSize', String(val));
}

export function getDateFormat(): DateFormatPreference {
  return getString('dateFormat', DEFAULT_DATE_FORMAT, [
    'locale',
    'MM/dd/yyyy',
    'dd/MM/yyyy',
    'yyyy-MM-dd',
  ]) as DateFormatPreference;
}

export function setDateFormat(format: DateFormatPreference): void {
  localStorage.setItem(KEY_PREFIX + 'dateFormat', format);
}

export function getTimezone(): TimezonePreference {
  return getString('timezone', DEFAULT_TIMEZONE, ['local', 'UTC']) as TimezonePreference;
}

export function setTimezone(tz: TimezonePreference): void {
  localStorage.setItem(KEY_PREFIX + 'timezone', tz);
}

export function getPreferences(): UserPreferences {
  return {
    defaultTablePageSize: getDefaultTablePageSize(),
    dateFormat: getDateFormat(),
    timezone: getTimezone(),
  };
}

export function setPreferences(prefs: Partial<UserPreferences>): void {
  if (prefs.defaultTablePageSize != null) setDefaultTablePageSize(prefs.defaultTablePageSize);
  if (prefs.dateFormat != null) setDateFormat(prefs.dateFormat);
  if (prefs.timezone != null) setTimezone(prefs.timezone);
}

// ── Remember me (session) ─────────────────────────────────────

const REMEMBER_ME_KEY = KEY_PREFIX + 'rememberMe';

export function getRememberMe(): boolean {
  return localStorage.getItem(REMEMBER_ME_KEY) === 'true';
}

export function setRememberMe(value: boolean): void {
  localStorage.setItem(REMEMBER_ME_KEY, value ? 'true' : 'false');
}
