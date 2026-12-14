import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TaskCard from "../components/TaskCard";
import { useTaskManager } from "../useTaskManager";
import { compareTasks, getTaskStats, isOverdue, normalizeComparable } from "../rules";
import { ManagedTask, TaskManagerFilter, TaskManagerSort } from "../types";
import ManagerNotFound from "./ManagerNotFound";

function ListaDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { findList, completeTask, reopenTask, deleteTask, deleteCompletedTasks } = useTaskManager();
  const list = findList(id);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TaskManagerFilter>("all");
  const [sort, setSort] = useState<TaskManagerSort>("recent");
  const tasks = list?.tasks ?? [];

  const visibleTasks = useMemo(() => {
    const term = normalizeComparable(search);
    return [...tasks]
      .filter((task) => {
        const matchesFilter = filter === "all" || (filter === "pending" && !task.completed) || (filter === "completed" && task.completed) || (filter === "overdue" && isOverdue(task));
        const matchesSearch = !term || normalizeComparable(`${task.title} ${task.description}`).includes(term);
        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => compareTasks(a, b, sort));
  }, [filter, search, sort, tasks]);

  if (!list) return <ManagerNotFound message="La lista solicitada no existe o fue eliminada." />;
  const activeList = list;
  const stats = getTaskStats(activeList.tasks);

  function handleToggle(task: ManagedTask) {
    if (task.completed) reopenTask(activeList.id, task.id);
    else completeTask(activeList.id, task.id);
  }

  function handleDelete(task: ManagedTask) {
    if (window.confirm(`¿Eliminar la tarea “${task.title}”?`)) deleteTask(activeList.id, task.id);
  }

  function handleDeleteCompleted() {
    if (window.confirm(`¿Eliminar las ${stats.completed} tareas completadas?`)) deleteCompletedTasks(activeList.id);
  }

  return (
    <main className="task-page task-page--detail" aria-labelledby="list-detail-title">
      <div className="task-breadcrumb"><Link to="/listas">Mis listas</Link><span aria-hidden="true">/</span><span>{list.name}</span></div>
      <div className="task-page__heading">
        <div className="task-page__title-with-color"><span className="task-list-dot" style={{ backgroundColor: list.color }} aria-hidden="true" /><div><h1 id="list-detail-title">{list.name}</h1><p className="task-page__lead">{list.description || "Organizá las tareas de esta lista."}</p></div></div>
        <div className="task-page__heading-actions"><Link className="task-button task-button--secondary" to={`/listas/${list.id}/editar`}>Editar lista</Link><Link className="task-button task-button--primary" to={`/listas/${list.id}/tareas/crear`}>+ Nueva tarea</Link></div>
      </div>

      <div className="task-stat-grid" aria-label="Resumen de la lista">
        <div><strong>{stats.total}</strong><span>Total</span></div>
        <div><strong>{stats.pending}</strong><span>Pendientes</span></div>
        <div><strong>{stats.completed}</strong><span>Completadas</span></div>
        <div><strong>{stats.overdue}</strong><span>Vencidas</span></div>
      </div>
      <div className="task-progress task-progress--large" aria-label={`${stats.progress}% completado`}><span style={{ width: `${stats.progress}%` }} /></div>

      <div className="task-toolbar task-toolbar--tasks" aria-label="Herramientas de tareas">
        <label className="task-field task-field--search" htmlFor="buscar-tareas-gestor">Buscar tareas<input id="buscar-tareas-gestor" type="search" value={search} placeholder="Título o descripción" onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="task-field task-field--compact" htmlFor="filtrar-tareas">Filtrar por<select id="filtrar-tareas" value={filter} onChange={(event) => setFilter(event.target.value as TaskManagerFilter)}><option value="all">Todas</option><option value="pending">Pendientes</option><option value="completed">Completadas</option><option value="overdue">Vencidas</option></select></label>
        <label className="task-field task-field--compact" htmlFor="ordenar-tareas">Ordenar por<select id="ordenar-tareas" value={sort} onChange={(event) => setSort(event.target.value as TaskManagerSort)}><option value="recent">Más recientes</option><option value="oldest">Más antiguas</option><option value="alphabetical">Título</option><option value="priority">Prioridad</option><option value="dueDate">Fecha límite</option></select></label>
      </div>

      <div className="task-actions-row"><span>{visibleTasks.length} de {stats.total} tareas visibles</span><button className="task-button task-button--ghost" type="button" disabled={stats.completed === 0} onClick={handleDeleteCompleted}>Limpiar completadas</button></div>
      {visibleTasks.length > 0 ? <ul className="task-list" aria-label={`Tareas de ${list.name}`}>{visibleTasks.map((task) => <TaskCard key={task.id} task={task} listId={list.id} onToggle={handleToggle} onDelete={handleDelete} />)}</ul> : <div className="task-empty task-empty--small" role="status"><h2>{list.tasks.length === 0 ? "Esta lista está vacía" : "No hay tareas que coincidan"}</h2><p>{list.tasks.length === 0 ? "Agregá una tarea para comenzar." : "Probá cambiando el filtro o la búsqueda."}</p>{list.tasks.length === 0 && <Link className="task-button task-button--secondary" to={`/listas/${list.id}/tareas/crear`}>Crear primera tarea</Link>}</div>}
      <button className="task-link-button" type="button" onClick={() => navigate("/listas")}>← Volver a mis listas</button>
    </main>
  );
}

export default ListaDetallePage;
