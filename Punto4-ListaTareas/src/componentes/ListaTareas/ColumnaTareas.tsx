/**
 * Archivo: ColumnaTareas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import TarjetaTarea, { type AccionesTarea } from "./TarjetaTarea";
import { NOMBRES_ESTADO, type Estado, type Tarea } from "./tipos";

interface Props {
  estado: Estado;
  tareas: Tarea[];
  hoy: string;
  acciones: AccionesTarea;
  contraida: boolean;
  alternar: () => void;
}

export default function ColumnaTareas({ estado, tareas, hoy, acciones, contraida, alternar }: Props) {
  const contenido = "columna-lista-" + estado;
  return (
    <section className="columna-tareas" aria-labelledby={"columna-titulo-" + estado}>
      <div className="columna-encabezado">
        <h3 id={"columna-titulo-" + estado}>{NOMBRES_ESTADO[estado]} <span className="cantidad-columna">{tareas.length}</span></h3>
        {estado === "completada" && (
          <button type="button" className="boton-contraer" aria-expanded={!contraida} aria-controls={contenido} onClick={alternar}>
            {contraida ? "Expandir" : "Contraer"}
          </button>
        )}
      </div>
      <div id={contenido} className="columna-lista" hidden={contraida}>
        {tareas.length ? tareas.map((tarea) => <TarjetaTarea key={tarea.id} tarea={tarea} hoy={hoy} acciones={acciones} />)
          : <p className="columna-vacia">Sin tareas en esta columna.</p>}
      </div>
    </section>
  );
}

