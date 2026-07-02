import { LEAD_STATUSES, STAGES } from '../data/seed.js';
import { money } from '../lib/format.js';
import { Badge, Button, Field, Path, RecordHeader } from '../components/ui.jsx';
import ActivityTimeline from '../features/ActivityTimeline.jsx';
import FilesPanel from '../features/FilesPanel.jsx';

export default function DetailPage({
  db,
  detail,
  record,
  accountName,
  onBack,
  onEdit,
  onDelete,
  onOpenDetail,
  onOpenForm,
  onConvertLead,
  onUpdateStage,
  onToggleTask,
  onUploadFiles,
  onRemoveFile
}) {
  const { collection } = detail;
  const filesPanel = (
    <FilesPanel db={db} relType={collection} relId={record.id} onUpload={onUploadFiles} onRemove={onRemoveFile} />
  );
  if (collection === 'leads') {
    return (
      <div data-testid="lead-detail">
        <RecordHeader
          collection={collection}
          record={record}
          db={db}
          onBack={onBack}
          onEdit={onEdit}
          onDelete={onDelete}
          extraActions={
            <Button icon="check" variant="brand" onClick={() => onConvertLead(record.id)} testId="detail-convert-lead">
              Convert
            </Button>
          }
        />
        <Path steps={LEAD_STATUSES} current={record.status} testPrefix="lead" />
        <section className="detail-layout">
          <article className="panel">
            <div className="panel-heading"><h2>Details</h2></div>
            <div className="detail-grid">
              <Field label="Company" value={record.company} />
              <Field label="Title" value={record.title} />
              <Field label="Email" value={record.email} />
              <Field label="Phone" value={record.phone} />
              <Field label="Rating" value={<Badge>{record.rating}</Badge>} />
              <Field label="Lead Status" value={<Badge>{record.status}</Badge>} />
              <Field label="Lead Source" value={record.source} />
              <Field label="Owner" value={record.owner} />
            </div>
          </article>
          <ActivityTimeline db={db} relType="leads" relId={record.id} onOpenForm={onOpenForm} onToggleTask={onToggleTask} />
        </section>
        {filesPanel}
      </div>
    );
  }

  if (collection === 'accounts') {
    const contacts = db.contacts.filter((contact) => contact.accountId === record.id);
    const opportunities = db.opportunities.filter((opp) => opp.accountId === record.id);
    return (
      <div data-testid="account-detail">
        <RecordHeader collection={collection} record={record} db={db} onBack={onBack} onEdit={onEdit} onDelete={onDelete} />
        <section className="detail-layout">
          <article className="panel">
            <div className="panel-heading"><h2>Details</h2></div>
            <div className="detail-grid">
              <Field label="Type" value={record.type} />
              <Field label="Industry" value={record.industry} />
              <Field label="Phone" value={record.phone} />
              <Field label="Website" value={record.website} />
              <Field label="Employees" value={Number(record.employees || 0).toLocaleString()} />
              <Field label="Annual Revenue" value={money(record.annualRevenue)} />
              <Field label="Billing City" value={record.city} />
              <Field label="Owner" value={record.owner} />
            </div>
          </article>
          <ActivityTimeline db={db} relType="accounts" relId={record.id} onOpenForm={onOpenForm} onToggleTask={onToggleTask} />
        </section>
        <section className="related-grid">
          <article className="panel no-padding">
            <div className="panel-heading">
              <h2>Contacts ({contacts.length})</h2>
              <Button icon="add" variant="brand" testId="account-new-contact" onClick={() => onOpenForm('contacts', null, { accountId: record.id })}>New</Button>
            </div>
            <table className="data-table compact">
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id} onClick={() => onOpenDetail('contacts', contact.id)}>
                    <td><strong className="record-link">{contact.firstName} {contact.lastName}</strong><span>{contact.title}</span></td>
                    <td>{contact.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
          <article className="panel no-padding">
            <div className="panel-heading">
              <h2>Opportunities ({opportunities.length})</h2>
              <Button icon="add" variant="brand" testId="account-new-opportunity" onClick={() => onOpenForm('opportunities', null, { accountId: record.id })}>New</Button>
            </div>
            <table className="data-table compact">
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp.id} onClick={() => onOpenDetail('opportunities', opp.id)}>
                    <td><strong className="record-link">{opp.name}</strong><span><Badge>{opp.stage}</Badge></span></td>
                    <td className="right">{money(opp.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        </section>
        {filesPanel}
      </div>
    );
  }

  if (collection === 'contacts') {
    return (
      <div data-testid="contact-detail">
        <RecordHeader collection={collection} record={record} db={db} onBack={onBack} onEdit={onEdit} onDelete={onDelete} />
        <section className="detail-layout">
          <article className="panel">
            <div className="panel-heading"><h2>Details</h2></div>
            <div className="detail-grid">
              <Field label="Title" value={record.title} />
              <Field
                label="Account Name"
                value={<button className="text-link" onClick={() => onOpenDetail('accounts', record.accountId)}>{accountName(record.accountId)}</button>}
              />
              <Field label="Email" value={record.email} />
              <Field label="Phone" value={record.phone} />
              <Field label="Owner" value={record.owner} />
            </div>
          </article>
          <ActivityTimeline db={db} relType="contacts" relId={record.id} onOpenForm={onOpenForm} onToggleTask={onToggleTask} />
        </section>
        {filesPanel}
      </div>
    );
  }

  return (
    <div data-testid="opportunity-detail">
      <RecordHeader collection={collection} record={record} db={db} onBack={onBack} onEdit={onEdit} onDelete={onDelete} />
      <Path steps={STAGES} current={record.stage} onSelect={(stage) => onUpdateStage(record.id, stage)} testPrefix="opportunity" />
      <section className="detail-layout">
        <article className="panel">
          <div className="panel-heading"><h2>Details</h2></div>
          <div className="detail-grid">
            <Field label="Account Name" value={<button className="text-link" onClick={() => onOpenDetail('accounts', record.accountId)}>{accountName(record.accountId)}</button>} />
            <Field label="Amount" value={money(record.amount)} />
            <Field label="Stage" value={<Badge>{record.stage}</Badge>} />
            <Field label="Close Date" value={record.closeDate} />
            <Field label="Probability" value={`${record.probability}%`} />
            <Field label="Next Step" value={record.nextStep} />
            <Field label="Owner" value={record.owner} />
          </div>
        </article>
        <ActivityTimeline db={db} relType="opportunities" relId={record.id} onOpenForm={onOpenForm} onToggleTask={onToggleTask} />
      </section>
      {filesPanel}
    </div>
  );
}
