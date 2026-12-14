import { Link } from "react-router-dom";
import { getTaskStats } from "../rules";
import { TaskList } from "../types";

interface ListCardProps {
  list: TaskList;
  onDelete: (list: TaskList) => void;
}

function ListCard({ list, onDelete }: ListCardProps) {
  const stats = getTaskStats(list.tasks);

  return (
    <article className="task-list-card" style={{ "--list-color": list.color } as React.CSSProperties}>
      <div className="task-list-card__color" aria-hidden="true" />
      <div className="task-list-card__body">
        <div className="task-list-card__heading">
          <h2>{list.name}</h2>
          <span className="task-list-card__count">{stats.total} {stats.total === 1 ? "tarea" : "tareas"}</span>
        </div>
        <p>{list.description || "Sin descripción"}</p>
        <div className="task-list-card__stats">
          <span>{stats.pending} pendientes</span>
          <span>{stats.completed} completadas</span>
        </div>
        <div className="task-progress" aria-label={`${stats.progress}% completado`}>
          <span style={{ width: `${stats.progress}%` }} />
        </div>
        <div className="task-list-card__actions">
          <Link className="task-button task-button--primary" to={`/listas/${list.id}`}>Abrir lista</Link>
          <Link className="task-button task-button--secondary" to={`/listas/${list.id}/editar`}>Editar</Link>
          <button className="task-button task-button--danger" type="button" onClick={() => onDelete(list)}>Eliminar</button>
        </div>
      </div>
    </article>
  );
}

export default ListCard;
