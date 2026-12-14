/**
 * Archivo: TarjetasListado.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { Tarjeta } from "../../tipos/tarjetas";
import TarjetaPresentacion from "../TarjetaPresentacion/TarjetaPresentacion";
import "./TarjetasListado.css";

interface TarjetasListadoProps {
  tarjetas: Tarjeta[];
  onEditar: (id: string) => void;
  onEliminar: (id: string, boton: HTMLButtonElement) => void;
}

/** Renderiza el listado y delega cada tarjeta individual en un componente reutilizable. */
function TarjetasListado({ tarjetas, onEditar, onEliminar }: TarjetasListadoProps) {
  return (
    <section className="tarjetas-listado" aria-labelledby="titulo-listado-tarjetas">
      <h2 id="titulo-listado-tarjetas" tabIndex={-1}>Tarjetas</h2>
      {tarjetas.length === 0 ? (
        <p className="tarjetas-listado__vacio" role="status">Todavía no hay tarjetas</p>
      ) : (
        <div className="tarjetas-listado__grilla">
          {tarjetas.map((tarjeta) => <TarjetaPresentacion key={tarjeta.id} {...tarjeta} onEditar={onEditar} onEliminar={onEliminar} />)}
        </div>
      )}
    </section>
  );
}

export default TarjetasListado;
