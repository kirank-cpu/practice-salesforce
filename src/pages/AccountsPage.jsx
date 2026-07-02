import { applyFilters, emptyFilter } from '../lib/filters.js';
import { Button, EmptyState, IconButton, ListToolbar, PageHeader } from '../components/ui.jsx';
import ListFilter from '../features/ListFilter.jsx';

export default function AccountsPage({ db, query, setQuery, openDetail, openForm, filters, setFilterFor, savedViews, saveView, deleteView }) {
  const filter = filters.accounts || emptyFilter();
  const searched = db.accounts.filter((account) =>
    `${account.name} ${account.industry} ${account.city} ${account.type}`.toLowerCase().includes(query.toLowerCase())
  );
  const rows = applyFilters(searched, 'accounts', filter, db);
  return (
    <div data-testid="accounts-page">
      <PageHeader
        tab="Accounts"
        title="Accounts"
        subtitle={`${db.accounts.length} accounts`}
        actions={
          <Button icon="add" variant="brand" testId="new-account-button" onClick={() => openForm('accounts')}>
            New Account
          </Button>
        }
      />
      <ListToolbar value={query} onChange={setQuery} count={rows.length} />
      <ListFilter
        collection="accounts"
        db={db}
        filter={filter}
        onApply={(next) => setFilterFor('accounts', next)}
        savedViews={savedViews.accounts || []}
        onSaveView={(name, state) => saveView('accounts', name, state)}
        onDeleteView={(name) => deleteView('accounts', name)}
      />
      <section className="panel no-padding">
        <table className="data-table">
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Type</th>
              <th>Industry</th>
              <th>Phone</th>
              <th>Billing City</th>
              <th className="right">Employees</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((account) => (
              <tr key={account.id} onClick={() => openDetail('accounts', account.id)} data-testid={`account-row-${account.id}`}>
                <td><strong className="record-link">{account.name}</strong></td>
                <td>{account.type}</td>
                <td>{account.industry}</td>
                <td>{account.phone}</td>
                <td>{account.city}</td>
                <td className="right">{Number(account.employees || 0).toLocaleString()}</td>
                <td onClick={(event) => event.stopPropagation()}>
                  <IconButton label="Edit Account" icon="edit" onClick={() => openForm('accounts', account.id)} testId={`edit-account-${account.id}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <EmptyState title="No accounts found" /> : null}
      </section>
    </div>
  );
}
