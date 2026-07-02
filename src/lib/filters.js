// List-filter logic plus the derived feeds for notifications and global search.
import { matchesCondition } from '../data/seed.js';
import { FORM_CONFIG } from './config.js';
import { addDaysIso, money, todayIso } from './format.js';

// Maps a form field to the operator group the filter builder should offer.
function filterTypeForField(field) {
  if (field.type === 'select') return 'select';
  if (field.type === 'account') return 'select';
  if (field.type === 'number') return 'number';
  if (field.type === 'date') return 'date';
  return 'text';
}

// Derives the list of filterable fields for a collection from its form config,
// resolving option lists for picklist / account fields.
export function getFilterFields(collection, db) {
  const config = FORM_CONFIG[collection];
  if (!config) return [];
  return config.fields
    .filter((field) => field.type !== 'related')
    .map((field) => {
      const type = filterTypeForField(field);
      let options = field.options;
      if (field.type === 'account') {
        options = db.accounts.map((account) => account.name);
      }
      return { key: field.key, label: field.label, type, options };
    });
}

// Returns the comparable value for a record field, resolving account lookups to
// the account name so filters read naturally.
function comparableValue(collection, record, key, db) {
  if (key === 'accountId') {
    return db.accounts.find((account) => account.id === record.accountId)?.name || '';
  }
  return record[key];
}

// Applies the saved filter definition (logic + conditions) to a set of rows.
export function applyFilters(rows, collection, filterState, db) {
  const conditions = (filterState?.conditions || []).filter((condition) => condition.field && condition.operator);
  if (!conditions.length) return rows;
  const logic = filterState.logic === 'OR' ? 'OR' : 'AND';
  return rows.filter((record) => {
    const results = conditions.map((condition) =>
      matchesCondition(comparableValue(collection, record, condition.field, db), condition.operator, condition.value)
    );
    return logic === 'OR' ? results.some(Boolean) : results.every(Boolean);
  });
}

export function emptyFilter() {
  return { logic: 'AND', conditions: [] };
}

export function activeConditionCount(filterState) {
  return (filterState?.conditions || []).filter((condition) => condition.field && condition.operator).length;
}

// Derives the notification feed shown in the bell dropdown from live data:
// overdue tasks, deals closing soon, and recently won opportunities.
export function buildNotifications(db) {
  const today = todayIso();
  const soon = addDaysIso(7);
  const items = [];
  db.tasks
    .filter((task) => task.status === 'Open' && task.dueDate && task.dueDate < today)
    .forEach((task) => {
      items.push({ id: `overdue-${task.id}`, icon: 'task', tone: 'warning', title: 'Overdue task', body: task.subject });
    });
  db.opportunities
    .filter((opp) => !opp.stage.startsWith('Closed') && opp.closeDate && opp.closeDate <= soon && opp.closeDate >= today)
    .forEach((opp) => {
      items.push({ id: `closing-${opp.id}`, icon: 'opportunity', tone: 'default', title: 'Closing soon', body: `${opp.name} - ${money(opp.amount)}` });
    });
  db.opportunities
    .filter((opp) => opp.stage === 'Closed Won')
    .forEach((opp) => {
      items.push({ id: `won-${opp.id}`, icon: 'chart', tone: 'success', title: 'Deal won', body: `${opp.name} - ${money(opp.amount)}` });
    });
  return items;
}

// Builds typeahead suggestions across the searchable collections for the global
// search box. Capped so the dropdown stays usable.
export function buildSuggestions(db, accountName, needle) {
  const query = needle.trim().toLowerCase();
  if (!query) return [];
  const sources = [
    ['leads', (lead) => ({ label: `${lead.firstName} ${lead.lastName}`, sub: lead.company, text: `${lead.firstName} ${lead.lastName} ${lead.company} ${lead.email}` })],
    ['accounts', (account) => ({ label: account.name, sub: account.industry, text: `${account.name} ${account.industry} ${account.city}` })],
    ['contacts', (contact) => ({ label: `${contact.firstName} ${contact.lastName}`, sub: accountName(contact.accountId), text: `${contact.firstName} ${contact.lastName} ${contact.email} ${accountName(contact.accountId)}` })],
    ['opportunities', (opp) => ({ label: opp.name, sub: accountName(opp.accountId), text: `${opp.name} ${accountName(opp.accountId)} ${opp.stage}` })]
  ];
  const results = [];
  for (const [collection, mapText] of sources) {
    for (const record of db[collection]) {
      const meta = mapText(record);
      if (meta.text.toLowerCase().includes(query)) {
        results.push({ collection, id: record.id, label: meta.label, sub: meta.sub });
      }
      if (results.length >= 8) return results;
    }
  }
  return results;
}
