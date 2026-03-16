const STORAGE_PREFIX = 'admin-saved-filters-';

export interface SavedFilterItem<T> {
  id: string;
  name: string;
  filters: T;
  createdAt: number;
}

export function getSavedFilters<T>(pageKey: string): SavedFilterItem<T>[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + pageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedFilterItem<T>[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFilter<T>(pageKey: string, name: string, filters: T): SavedFilterItem<T> {
  const list = getSavedFilters<T>(pageKey);
  const item: SavedFilterItem<T> = {
    id: `saved-${Date.now()}`,
    name,
    filters,
    createdAt: Date.now(),
  };
  list.push(item);
  localStorage.setItem(STORAGE_PREFIX + pageKey, JSON.stringify(list));
  return item;
}

export function removeSavedFilter(pageKey: string, id: string): void {
  const list = getSavedFilters(pageKey).filter((s: SavedFilterItem<unknown>) => s.id !== id);
  localStorage.setItem(STORAGE_PREFIX + pageKey, JSON.stringify(list));
}

export function getSavedFilterById<T>(pageKey: string, id: string): SavedFilterItem<T> | undefined {
  return getSavedFilters<T>(pageKey).find(s => s.id === id);
}
