import { useMemo, useState } from "react";
import { TaskFilter } from "../../../types";
import NuevaTareaForm from "./NuevaTareaForm";
import useTareas from "./useTareas";
import ResumenTareas from "./ResumenTareas";
import TareaItem from "./TareaItem";
import "./ListaTareas.css";

const filtros: Array<{ value: TaskFilter; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendientes" },
  { value: "completed", label: "Completadas" },
];

/** Implementación histórica de una lista única; el gestor ampliado vive en /listas. */
function ListaTareas() {
  const {
    tareas,
    tareasCompletadas,
    tareaEditandoId,
    error,
    agregarTarea,
    alternarCompletada,
    eliminarTarea,
    eliminarCompletadas,
    comenzarEdicion,
    cancelarEdicion,
    guardarEdicion,
  } = useTareas();
  const [filtro, setFiltro] = useState<TaskFilter>("all");
  const [busqueda, setBusqueda] = useState("");

  const tareasVisibles = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    return tareas.filter((tarea) => {
      const coincideFiltro = filtro === "all" || (filtro === "completed" ? tarea.completada : !tarea.completada);
      const coincideBusqueda = !termino || tarea.texto.toLocaleLowerCase().includes(termino);
      return coincideFiltro && coincideBusqueda;
    });
  }, [busqueda, filtro, tareas]);

  function confirmarEliminacion(id: string) {
    const tarea = tareas.find((item) => item.id === id);
    if (tarea && window.confirm(`¿Eliminar la tarea “${tarea.texto}”?`)) eliminarTarea(id);
  }

  return (
    <article className="lista-tareas">
      <div className="lista-tareas__encabezado">
        <div>
          <p className="lista-tareas__etiqueta">Ejercicio 4 · estado persistente</p>
          <h2 id="titulo-tareas">Lista de tareas</h2>
          <p className="lista-tareas__introduccion">
            Agregá, buscá, editá y organizá tus actividades. Los datos sobreviven al cierre y la recarga.
          </p>
        </div>
        <button
          className="lista-tareas__limpiar"
          type="button"
          disabled={tareasCompletadas === 0}
          onClick={() => {
            if (window.confirm("¿Eliminar todas las tareas completadas?")) eliminarCompletadas();
          }}
        >
          Limpiar completadas
        </button>
      </div>

      <ResumenTareas total={tareas.length} completadas={tareasCompletadas} />
      <NuevaTareaForm onAgregar={agregarTarea} />

      <div className="lista-tareas__herramientas">
        <label htmlFor="buscar-tareas">
          Buscar tareas
          <input id="buscar-tareas" type="search" value={busqueda} placeholder="Filtrar por título" onChange={(event) => setBusqueda(event.target.value)} />
        </label>
        <div className="lista-tareas__filtros" aria-label="Filtrar tareas">
          {filtros.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              className={filtro === opcion.value ? "lista-tareas__filtro lista-tareas__filtro--activo" : "lista-tareas__filtro"}
              aria-pressed={filtro === opcion.value}
              onClick={() => setFiltro(opcion.value)}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="lista-tareas__error" role="alert">{error}</p>}

      {tareasVisibles.length === 0 ? (
        <p className="lista-tareas__vacio" role="status">
          {tareas.length === 0 ? "Todavía no hay tareas. Agregá la primera." : "No hay tareas que coincidan con tu búsqueda."}
        </p>
      ) : (
        <ul className="lista-tareas__listado">
          {tareasVisibles.map((tarea) => (
            <TareaItem
              key={tarea.id}
              tarea={tarea}
              estaEditando={tareaEditandoId === tarea.id}
              onGuardarEdicion={guardarEdicion}
              onCancelarEdicion={cancelarEdicion}
              onAlternarCompletada={alternarCompletada}
              onComenzarEdicion={comenzarEdicion}
              onEliminar={confirmarEliminacion}
            />
          ))}
        </ul>
      )}
    </article>
  );
}

export default ListaTareas;
