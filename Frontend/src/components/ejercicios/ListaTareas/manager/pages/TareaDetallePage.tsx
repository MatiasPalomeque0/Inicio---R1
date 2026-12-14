import { Link, useNavigate, useParams } from "react-router-dom";
import { useTaskManager } from "../useTaskManager";
import { formatDate, formatDateTime, isOverdue } from "../rules";
import ManagerNotFound from "./ManagerNotFound";

const priorityLabels = { low: "Baja", medium: "Media", high: "Alta" } as const;

function TareaDetallePage() {
  const { id, tareaId } = useParams();
  const navigate = useNavigate();
  const { findList, findTask, completeTask, reopenTask, deleteTask } = useTaskManager();
  const list = findList(id);
  const task = findTask(id, tareaId);
  if (!list) return <ManagerNotFound message="La lista solicitada no existe." />;
  if (!task) return <ManagerNotFound message="La tarea solicitada no existe." />;
  const activeList = list;
  const activeTask = task;
  const overdue = isOverdue(activeTask);

  function toggle() {
    if (activeTask.completed) reopenTask(activeList.id, activeTask.id);
    else completeTask(activeList.id, activeTask.id);
  }

  function remove() {
    if (window.confirm(`¿Eliminar la tarea “${activeTask.title}”?`)) {
      deleteTask(activeList.id, activeTask.id);
      navigate(`/listas/${activeList.id}`);
    }
  }

  return (
    <main className="task-page task-page--task-detail" aria-labelledby="task-detail-title">
      <div className="task-breadcrumb"><Link to={`/listas/${activeList.id}`}>{activeList.name}</Link><span aria-hidden="true">/</span><span>Detalle de tarea</span></div>
      <article className={`task-detail-card${activeTask.completed ? " task-detail-card--completed" : ""}`}>
        <div className="task-detail-card__top"><span className={`task-badge task-badge--${activeTask.priority}`}>{priorityLabels[activeTask.priority]}</span><span className={overdue ? "task-card__overdue" : ""}>{activeTask.dueDate ? `Vence ${formatDate(activeTask.dueDate)}` : "Sin fecha límite"}</span></div>
        <h1 id="task-detail-title">{activeTask.title}</h1>
        <p className="task-detail-card__description">{activeTask.description || "Esta tarea no tiene descripción."}</p>
        <dl className="task-detail-card__metadata"><div><dt>Creada</dt><dd>{formatDateTime(activeTask.createdAt)}</dd></div><div><dt>Estado</dt><dd>{activeTask.completed ? "Completada" : "Pendiente"}</dd></div>{activeTask.completedAt && <div><dt>Completada</dt><dd>{formatDateTime(activeTask.completedAt)}</dd></div>}</dl>
        <div className="task-form__actions"><button className="task-button task-button--primary" type="button" onClick={toggle}>{activeTask.completed ? "Reabrir tarea" : "Marcar como completada"}</button><Link className="task-button task-button--secondary" to={`/listas/${activeList.id}/tareas/${activeTask.id}/editar`}>Editar</Link><button className="task-button task-button--danger" type="button" onClick={remove}>Eliminar</button></div>
      </article>
      <button className="task-link-button" type="button" onClick={() => navigate(`/listas/${activeList.id}`)}>← Volver a {activeList.name}</button>
    </main>
  );
}

export default TareaDetallePage;
