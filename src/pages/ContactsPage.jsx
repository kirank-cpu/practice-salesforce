import { applyFilters, emptyFilter } from '../lib/filters.js';
import { Button, EmptyState, IconButton, ListToolbar, PageHeader } from '../components/ui.jsx';
import ListFilter from '../features/ListFilter.jsx';

export default function ContactsPage({ db, query, setQuery, openDetail, openForm, accountName, filters, setFilterFor, savedViews, saveView, deleteView }) {
  const filter = filters.contacts || emptyFilter();
  const searched = db.contacts.filter((contact) =>
    `${contact.firstName} ${contact.lastName} ${contact.email} ${contact.title} ${accountName(contact.accountId)}`.toLowerCase().includes(query.toLowerCase())
  );
  const rows = applyFilters(searched, 'contacts', filter, db);
  return (
    <div data-testid="contacts-page">
      <PageHeader
        tab="Contacts"
        title="Contacts"
        subtitle={`${db.contacts.length} contacts`}
        actions={
          <Button icon="add" variant="brand" testId="new-contact-button" onClick={() => openForm('contacts')}>
            New Contact
          </Button>
        }
      />
      <ListToolbar value={query} onChange={setQuery} count={rows.length} />
      <ListFilter
        collection="contacts"
        db={db}
        filter={filter}
        onApply={(next) => setFilterFor('contacts', next)}
        savedViews={savedViews.contacts || []}
        onSaveView={(name, state) => saveView('contacts', name, state)}
        onDeleteView={(name) => deleteView('contacts', name)}
      />
      <section className="panel no-padding">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Title</th>
              <th>Account Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((contact) => (
              <tr key={contact.id} onClick={() => openDetail('contacts', contact.id)} data-testid={`contact-row-${contact.id}`}>
                <td><strong className="record-link">{contact.firstName} {contact.lastName}</strong></td>
                <td>{contact.title}</td>
                <td>{accountName(contact.accountId)}</td>
                <td>{contact.email}</td>
                <td>{contact.phone}</td>
                <td onClick={(event) => event.stopPropagation()}>
                  <IconButton label="Edit Contact" icon="edit" onClick={() => openForm('contacts', contact.id)} testId={`edit-contact-${contact.id}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <EmptyState title="No contacts found" /> : null}
      </section>
    </div>
  );
}
