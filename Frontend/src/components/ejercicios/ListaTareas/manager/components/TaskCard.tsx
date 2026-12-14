import { Link } from "react-router-dom";
import { formatDate, formatDateTime, isOverdue } from "../rules";
import { ManagedTask } from "../types";

interface TaskCardProps {
  task: ManagedTask;
  listId: string;
  onToggle: (task: ManagedTask) => void;
  onDelete: (task: ManagedTask) => void;
}

const priorityLabels = { low: "Baja", medium: "Media", high: "Alta" } as const;

function TaskCard({ task, listId, onToggle, onDelete }: TaskCardProps) {
  const overdue = isOverdue(task);
  return (
    <li className={`task-card${task.completed ? " task-card--completed" : ""}`}>
      <div className="task-card__check">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
          aria-label={task.completed ? `Reabrir ${task.title}` : `Completar ${task.title}`}
        />
      </div>
      <div className="task-card__content">
        <div className="task-card__title-row">
          <Link className="task-card__title" to={`/listas/${listId}/tareas/${task.id}`}>{task.title}</Link>
          <span className={`task-badge task-badge--${task.priority}`}>{priorityLabels[task.priority]}</span>
        </div>
        {task.description && <p className="task-card__description">{task.description}</p>}
        <div className="task-card__meta">
          <span>Creada {formatDateTime(task.createdAt)}</span>
          <span className={overdue ? "task-card__overdue" : ""}>{task.dueDate ? `Vence ${formatDate(task.dueDate)}` : "Sin fecha límite"}</span>
        </div>
      </div>
      <div className="task-card__actions">
        <Link className="task-button task-button--ghost" to={`/listas/${listId}/tareas/${task.id}/editar`}>Editar</Link>
        <button className="task-button task-button--danger task-button--ghost" type="button" onClick={() => onDelete(task)}>Eliminar</button>
      </div>
    </li>
  );
}

export default TaskCard;
