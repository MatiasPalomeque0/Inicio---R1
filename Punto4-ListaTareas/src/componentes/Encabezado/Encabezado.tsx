/**
 * Archivo: Encabezado.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import SelectorTema from "../SelectorTema/SelectorTema";
import "./Encabezado.css";

function Encabezado() {
  return (
    <header className="r1-navbar">
      <div className="r1-navbar__inner">
        <div className="r1-navbar__brand">
          <svg className="r1-navbar__logo" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
            <use href={import.meta.env.BASE_URL + "r1.svg#r1-symbol"} />
          </svg>
          <span>R1</span>
        </div>
        <SelectorTema />
      </div>
    </header>
  );
}

export default Encabezado;

