import { useState } from "react";
import "../styles/ListaTareas.css";

function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [textoNuevaTarea, setTextoNuevaTarea] = useState("");
  const [tareaEditandoId, setTareaEditandoId] = useState(null);
  const [textoEdicion, setTextoEdicion] = useState("");
  const [error, setError] = useState("");

  function agregarTarea(event) {
    event.preventDefault();

    const textoLimpio = textoNuevaTarea.trim();

    if (!textoLimpio) {
      setError("La tarea no puede estar vacía.");
      return;
    }

    const nuevaTarea = {
      id: Date.now(),
      texto: textoLimpio,
      completada: false,
    };

    setTareas((tareasActuales) => [...tareasActuales, nuevaTarea]);
    setTextoNuevaTarea("");
    setError("");
  }

  function alternarCompletada(id) {
    setTareas((tareasActuales) =>
      tareasActuales.map((tarea) =>
        tarea.id === id
          ? { ...tarea, completada: !tarea.completada }
          : tarea,
      ),
    );
    setError("");
  }

  function eliminarTarea(id) {
    setTareas((tareasActuales) =>
      tareasActuales.filter((tarea) => tarea.id !== id),
    );

    if (tareaEditandoId === id) {
      cancelarEdicion();
    }

    setError("");
  }

  function comenzarEdicion(tarea) {
    setTareaEditandoId(tarea.id);
    setTextoEdicion(tarea.texto);
    setError("");
  }

  function cancelarEdicion() {
    setTareaEditandoId(null);
    setTextoEdicion("");
  }

  function guardarEdicion(event, id) {
    event.preventDefault();

    const textoLimpio = textoEdicion.trim();

    if (!textoLimpio) {
      setError("La edición no puede quedar vacía.");
      return;
    }

    setTareas((tareasActuales) =>
      tareasActuales.map((tarea) =>
        tarea.id === id ? { ...tarea, texto: textoLimpio } : tarea,
      ),
    );
    cancelarEdicion();
    setError("");
  }

  return (
    <article className="lista-tareas">
      <h2 id="titulo-tareas">Lista de tareas</h2>

      <form className="lista-tareas__formulario" onSubmit={agregarTarea}>
        <label htmlFor="nueva-tarea">Nueva tarea</label>
        <div className="lista-tareas__entrada">
          <input
            id="nueva-tarea"
            type="text"
            value={textoNuevaTarea}
            onChange={(event) => setTextoNuevaTarea(event.target.value)}
          />
          <button className="lista-tareas__boton" type="submit">
            Agregar tarea
          </button>
        </div>
      </form>

      {error && (
        <p className="lista-tareas__error" role="alert">
          {error}
        </p>
      )}

      <ul className="lista-tareas__listado">
        {tareas.map((tarea) => (
          <li
            className={`lista-tareas__item${tarea.completada ? " lista-tareas__item--completada" : ""}`}
            key={tarea.id}
          >
            {tareaEditandoId === tarea.id ? (
              <form
                className="lista-tareas__edicion"
                onSubmit={(event) => guardarEdicion(event, tarea.id)}
              >
                <label htmlFor={`editar-tarea-${tarea.id}`}>Editar tarea</label>
                <div className="lista-tareas__entrada">
                  <input
                    id={`editar-tarea-${tarea.id}`}
                    type="text"
                    value={textoEdicion}
                    onChange={(event) => setTextoEdicion(event.target.value)}
                  />
                  <button className="lista-tareas__boton" type="submit">
                    Guardar
                  </button>
                  <button
                    className="lista-tareas__boton lista-tareas__boton--secundario"
                    type="button"
                    onClick={cancelarEdicion}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="lista-tareas__contenido">
                <span>{tarea.texto}</span>
                <div className="lista-tareas__acciones">
                  <button
                    className="lista-tareas__completar"
                    type="button"
                    aria-label={
                      tarea.completada
                        ? `Desmarcar ${tarea.texto}`
                        : `Marcar ${tarea.texto} como completada`
                    }
                    onClick={() => alternarCompletada(tarea.id)}
                  >
                    {tarea.completada ? "✓" : "☐"}
                  </button>
                  <button
                    className="lista-tareas__accion lista-tareas__accion--editar"
                    type="button"
                    onClick={() => comenzarEdicion(tarea)}
                  >
                    Editar
                  </button>
                  <button
                    className="lista-tareas__accion lista-tareas__accion--eliminar"
                    type="button"
                    onClick={() => eliminarTarea(tarea.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default ListaTareas;
