import { useState } from "react";
import "../styles/ListaTareas.css";

function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [textoNuevaTarea, setTextoNuevaTarea] = useState("");

  function agregarTarea(event) {
    event.preventDefault();

    const nuevaTarea = {
      id: Date.now(),
      texto: textoNuevaTarea,
      completada: false,
    };

    setTareas((tareasActuales) => [...tareasActuales, nuevaTarea]);
    setTextoNuevaTarea("");
  }

  function marcarTareaComoCompletada(id) {
    setTareas((tareasActuales) =>
      tareasActuales.map((tarea) =>
        tarea.id === id
          ? { ...tarea, completada: true }
          : tarea,
      ),
    );
  }

  return (
    <article className="lista-tareas">
      <p className="lista-tareas__etiqueta">Arreglo en el estado</p>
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

      <ul className="lista-tareas__listado">
        {tareas.map((tarea) => (
          <li
            className={`lista-tareas__item${tarea.completada ? " lista-tareas__item--completada" : ""}`}
            key={tarea.id}
          >
            <div className="lista-tareas__contenido">
              <span>{tarea.texto}</span>
              <button
                className="lista-tareas__completar"
                type="button"
                disabled={tarea.completada}
                onClick={() => marcarTareaComoCompletada(tarea.id)}
              >
                {tarea.completada ? "Completada" : "Marcar completada"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default ListaTareas;
