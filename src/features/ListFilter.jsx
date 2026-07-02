import { useEffect, useMemo, useState } from 'react';
import Icon from '../icons.jsx';
import { FILTER_OPERATORS } from '../data/seed.js';
import { activeConditionCount, emptyFilter, getFilterFields } from '../lib/filters.js';
import { Button, IconButton } from '../components/ui.jsx';

// Self-contained dynamic filter bar: a toggle, a saved-view picker, and a
// collapsible builder where each condition is a field + operator + value row
// combined with AND / OR logic. Editing is staged in a local draft and only
// takes effect on Apply.
export default function ListFilter({ collection, db, filter, onApply, savedViews = [], onSaveView, onDeleteView }) {
  const fields = useMemo(() => getFilterFields(collection, db), [collection, db]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => filter || emptyFilter());
  const [viewName, setViewName] = useState('');

  // Keep the local draft in sync when the applied filter changes elsewhere
  // (e.g. after selecting a saved view or resetting).
  useEffect(() => {
    setDraft(filter || emptyFilter());
  }, [filter]);

  function operatorsFor(fieldKey) {
    const field = fields.find((item) => item.key === fieldKey);
    return FILTER_OPERATORS[field?.type || 'text'];
  }

  function addCondition() {
    const field = fields[0];
    setDraft((current) => ({
      ...current,
      conditions: [...current.conditions, { field: field.key, operator: FILTER_OPERATORS[field.type][0], value: '' }]
    }));
  }

  function updateCondition(index, patch) {
    setDraft((current) => ({
      ...current,
      conditions: current.conditions.map((condition, position) => {
        if (position !== index) return condition;
        const next = { ...condition, ...patch };
        // Changing the field can change the valid operator set; reset to a safe default.
        if (patch.field) {
          const field = fields.find((item) => item.key === patch.field);
          next.operator = FILTER_OPERATORS[field.type][0];
          next.value = '';
        }
        return next;
      })
    }));
  }

  function removeCondition(index) {
    setDraft((current) => ({ ...current, conditions: current.conditions.filter((_, position) => position !== index) }));
  }

  function apply() {
    onApply(draft);
    setOpen(false);
  }

  function clear() {
    const cleared = emptyFilter();
    setDraft(cleared);
    onApply(cleared);
  }

  function selectView(name) {
    if (!name) return;
    const view = savedViews.find((item) => item.name === name);
    if (!view) return;
    const applied = { logic: view.logic, conditions: view.conditions.map((condition) => ({ ...condition })) };
    setDraft(applied);
    onApply(applied);
  }

  const appliedCount = activeConditionCount(filter);

  return (
    <div className="list-filter" data-testid="list-filter-bar">
      <div className="list-filter-top">
        <button
          type="button"
          className={`button neutral ${appliedCount ? 'has-filters' : ''}`}
          onClick={() => setOpen((value) => !value)}
          data-testid="filter-toggle"
          aria-expanded={open}
        >
          <Icon name="filter" size={15} />
          <span>Filters{appliedCount ? ` (${appliedCount})` : ''}</span>
        </button>
        <label className="filter-view-picker">
          <span className="sr-only">Saved list views</span>
          <select
            className="select"
            value=""
            onChange={(event) => selectView(event.target.value)}
            data-testid="filter-view-select"
          >
            <option value="">Saved views...</option>
            {savedViews.map((view) => (
              <option key={view.name} value={view.name}>
                {view.name}
              </option>
            ))}
          </select>
        </label>
        {appliedCount ? (
          <button type="button" className="text-link" onClick={clear} data-testid="filter-clear-inline">
            Clear
          </button>
        ) : null}
      </div>
      {open ? (
        <div className="filter-builder" data-testid="filter-builder">
          <div className="filter-logic">
            <span>Match</span>
            <select
              className="select"
              value={draft.logic}
              onChange={(event) => setDraft((current) => ({ ...current, logic: event.target.value }))}
              data-testid="filter-logic"
            >
              <option value="AND">All conditions (AND)</option>
              <option value="OR">Any condition (OR)</option>
            </select>
          </div>
          {draft.conditions.length ? (
            <div className="filter-conditions">
              {draft.conditions.map((condition, index) => {
                const field = fields.find((item) => item.key === condition.field);
                return (
                  <div className="filter-row" key={index} data-testid={`filter-condition-${index}`}>
                    <select
                      className="select"
                      value={condition.field}
                      onChange={(event) => updateCondition(index, { field: event.target.value })}
                      data-testid={`filter-field-${index}`}
                    >
                      {fields.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className="select"
                      value={condition.operator}
                      onChange={(event) => updateCondition(index, { operator: event.target.value })}
                      data-testid={`filter-operator-${index}`}
                    >
                      {operatorsFor(condition.field).map((operator) => (
                        <option key={operator} value={operator}>
                          {operator}
                        </option>
                      ))}
                    </select>
                    {field?.type === 'select' ? (
                      <select
                        className="select"
                        value={condition.value}
                        onChange={(event) => updateCondition(index, { value: event.target.value })}
                        data-testid={`filter-value-${index}`}
                      >
                        <option value="">Select...</option>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className="filter-value-input"
                        type={field?.type === 'number' ? 'number' : field?.type === 'date' ? 'date' : 'text'}
                        value={condition.value}
                        onChange={(event) => updateCondition(index, { value: event.target.value })}
                        placeholder="Value"
                        data-testid={`filter-value-${index}`}
                      />
                    )}
                    <IconButton
                      label="Remove condition"
                      icon="close"
                      variant="danger"
                      onClick={() => removeCondition(index)}
                      testId={`filter-remove-${index}`}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="filter-empty" data-testid="filter-empty">
              No conditions yet. Add one to narrow this list.
            </p>
          )}
          <div className="filter-actions">
            <Button icon="add" onClick={addCondition} testId="filter-add-condition">
              Add Condition
            </Button>
            <div className="filter-actions-right">
              <input
                className="filter-value-input"
                value={viewName}
                onChange={(event) => setViewName(event.target.value)}
                placeholder="Name this view"
                data-testid="filter-view-name"
              />
              <Button
                icon="check"
                onClick={() => {
                  onSaveView(viewName, draft);
                  setViewName('');
                }}
                testId="filter-save-view"
              >
                Save View
              </Button>
              <Button onClick={clear} testId="filter-clear">
                Clear
              </Button>
              <Button icon="filter" variant="brand" onClick={apply} testId="filter-apply">
                Apply
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
