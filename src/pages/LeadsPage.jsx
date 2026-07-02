import { applyFilters, emptyFilter } from '../lib/filters.js';
import { Badge, Button, EmptyState, IconButton, ListToolbar, PageHeader } from '../components/ui.jsx';
import ListFilter from '../features/ListFilter.jsx';

export default function LeadsPage({ db, query, setQuery, openDetail, openForm, convertLead, filters, setFilterFor, savedViews, saveView, deleteView }) {
  const filter = filters.leads || emptyFilter();
  const searched = db.leads.filter((lead) =>
    `${lead.firstName} ${lead.lastName} ${lead.company} ${lead.email} ${lead.status}`.toLowerCase().includes(query.toLowerCase())
  );
  const rows = applyFilters(searched, 'leads', filter, db);
  return (
    <div data-testid="leads-page">
      <PageHeader
        tab="Leads"
        title="Leads"
        subtitle={`${db.leads.length} leads`}
        actions={
          <Button icon="add" variant="brand" testId="new-lead-button" onClick={() => openForm('leads')}>
            New Lead
          </Button>
        }
      />
      <ListToolbar value={query} onChange={setQuery} count={rows.length} />
      <ListFilter
        collection="leads"
        db={db}
        filter={filter}
        onApply={(next) => setFilterFor('leads', next)}
        savedViews={savedViews.leads || []}
        onSaveView={(name, state) => saveView('leads', name, state)}
        onDeleteView={(name) => deleteView('leads', name)}
      />
      <section className="panel no-padding">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Title</th>
              <th>Status</th>
              <th>Rating</th>
              <th>Email</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((lead) => (
              <tr key={lead.id} onClick={() => openDetail('leads', lead.id)} data-testid={`lead-row-${lead.id}`}>
                <td>
                  <strong className="record-link">{lead.firstName} {lead.lastName}</strong>
                </td>
                <td>{lead.company}</td>
                <td>{lead.title}</td>
                <td><Badge>{lead.status}</Badge></td>
                <td><Badge>{lead.rating}</Badge></td>
                <td>{lead.email}</td>
                <td onClick={(event) => event.stopPropagation()}>
                  <div className="row-actions">
                    <IconButton label="Edit Lead" icon="edit" onClick={() => openForm('leads', lead.id)} testId={`edit-lead-${lead.id}`} />
                    <Button icon="check" variant="brand" onClick={() => convertLead(lead.id)} testId={`convert-lead-${lead.id}`}>
                      Convert
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <EmptyState title="No leads found" /> : null}
      </section>
    </div>
  );
}
