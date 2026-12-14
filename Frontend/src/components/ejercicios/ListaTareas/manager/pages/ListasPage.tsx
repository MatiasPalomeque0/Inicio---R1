import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ListCard from "../components/ListCard";
import { useTaskManager } from "../useTaskManager";
import { compareLists, getAllTaskStats, normalizeComparable } from "../rules";
import { ListSort, TaskList } from "../types";

function ListasPage() {
  const { lists, deleteList } = useTaskManager();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ListSort>("recent");

  const visibleLists = useMemo(() => {
    const term = normalizeComparable(search);
    return [...lists]
      .filter((list) => !term || normalizeComparable(`${list.name} ${list.description}`).includes(term))
      .sort((a, b) => compareLists(a, b, sort));
  }, [lists, search, sort]);
  const globalStats = getAllTaskStats(lists);

  function handleDelete(list: TaskList) {
    const message = list.tasks.length > 0
      ? `¿Eliminar “${list.name}” y sus ${list.tasks.length} tareas?`
      : `¿Eliminar la lista “${list.name}”?`;
    if (window.confirm(message)) deleteList(list.id);
  }

  return (
    <main className="task-page task-page--lists" aria-labelledby="task-manager-title">
      <div className="task-page__heading">
        <div>
          <p className="task-manager__eyebrow">Organización personal</p>
          <h1 id="task-manager-title">Mis listas</h1>
          <p className="task-page__lead">Separá tus proyectos y seguí el progreso de cada grupo de tareas.</p>
        </div>
        <Link className="task-button task-button--primary task-button--large" to="/listas/crear">+ Crear lista</Link>
      </div>

      <div className="task-toolbar" aria-label="Herramientas de listas">
        <label className="task-field task-field--search" htmlFor="buscar-listas">
          Buscar listas
          <input id="buscar-listas" type="search" value={search} placeholder="Por nombre o descripción" onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="task-field task-field--compact" htmlFor="ordenar-listas">
          Ordenar por
          <select id="ordenar-listas" value={sort} onChange={(event) => setSort(event.target.value as ListSort)}>
            <option value="recent">Más recientes</option>
            <option value="oldest">Más antiguas</option>
            <option value="alphabetical">Nombre</option>
          </select>
        </label>
      </div>

      <div className="task-stat-grid task-stat-grid--global" aria-label="Resumen general de tareas">
        <div><strong>{globalStats.total}</strong><span>Total tareas</span></div>
        <div><strong>{globalStats.pending}</strong><span>Pendientes</span></div>
        <div><strong>{globalStats.completed}</strong><span>Completadas</span></div>
        <div><strong>{globalStats.progress}%</strong><span>Progreso general</span></div>
      </div>

      {visibleLists.length > 0 ? (
        <div className="task-list-grid">
          {visibleLists.map((list) => <ListCard key={list.id} list={list} onDelete={handleDelete} />)}
        </div>
      ) : (
        <div className="task-empty" role="status">
          <span className="task-empty__icon" aria-hidden="true">☷</span>
          <h2>{lists.length === 0 ? "Todavía no hay listas" : "No hay resultados"}</h2>
          <p>{lists.length === 0 ? "Creá tu primera lista para empezar a organizarte." : "Probá con otro término de búsqueda."}</p>
          {lists.length === 0 && <Link className="task-button task-button--secondary" to="/listas/crear">Crear mi primera lista</Link>}
        </div>
      )}
    </main>
  );
}

export default ListasPage;
