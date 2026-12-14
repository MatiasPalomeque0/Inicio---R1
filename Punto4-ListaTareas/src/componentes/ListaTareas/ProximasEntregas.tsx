/**
 * Archivo: ProximasEntregas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { diasHasta, mostrarFecha } from "./fechas";
import type { Tarea } from "./tipos";

export default function ProximasEntregas({ tareas, hoy, localizar }: { tareas: Tarea[]; hoy: string; localizar: (id: string) => void }) {
  const entregas = tareas.filter((tarea) => tarea.estado !== "completada" && tarea.entrega)
    .sort((a, b) => a.entrega.localeCompare(b.entrega));

  return (
    <section className="panel-entregas" aria-labelledby="entregas-titulo">
      <h2 id="entregas-titulo">Próximas entregas</h2>
      {!entregas.length ? <p className="texto-secundario">No hay entregas próximas</p> : (
        <ul className="entregas-lista">
          {entregas.map((tarea) => {
            const dias = diasHasta(tarea.entrega, hoy);
            return (
              <li key={tarea.id} className="entrega-item">
                <button type="button" className="localizar-tarea" aria-label={"Localizar " + tarea.titulo} onClick={() => localizar(tarea.id)}>{tarea.titulo}</button>
                <div className={dias <= 0 ? "entrega-vencida" : "texto-secundario"}>
                  <time dateTime={tarea.entrega}>{mostrarFecha(tarea.entrega)}</time>
                  {" · "}
                  {dias < 0 ? "Vencida" : dias === 0 ? "Vence hoy" : dias === 1 ? "Falta 1 día" : "Faltan " + dias + " días"}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

