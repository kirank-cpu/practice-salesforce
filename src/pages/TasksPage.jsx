import Icon from '../icons.jsx';
import { applyFilters, emptyFilter } from '../lib/filters.js';
import { Badge, Button, IconButton, ListToolbar, PageHeader, RelatedName } from '../components/ui.jsx';
import ListFilter from '../features/ListFilter.jsx';

export default function TasksPage({ db, query, setQuery, openForm, deleteRecord, toggleTask, taskFilter, setTaskFilter, filters, setFilterFor, savedViews, saveView, deleteView }) {
  const filter = filters.tasks || emptyFilter();
  const rows = applyFilters(
    db.tasks
      .filter((task) => taskFilterMatches(task))
      .filter((task) => `${task.subject} ${task.type} ${task.priority} ${task.status}`.toLowerCase().includes(query.toLowerCase()))
      .sort((left, right) => String(left.dueDate || '').localeCompare(String(right.dueDate || ''))),
    'tasks',
    filter,
    db
  );

  function taskFilterMatches(task) {
    return taskFilter === 'All' || task.status === taskFilter;
  }

  return (
    <div data-testid="tasks-page">
      <PageHeader
        tab="Tasks"
        title="Tasks"
        subtitle={`${db.tasks.filter((task) => task.status === 'Open').length} open tasks`}
        actions={
          <Button icon="add" variant="brand" testId="new-task-button" onClick={() => openForm('tasks')}>
            New Task
          </Button>
        }
      />
      <ListToolbar value={query} onChange={setQuery} count={rows.length}>
        <select className="select" onChange={(event) => setTaskFilter(event.target.value)} value={taskFilter} data-testid="task-filter">
          <option>Open</option>
          <option>Completed</option>
          <option>All</option>
        </select>
      </ListToolbar>
      <ListFilter
        collection="tasks"
        db={db}
        filter={filter}
        onApply={(next) => setFilterFor('tasks', next)}
        savedViews={savedViews.tasks || []}
        onSaveView={(name, state) => saveView('tasks', name, state)}
        onDeleteView={(name) => deleteView('tasks', name)}
      />
      <section className="panel no-padding">
        <table className="data-table">
          <thead>
            <tr>
              <th className="checkbox-col"></th>
              <th>Subject</th>
              <th>Type</th>
              <th>Related To</th>
              <th>Due Date</th>
              <th>Priority</th>
              <th>Status</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((task) => (
              <tr key={task.id} data-testid={`task-row-${task.id}`}>
                <td>
                  <button
                    className={`task-toggle ${task.status === 'Completed' ? 'checked' : ''}`}
                    onClick={() => toggleTask(task.id)}
                    aria-label={`Toggle ${task.subject}`}
                    data-testid={`toggle-task-${task.id}`}
                  >
                    <Icon name="check" size={14} />
                  </button>
                </td>
                <td><strong className={task.status === 'Completed' ? 'completed-text' : 'record-link'}>{task.subject}</strong></td>
                <td>{task.type}</td>
                <td><RelatedName db={db} relType={task.relType} relId={task.relId} /></td>
                <td>{task.dueDate || 'None'}</td>
                <td><Badge>{task.priority}</Badge></td>
                <td><Badge>{task.status}</Badge></td>
                <td>
                  <div className="row-actions">
                    <IconButton label="Edit Task" icon="edit" onClick={() => openForm('tasks', task.id)} testId={`edit-task-${task.id}`} />
                    <IconButton label="Delete Task" icon="delete" onClick={() => deleteRecord('tasks', task.id)} testId={`delete-task-${task.id}`} variant="danger" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
