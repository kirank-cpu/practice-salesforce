import Icon from '../icons.jsx';
import { Badge, Button, EmptyState } from '../components/ui.jsx';

export default function ActivityTimeline({ db, relType, relId, onOpenForm, onToggleTask }) {
  const tasks = db.tasks
    .filter((task) => task.relType === relType && task.relId === relId)
    .sort((left, right) => String(right.dueDate || '').localeCompare(String(left.dueDate || '')));

  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <h2>Activity</h2>
        <Button icon="add" variant="brand" testId="activity-new-task" onClick={() => onOpenForm('tasks', null, { relType, relId })}>
          New Task
        </Button>
      </div>
      {tasks.length ? (
        <div className="timeline">
          {tasks.map((task) => (
            <div className="timeline-item" key={task.id} data-testid={`activity-${task.id}`}>
              <button
                className={`task-toggle ${task.status === 'Completed' ? 'checked' : ''}`}
                onClick={() => onToggleTask(task.id)}
                aria-label={`Toggle ${task.subject}`}
                data-testid={`activity-toggle-${task.id}`}
              >
                <Icon name="check" size={14} />
              </button>
              <div>
                <strong className={task.status === 'Completed' ? 'completed-text' : ''}>{task.subject}</strong>
                <p>
                  {task.type} - Due {task.dueDate || 'No date'} - <Badge>{task.priority}</Badge> <Badge>{task.status}</Badge>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No activity yet" action={null} />
      )}
    </section>
  );
}
