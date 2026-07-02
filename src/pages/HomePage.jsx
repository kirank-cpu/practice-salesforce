import Icon from '../icons.jsx';
import { STAGES } from '../data/seed.js';
import { money, todayIso } from '../lib/format.js';
import { Badge, Button, MetricCard, PageHeader, RelatedName } from '../components/ui.jsx';

export default function HomePage({ db, accountName, openDetail, openForm, toggleTask, resetDemoData, navigate, syncing, onSync }) {
  const openOpps = db.opportunities.filter((item) => !item.stage.startsWith('Closed'));
  const wonOpps = db.opportunities.filter((item) => item.stage === 'Closed Won');
  const pipeline = openOpps.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const won = wonOpps.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const openTasks = db.tasks.filter((task) => task.status === 'Open').sort((left, right) => left.dueDate.localeCompare(right.dueDate));
  const hotLeads = db.leads.filter((lead) => lead.rating === 'Hot').length;
  const stageTotals = STAGES.map((stage) => ({
    stage,
    total: db.opportunities.filter((item) => item.stage === stage).reduce((sum, item) => sum + Number(item.amount || 0), 0)
  }));
  const maxStage = Math.max(1, ...stageTotals.map((item) => item.total));

  return (
    <div data-testid="home-page">
      <PageHeader
        tab="Home"
        title="Sales Console"
        subtitle="Pipeline, tasks, and lead follow-up in one automation-ready workspace."
        actions={
          <>
            <Button icon="add" variant="brand" testId="home-new-opportunity" onClick={() => openForm('opportunities')}>
              New Opportunity
            </Button>
            <Button icon="sync" testId="home-sync-button" onClick={onSync} disabled={syncing}>
              {syncing ? 'Syncing...' : 'Sync Data'}
            </Button>
            <Button icon="gear" testId="home-reset-data" onClick={resetDemoData}>
              Reset Demo Data
            </Button>
          </>
        }
      />
      <section className="metrics-grid">
        <MetricCard label="Open Pipeline" value={money(pipeline)} detail={`${openOpps.length} open opportunities`} />
        <MetricCard label="Closed Won" value={money(won)} detail={`${wonOpps.length} won deals`} tone="success" />
        <MetricCard label="Hot Leads" value={hotLeads} detail={`${db.leads.length} total leads`} />
        <MetricCard label="Open Tasks" value={openTasks.length} detail={`${openTasks.filter((task) => task.dueDate < todayIso()).length} overdue`} tone="warning" />
      </section>
      <section className="home-layout">
        <article className="panel">
          <div className="panel-heading">
            <h2>Sales Path Performance</h2>
            <Button icon="chart" testId="home-view-reports" onClick={() => navigate('Reports')}>
              View
            </Button>
          </div>
          <div className="bar-list">
            {stageTotals.map((item) => (
              <div className="bar-row" key={item.stage}>
                <span>{item.stage}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(item.total / maxStage) * 100}%` }} />
                </div>
                <strong>{money(item.total)}</strong>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-heading">
            <h2>Closing This Quarter</h2>
            <Button icon="add" variant="brand" testId="home-new-lead" onClick={() => openForm('leads')}>
              New Lead
            </Button>
          </div>
          <table className="data-table compact">
            <tbody>
              {openOpps
                .sort((left, right) => left.closeDate.localeCompare(right.closeDate))
                .slice(0, 6)
                .map((opp) => (
                  <tr key={opp.id} onClick={() => openDetail('opportunities', opp.id)} data-testid={`home-opportunity-${opp.id}`}>
                    <td>
                      <strong className="record-link">{opp.name}</strong>
                      <span>{accountName(opp.accountId)}</span>
                    </td>
                    <td>
                      <Badge>{opp.stage}</Badge>
                    </td>
                    <td className="right">{money(opp.amount)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </article>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Today&apos;s Tasks</h2>
          <Button icon="add" variant="brand" testId="home-new-task" onClick={() => openForm('tasks')}>
            New Task
          </Button>
        </div>
        <div className="task-list">
          {openTasks.slice(0, 5).map((task) => (
            <div className="task-row" key={task.id} data-testid={`home-task-${task.id}`}>
              <button className="task-toggle" onClick={() => toggleTask(task.id)} aria-label={`Complete ${task.subject}`}>
                <Icon name="check" size={14} />
              </button>
              <div>
                <strong>{task.subject}</strong>
                <span>
                  <RelatedName db={db} relType={task.relType} relId={task.relId} /> - Due {task.dueDate}
                </span>
              </div>
              <Badge>{task.priority}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Private Notes</h2>
          <span className="panel-hint">Rendered inside a Shadow DOM</span>
        </div>
        <quick-note-widget data-testid="shadow-note-widget"></quick-note-widget>
      </section>
    </div>
  );
}
