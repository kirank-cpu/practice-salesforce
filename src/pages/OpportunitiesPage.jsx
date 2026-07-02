import { STAGES } from '../data/seed.js';
import { money } from '../lib/format.js';
import { applyFilters, emptyFilter } from '../lib/filters.js';
import { Badge, Button, EmptyState, IconButton, ListToolbar, PageHeader } from '../components/ui.jsx';
import ListFilter from '../features/ListFilter.jsx';

export default function OpportunitiesPage({
  db,
  query,
  setQuery,
  openDetail,
  openForm,
  accountName,
  updateStage,
  oppMode,
  setOppMode,
  draggedOpportunity,
  setDraggedOpportunity,
  filters,
  setFilterFor,
  savedViews,
  saveView,
  deleteView,
  onOpenWizard
}) {
  const filter = filters.opportunities || emptyFilter();
  const searched = db.opportunities.filter((opp) =>
    `${opp.name} ${accountName(opp.accountId)} ${opp.stage}`.toLowerCase().includes(query.toLowerCase())
  );
  const rows = oppMode === 'table' ? applyFilters(searched, 'opportunities', filter, db) : searched;
  const total = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return (
    <div data-testid="opportunities-page">
      <PageHeader
        tab="Opportunities"
        title="Opportunities"
        subtitle={`${rows.length} opportunities - ${money(total)}`}
        actions={
          <>
            <Button icon="sparkles" testId="opportunity-wizard-button" onClick={onOpenWizard}>
              New (Guided)
            </Button>
            <Button icon={oppMode === 'kanban' ? 'table' : 'kanban'} testId="toggle-opportunity-view" onClick={() => setOppMode(oppMode === 'kanban' ? 'table' : 'kanban')}>
              {oppMode === 'kanban' ? 'Table' : 'Kanban'}
            </Button>
            <Button icon="add" variant="brand" testId="new-opportunity-button" onClick={() => openForm('opportunities')}>
              New Opportunity
            </Button>
          </>
        }
      />
      {oppMode === 'table' ? (
        <>
          <ListToolbar value={query} onChange={setQuery} count={rows.length} />
          <ListFilter
            collection="opportunities"
            db={db}
            filter={filter}
            onApply={(next) => setFilterFor('opportunities', next)}
            savedViews={savedViews.opportunities || []}
            onSaveView={(name, state) => saveView('opportunities', name, state)}
            onDeleteView={(name) => deleteView('opportunities', name)}
          />
        </>
      ) : null}
      {oppMode === 'kanban' ? (
        <section className="kanban" data-testid="opportunity-kanban">
          {STAGES.map((stage) => {
            const stageRows = rows.filter((opp) => opp.stage === stage);
            const stageTotal = stageRows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
            return (
              <div
                className="kanban-column"
                key={stage}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggedOpportunity) updateStage(draggedOpportunity, stage);
                  setDraggedOpportunity(null);
                }}
                data-testid={`stage-column-${stage.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="kanban-heading">
                  <span>{stage}</span>
                  <strong>{money(stageTotal)}</strong>
                </div>
                {stageRows.map((opp) => (
                  <article
                    className="deal-card"
                    draggable
                    onDragStart={() => setDraggedOpportunity(opp.id)}
                    onDragEnd={() => setDraggedOpportunity(null)}
                    onClick={() => openDetail('opportunities', opp.id)}
                    key={opp.id}
                    data-testid={`opportunity-card-${opp.id}`}
                  >
                    <strong>{opp.name}</strong>
                    <span>{accountName(opp.accountId)}</span>
                    <div>
                      <b>{money(opp.amount)}</b>
                      <small>{opp.closeDate}</small>
                    </div>
                  </article>
                ))}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="panel no-padding">
          <table className="data-table">
            <thead>
              <tr>
                <th>Opportunity Name</th>
                <th>Account Name</th>
                <th>Stage</th>
                <th>Close Date</th>
                <th className="right">Probability</th>
                <th className="right">Amount</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((opp) => (
                <tr key={opp.id} onClick={() => openDetail('opportunities', opp.id)} data-testid={`opportunity-row-${opp.id}`}>
                  <td><strong className="record-link">{opp.name}</strong></td>
                  <td>{accountName(opp.accountId)}</td>
                  <td><Badge>{opp.stage}</Badge></td>
                  <td>{opp.closeDate}</td>
                  <td className="right">{opp.probability}%</td>
                  <td className="right">{money(opp.amount)}</td>
                  <td onClick={(event) => event.stopPropagation()}>
                    <IconButton label="Edit Opportunity" icon="edit" onClick={() => openForm('opportunities', opp.id)} testId={`edit-opportunity-${opp.id}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length ? <EmptyState title="No opportunities found" /> : null}
        </section>
      )}
    </div>
  );
}
