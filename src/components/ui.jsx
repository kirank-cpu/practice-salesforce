// Shared presentational primitives used across pages and features.
import Icon from '../icons.jsx';
import { OBJECTS } from '../data/seed.js';
import { classForStatus, recordDisplayName } from '../lib/format.js';
import { COLLECTION_TO_TAB, FORM_CONFIG } from '../lib/config.js';

export function IconButton({ label, icon, onClick, testId, variant = 'neutral' }) {
  return (
    <button className={`icon-button ${variant}`} type="button" aria-label={label} title={label} onClick={onClick} data-testid={testId}>
      <Icon name={icon} size={17} />
    </button>
  );
}

export function Button({ children, icon, onClick, testId, variant = 'neutral', type = 'button', disabled = false }) {
  return (
    <button className={`button ${variant}`} type={type} onClick={onClick} data-testid={testId} disabled={disabled}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
    </button>
  );
}

export function ObjectIcon({ objectName, collection, size = 'md' }) {
  const meta = objectName ? OBJECTS[objectName] : Object.values(OBJECTS).find((item) => item.collection === collection);
  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 13 : 18;
  return (
    <span className={`object-icon ${size}`} style={{ '--object-color': meta?.color || '#0176d3' }}>
      <Icon name={meta?.icon || 'home'} size={iconSize} />
    </span>
  );
}

export function Badge({ children }) {
  return <span className={classForStatus(children)}>{children}</span>;
}

export function PageHeader({ tab, title, subtitle, actions, children }) {
  return (
    <section className="page-header">
      <div className="page-header-main">
        <ObjectIcon objectName={tab} size="lg" />
        <div>
          <div className="eyebrow">{OBJECTS[tab]?.label || tab}</div>
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
      {children ? <div className="page-header-extra">{children}</div> : null}
    </section>
  );
}

export function MetricCard({ label, value, detail, tone = 'default' }) {
  return (
    <article className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

export function ListToolbar({ title = 'Recently Viewed', value, onChange, count, children }) {
  return (
    <div className="list-toolbar">
      <div className="list-title">
        <button className="view-selector" data-testid="list-view-selector">
          {title}
          <Icon name="chevronDown" size={14} />
        </button>
        <span>{count} items</span>
      </div>
      <div className="list-controls">
        <label className="search-control">
          <Icon name="search" size={16} />
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Search this list..."
            data-testid="list-search"
          />
        </label>
        <IconButton label="Filter" icon="filter" testId="list-filter" />
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title, action }) {
  return (
    <div className="empty-state">
      <Icon name="search" size={34} />
      <strong>{title}</strong>
      {action}
    </div>
  );
}

export function RelatedName({ db, relType, relId }) {
  const record = db[relType]?.find((item) => item.id === relId);
  if (!record) return 'None';
  return recordDisplayName(relType, record, db);
}

export function Path({ steps, current, onSelect, testPrefix }) {
  const currentIndex = steps.indexOf(current);
  return (
    <div className="path" data-testid={`${testPrefix}-path`}>
      {steps.map((step, index) => {
        const state = step === current ? 'current' : index < currentIndex ? 'complete' : '';
        return (
          <button
            key={step}
            className={state}
            onClick={() => onSelect?.(step)}
            data-testid={`${testPrefix}-stage-${step.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {index < currentIndex ? <Icon name="check" size={13} /> : null}
            <span>{step}</span>
          </button>
        );
      })}
    </div>
  );
}

export function RecordHeader({ collection, record, db, onBack, onEdit, onDelete, extraActions }) {
  const tab = COLLECTION_TO_TAB[collection];
  const objectLabel = FORM_CONFIG[collection]?.title;
  return (
    <section className="record-header">
      <button className="back-link" onClick={onBack} data-testid="detail-back">
        Back to {tab}
      </button>
      <div className="record-header-main">
        <ObjectIcon collection={collection} size="lg" />
        <div>
          <span>{objectLabel}</span>
          <h1 data-testid="record-title">{recordDisplayName(collection, record, db)}</h1>
        </div>
      </div>
      <div className="record-actions">
        {extraActions}
        <Button icon="edit" onClick={onEdit} testId="record-edit">
          Edit
        </Button>
        <Button icon="delete" variant="danger" onClick={onDelete} testId="record-delete">
          Delete
        </Button>
      </div>
    </section>
  );
}

export function Field({ label, value }) {
  return (
    <div className="detail-field">
      <span>{label}</span>
      <strong>{value === '' || value == null ? 'None' : value}</strong>
    </div>
  );
}
