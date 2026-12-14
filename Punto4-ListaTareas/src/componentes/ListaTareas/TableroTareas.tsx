/**
 * Archivo: TableroTareas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import ColumnaTareas from "./ColumnaTareas";
import { ESTADOS, type Tarea } from "./tipos";
import type { AccionesTarea } from "./TarjetaTarea";

interface Props {
  tareas: Tarea[];
  hoy: string;
  acciones: AccionesTarea;
  contraida: boolean;
  alternar: () => void;
  sinCoincidencias: boolean;
}

export default function TableroTareas({ tareas, hoy, acciones, contraida, alternar, sinCoincidencias }: Props) {
  return (
    <section className="tablero-tareas" aria-labelledby="tablero-titulo">
      <h2 id="tablero-titulo" tabIndex={-1}>Tablero</h2>
      {sinCoincidencias && <p className="aviso" role="status">Ninguna tarea coincide con la búsqueda.</p>}
      <div className="columnas-tareas">
        {ESTADOS.map((estado) => (
          <ColumnaTareas key={estado} estado={estado} tareas={tareas.filter((tarea) => tarea.estado === estado)}
            hoy={hoy} acciones={acciones} contraida={estado === "completada" && contraida} alternar={alternar} />
        ))}
      </div>
    </section>
  );
}

