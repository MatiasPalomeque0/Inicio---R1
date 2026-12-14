/**
 * Archivo: TarjetaTarea.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useId, useRef } from "react";
import { mostrarFecha } from "./fechas";
import { ESTADOS, NOMBRES_PRIORIDAD, OPCIONES_ESTADO, type Estado, type Tarea } from "./tipos";
import { esEstado } from "./validacion";

export interface AccionesTarea {
  editar: (tarea: Tarea, origen: HTMLElement) => void;
  eliminar: (tarea: Tarea, origen: HTMLElement) => void;
  cambiarEstado: (tarea: Tarea, estado: Estado) => Promise<void>;
}

export default function TarjetaTarea({ tarea, hoy, acciones }: { tarea: Tarea; hoy: string; acciones: AccionesTarea }) {
  const encabezado = useId();
  const cambiando = useRef(false);
  const activa = tarea.estado !== "completada";
  const vencida = activa && tarea.entrega && tarea.entrega < hoy;
  const venceHoy = activa && tarea.entrega === hoy;

  return (
    <article className="tarjeta-tarea" id={"tarea-" + tarea.id} aria-labelledby={encabezado} tabIndex={-1}>
      <h4 id={encabezado}>{tarea.titulo}</h4>
      {tarea.descripcion && <p className="tarjeta-tarea-descripcion">{tarea.descripcion}</p>}
      <div className="tarea-datos">
        <span className={"prioridad prioridad-" + tarea.prioridad}>Prioridad {NOMBRES_PRIORIDAD[tarea.prioridad].toLowerCase()}</span>
        {tarea.entrega && (
          <span className={vencida || venceHoy ? "entrega-vencida" : "texto-secundario"}>
            {vencida ? "Vencida · " : venceHoy ? "Vence hoy · " : "Entrega · "}
            <time dateTime={tarea.entrega}>{mostrarFecha(tarea.entrega)}</time>
          </span>
        )}
      </div>
      <div className="tarea-controles">
        <label className="campo-tarea">
          <span>Estado</span>
          <select
            aria-label={"Estado de " + tarea.titulo}
            value={tarea.estado}
            onChange={async (evento) => {
              const valor = evento.target.value;
              if (!esEstado(valor) || cambiando.current) return;
              cambiando.current = true;
              try {
                await acciones.cambiarEstado(tarea, valor);
              } finally {
                cambiando.current = false;
              }
            }}
          >
            {ESTADOS.map((estado) => <option key={estado} value={estado}>{OPCIONES_ESTADO[estado]}</option>)}
          </select>
        </label>
        <div className="tarea-acciones">
          <button type="button" aria-label={"Editar " + tarea.titulo} onClick={(evento) => acciones.editar(tarea, evento.currentTarget)}>Editar</button>
          <button type="button" className="boton-peligro" aria-label={"Eliminar " + tarea.titulo} onClick={(evento) => acciones.eliminar(tarea, evento.currentTarget)}>Eliminar</button>
        </div>
      </div>
    </article>
  );
}

