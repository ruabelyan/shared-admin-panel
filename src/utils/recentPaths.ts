const KEY = 'admin.commandPalette.recentPaths';
const MAX = 5;
const ALLOWED_PATHS = ['/dashboard', '/profile', '/users', '/clients', '/history', '/reports', '/notifications', '/settings'];

export function getRecentPaths(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((p: string) => ALLOWED_PATHS.includes(p)) : [];
  } catch {
    return [];
  }
}

export function pushRecentPath(pathname: string): void {
  const path = pathname.split('?')[0];
  if (!ALLOWED_PATHS.includes(path)) return;
  const current = getRecentPaths();
  const next = [path, ...current.filter((p) => p !== path)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}
