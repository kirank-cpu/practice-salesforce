import Icon from '../icons.jsx';
import { STAGES } from '../data/seed.js';
import { money } from '../lib/format.js';
import { Badge, Button, Field, IconButton } from '../components/ui.jsx';

// Guided, multi-step opportunity creation. Steps validate before advancing and
// the final save is intentionally async (spinner) so scripts can practise
// multi-page flows and waiting on completion.
export default function OpportunityWizard({ db, wizard, setWizard, onClose, onFinish }) {
  const { step, draft, saving } = wizard;
  const steps = ['Account', 'Details', 'Review'];

  function update(key, value) {
    setWizard((current) => ({ ...current, draft: { ...current.draft, [key]: value } }));
  }

  function goToStep(next) {
    setWizard((current) => ({ ...current, step: next }));
  }

  const accountValid = draft.accountMode === 'existing' ? Boolean(draft.accountId) : Boolean(draft.newAccountName.trim());
  const detailsValid = Boolean(draft.name.trim());
  const canAdvance = step === 1 ? accountValid : step === 2 ? detailsValid : true;

  function next() {
    if (!canAdvance) return;
    goToStep(Math.min(step + 1, steps.length));
  }

  function finish() {
    if (!accountValid || !detailsValid || saving) return;
    onFinish({
      accountId: draft.accountMode === 'existing' ? draft.accountId : '',
      newAccountName: draft.accountMode === 'new' ? draft.newAccountName.trim() : '',
      name: draft.name.trim(),
      amount: draft.amount,
      stage: draft.stage,
      closeDate: draft.closeDate,
      nextStep: draft.nextStep
    });
  }

  const selectedAccountName =
    draft.accountMode === 'existing'
      ? db.accounts.find((account) => account.id === draft.accountId)?.name || 'None'
      : draft.newAccountName || 'New account';

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal wizard" role="dialog" aria-modal="true" aria-labelledby="wizard-title" data-testid="opportunity-wizard">
        <header className="modal-header">
          <div>
            <span>Guided</span>
            <h2 id="wizard-title">New Opportunity</h2>
          </div>
          <IconButton label="Close" icon="close" onClick={onClose} testId="wizard-close" />
        </header>
        <ol className="wizard-steps" data-testid="wizard-progress">
          {steps.map((label, index) => {
            const position = index + 1;
            const state = position === step ? 'current' : position < step ? 'complete' : '';
            return (
              <li key={label} className={`wizard-step ${state}`} data-testid={`wizard-step-${position}`}>
                <span className="wizard-step-dot">{position < step ? <Icon name="check" size={13} /> : position}</span>
                <span>{label}</span>
              </li>
            );
          })}
        </ol>
        <div className="modal-body wizard-body">
          {step === 1 ? (
            <div className="wizard-panel" data-testid="wizard-panel-account">
              <div className="wizard-toggle">
                <button
                  type="button"
                  className={draft.accountMode === 'existing' ? 'active' : ''}
                  onClick={() => update('accountMode', 'existing')}
                  data-testid="wizard-account-existing"
                >
                  Existing Account
                </button>
                <button
                  type="button"
                  className={draft.accountMode === 'new' ? 'active' : ''}
                  onClick={() => update('accountMode', 'new')}
                  data-testid="wizard-account-new"
                >
                  New Account
                </button>
              </div>
              {draft.accountMode === 'existing' ? (
                <label className="field full">
                  <span>Account<b>*</b></span>
                  <select className="select" value={draft.accountId} onChange={(event) => update('accountId', event.target.value)} data-testid="wizard-account">
                    <option value="">Select Account</option>
                    {db.accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="field full">
                  <span>New Account Name<b>*</b></span>
                  <input value={draft.newAccountName} onChange={(event) => update('newAccountName', event.target.value)} data-testid="wizard-new-account" />
                </label>
              )}
            </div>
          ) : null}
          {step === 2 ? (
            <div className="wizard-panel form-grid" data-testid="wizard-panel-details">
              <label className="field full">
                <span>Opportunity Name<b>*</b></span>
                <input value={draft.name} onChange={(event) => update('name', event.target.value)} data-testid="wizard-name" />
              </label>
              <label className="field">
                <span>Amount</span>
                <input type="number" value={draft.amount} onChange={(event) => update('amount', event.target.value)} data-testid="wizard-amount" />
              </label>
              <label className="field">
                <span>Stage</span>
                <select className="select" value={draft.stage} onChange={(event) => update('stage', event.target.value)} data-testid="wizard-stage">
                  {STAGES.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Close Date</span>
                <input type="date" value={draft.closeDate} onChange={(event) => update('closeDate', event.target.value)} data-testid="wizard-close-date" />
              </label>
              <label className="field full">
                <span>Next Step</span>
                <input value={draft.nextStep} onChange={(event) => update('nextStep', event.target.value)} data-testid="wizard-next-step" />
              </label>
            </div>
          ) : null}
          {step === 3 ? (
            <div className="wizard-panel wizard-review" data-testid="wizard-panel-review">
              <div className="detail-grid">
                <Field label="Account" value={selectedAccountName} />
                <Field label="Opportunity Name" value={draft.name} />
                <Field label="Amount" value={money(draft.amount)} />
                <Field label="Stage" value={<Badge>{draft.stage}</Badge>} />
                <Field label="Close Date" value={draft.closeDate} />
                <Field label="Next Step" value={draft.nextStep} />
              </div>
            </div>
          ) : null}
        </div>
        <footer className="modal-footer wizard-footer">
          <Button onClick={onClose} testId="wizard-cancel">
            Cancel
          </Button>
          <div className="wizard-nav">
            <Button onClick={() => goToStep(Math.max(1, step - 1))} disabled={step === 1 || saving} testId="wizard-back">
              Back
            </Button>
            {step < steps.length ? (
              <Button icon="chevronRight" variant="brand" onClick={next} disabled={!canAdvance} testId="wizard-next">
                Next
              </Button>
            ) : (
              <Button icon="check" variant="brand" onClick={finish} disabled={saving} testId="wizard-finish">
                {saving ? 'Saving...' : 'Finish'}
              </Button>
            )}
          </div>
        </footer>
        {saving ? (
          <div className="wizard-saving" data-testid="wizard-saving">
            <div className="spinner" />
          </div>
        ) : null}
      </section>
    </div>
  );
}
