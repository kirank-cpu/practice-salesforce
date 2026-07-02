// Pure formatting, id, date, and display helpers shared across the app.

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function makeId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(days) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

export function money(value) {
  return `$${Number(value || 0).toLocaleString('en-US')}`;
}

export function formatBytes(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function initials(name) {
  return String(name || 'Demo Admin')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function recordDisplayName(collection, record, db) {
  if (!record) return '';
  if (collection === 'accounts' || collection === 'opportunities') return record.name;
  if (collection === 'contacts' || collection === 'leads') return `${record.firstName || ''} ${record.lastName || ''}`.trim();
  if (collection === 'tasks') return record.subject;
  return db.accounts.find((account) => account.id === record.accountId)?.name || '';
}

export function classForStatus(status) {
  const normalized = String(status || '').toLowerCase().replace(/\s+/g, '-');
  return `badge badge-${normalized}`;
}
