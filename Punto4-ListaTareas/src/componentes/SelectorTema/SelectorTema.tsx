/**
 * Archivo: SelectorTema.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useContext } from "react";
import { ContextoTema } from "./ContextoTema";

export default function SelectorTema() {
  const { tema, alternar } = useContext(ContextoTema);
  const etiqueta = tema === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";

  return (
    <button className="theme-toggle" type="button" onClick={alternar} aria-label={etiqueta} title={etiqueta}>
      <span aria-hidden="true">{tema === "dark" ? "☼" : "☾"}</span>
    </button>
  );
}

