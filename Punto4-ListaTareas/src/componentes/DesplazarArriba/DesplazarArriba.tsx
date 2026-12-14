/**
 * Archivo: DesplazarArriba.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useState } from "react";
import "./DesplazarArriba.css";

/** Muestra un acceso rápido al inicio solamente cuando existe desplazamiento. */
function DesplazarArriba() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 250);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const scrollToTop = () => {
    const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <button className={`scroll-to-top${visible ? " scroll-to-top--visible" : ""}`} type="button" onClick={scrollToTop} aria-label="Volver arriba" aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
      <span aria-hidden="true">↑</span>
    </button>
  );
}

export default DesplazarArriba;

