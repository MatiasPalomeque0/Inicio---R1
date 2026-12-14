import { Task } from "../../../types";
import EdicionTareaForm from "./EdicionTareaForm";

interface TareaItemProps {
  tarea: Task;
  estaEditando: boolean;
  onGuardarEdicion: (id: string, texto: string) => boolean;
  onCancelarEdicion: () => void;
  onAlternarCompletada: (id: string) => void;
  onComenzarEdicion: (id: string) => void;
  onEliminar: (id: string) => void;
}

function TareaItem({
  tarea,
  estaEditando,
  onGuardarEdicion,
  onCancelarEdicion,
  onAlternarCompletada,
  onComenzarEdicion,
  onEliminar,
}: TareaItemProps) {
  const fecha = new Date(tarea.createdAt);
  const fechaLegible = Number.isNaN(fecha.getTime())
    ? "Fecha no disponible"
    : new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(fecha);

  return (
    <li className={`lista-tareas__item${tarea.completada ? " lista-tareas__item--completada" : ""}`}>
      {estaEditando ? (
        <EdicionTareaForm tarea={tarea} onGuardar={onGuardarEdicion} onCancelar={onCancelarEdicion} />
      ) : (
        <div className="lista-tareas__contenido">
          <div className="lista-tareas__texto">
            <span>{tarea.texto}</span>
            <time dateTime={tarea.createdAt}>Creada {fechaLegible}</time>
          </div>
          <div className="lista-tareas__acciones">
            <label className="lista-tareas__check-label">
              <input
                type="checkbox"
                checked={tarea.completada}
                aria-label={tarea.completada ? `Marcar ${tarea.texto} como pendiente` : `Marcar ${tarea.texto} como completada`}
                onChange={() => onAlternarCompletada(tarea.id)}
              />
              <span>{tarea.completada ? "Completada" : "Pendiente"}</span>
            </label>
            <button className="lista-tareas__accion lista-tareas__accion--editar" type="button" onClick={() => onComenzarEdicion(tarea.id)}>Editar</button>
            <button className="lista-tareas__accion lista-tareas__accion--eliminar" type="button" onClick={() => onEliminar(tarea.id)}>Eliminar</button>
          </div>
        </div>
      )}
    </li>
  );
}

export default TareaItem;
