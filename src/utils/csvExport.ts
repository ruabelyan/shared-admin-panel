/**
 * Export an array of objects to CSV and trigger download.
 * @param rows Array of row objects
 * @param columns Array of { key, label } for CSV header and cell values
 * @param filename Download filename (without extension)
 */
export function exportToCSV<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; label: string }[],
  filename: string = 'export'
): void {
  const escape = (val: unknown): string => {
    if (val == null) return '';
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const header = columns.map(c => escape(c.label)).join(',');
  const body = rows.map(row =>
    columns.map(c => escape(row[c.key])).join(',')
  ).join('\n');

  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
