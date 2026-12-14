/**
 * Archivo: FiltrosTareas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { ESTADOS, NOMBRES_PRIORIDAD, OPCIONES_ESTADO, PRIORIDADES, SIN_FILTROS } from "./tipos";

export type Filtros = typeof SIN_FILTROS;

export default function FiltrosTareas({ filtros, cambiar }: { filtros: Filtros; cambiar: (filtros: Filtros) => void }) {
  return (
    <section className="filtros-tareas" aria-label="Buscar y filtrar tareas">
      <label className="campo-tarea">
        Buscar tareas
        <input type="search" placeholder="Título o descripción" value={filtros.texto} onChange={(evento) => cambiar({ ...filtros, texto: evento.target.value })} />
      </label>
      <label className="campo-tarea">
        Filtrar por estado
        <select value={filtros.estado} onChange={(evento) => cambiar({ ...filtros, estado: evento.target.value })}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((estado) => <option key={estado} value={estado}>{OPCIONES_ESTADO[estado]}</option>)}
        </select>
      </label>
      <label className="campo-tarea">
        Filtrar por prioridad
        <select value={filtros.prioridad} onChange={(evento) => cambiar({ ...filtros, prioridad: evento.target.value })}>
          <option value="">Todas las prioridades</option>
          {PRIORIDADES.map((prioridad) => <option key={prioridad} value={prioridad}>{NOMBRES_PRIORIDAD[prioridad]}</option>)}
        </select>
      </label>
      {(filtros.texto || filtros.estado || filtros.prioridad) && <button type="button" onClick={() => cambiar(SIN_FILTROS)}>Limpiar filtros</button>}
    </section>
  );
}

