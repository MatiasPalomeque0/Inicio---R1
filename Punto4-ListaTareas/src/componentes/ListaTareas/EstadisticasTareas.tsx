/**
 * Archivo: EstadisticasTareas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { ESTADOS, NOMBRES_ESTADO, type Tarea } from "./tipos";

export default function EstadisticasTareas({ tareas }: { tareas: Tarea[] }) {
  const totales = { pendiente: 0, "en-proceso": 0, completada: 0 };
  for (const tarea of tareas) totales[tarea.estado]++;

  return (
    <section aria-label="Estadísticas generales">
      <dl className="estadisticas-tareas">
        {ESTADOS.map((estado) => (
          <div key={estado} className={"estadistica estadistica-" + estado}>
            <dt>{NOMBRES_ESTADO[estado]}</dt>
            <dd>{totales[estado]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

