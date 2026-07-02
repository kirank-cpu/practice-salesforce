import { FORM_CONFIG } from '../lib/config.js';
import { Button, IconButton } from '../components/ui.jsx';

export default function RecordModal({ db, modal, accountName, onClose, onSave, updateField }) {
  const config = FORM_CONFIG[modal.collection];
  const draft = modal.draft;
  const relatedOptions = [
    ...db.leads.map((record) => ({ value: `leads:${record.id}`, label: `${record.firstName} ${record.lastName} (${record.company})` })),
    ...db.accounts.map((record) => ({ value: `accounts:${record.id}`, label: record.name })),
    ...db.contacts.map((record) => ({ value: `contacts:${record.id}`, label: `${record.firstName} ${record.lastName}` })),
    ...db.opportunities.map((record) => ({ value: `opportunities:${record.id}`, label: record.name }))
  ];
  const relatedValue = draft.relType && draft.relId ? `${draft.relType}:${draft.relId}` : '';

  function renderField(field) {
    const common = {
      id: `field-${field.key}`,
      'data-testid': `field-${field.key}`
    };
    if (field.type === 'select') {
      return (
        <select {...common} value={draft[field.key] ?? ''} onChange={(event) => updateField(field.key, event.target.value)}>
          {field.options.map((option) => <option key={option}>{option}</option>)}
        </select>
      );
    }
    if (field.type === 'account') {
      return (
        <select {...common} value={draft[field.key] ?? ''} onChange={(event) => updateField(field.key, event.target.value)}>
          <option value="">Select Account</option>
          {db.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </select>
      );
    }
    if (field.type === 'related') {
      return (
        <select
          {...common}
          value={relatedValue}
          onChange={(event) => {
            const [relType, relId] = event.target.value.split(':');
            updateField('relType', relType || '');
            setTimeout(() => updateField('relId', relId || ''), 0);
          }}
        >
          <option value="">None</option>
          {relatedOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      );
    }
    return (
      <input
        {...common}
        value={draft[field.key] ?? ''}
        type={field.type || 'text'}
        onChange={(event) => updateField(field.key, event.target.value)}
      />
    );
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-testid={`${config.test}-modal`}>
        <form onSubmit={onSave}>
          <header className="modal-header">
            <div>
              <span>{modal.id ? 'Edit' : 'New'}</span>
              <h2 id="modal-title">{config.title}</h2>
            </div>
            <IconButton label="Close" icon="close" onClick={onClose} testId="modal-close" />
          </header>
          <div className="modal-body form-grid">
            {config.fields.map((field) => (
              <label className={`field ${field.full ? 'full' : ''}`} key={field.key}>
                <span>{field.label}{field.required ? <b>*</b> : null}</span>
                {renderField(field)}
              </label>
            ))}
          </div>
          {modal.collection === 'contacts' && draft.accountId ? (
            <div className="modal-note">Selected account: {accountName(draft.accountId)}</div>
          ) : null}
          <footer className="modal-footer">
            <Button onClick={onClose} testId="modal-cancel">Cancel</Button>
            <Button type="submit" variant="brand" testId="modal-save">Save</Button>
          </footer>
        </form>
      </section>
    </div>
  );
}
