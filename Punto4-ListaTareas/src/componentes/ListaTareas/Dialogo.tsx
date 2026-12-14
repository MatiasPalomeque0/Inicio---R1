/**
 * Archivo: Dialogo.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import ThemeToggle from "../SelectorTema/SelectorTema";

interface Props {
  titulo: string;
  children: ReactNode;
  cerrar: () => void;
  descripcion?: string;
}

export default function Dialogo({ titulo, children, cerrar, descripcion }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (!dialogo.open) dialogo.showModal();
    dialogo.querySelector<HTMLElement>("[data-foco]")?.focus();
  }, []);

  function mantenerFoco(evento: KeyboardEvent<HTMLDialogElement>) {
    if (evento.key !== "Tab") return;
    const controles = [...evento.currentTarget.querySelectorAll<HTMLElement>("button, input, select, textarea")]
      .filter((control) => !control.matches(":disabled") && !control.closest("[hidden]") && control.tabIndex >= 0);
    const primero = controles[0];
    const ultimo = controles.at(-1);
    if (evento.shiftKey ? document.activeElement === primero : document.activeElement === ultimo) {
      evento.preventDefault();
      (evento.shiftKey ? ultimo : primero)?.focus();
    }
  }

  return (
    <dialog
      ref={ref}
      className="dialogo-tareas"
      aria-modal="true"
      aria-labelledby="dialogo-tareas-titulo"
      aria-describedby={descripcion ? "dialogo-tareas-descripcion" : undefined}
      onCancel={(evento) => { evento.preventDefault(); cerrar(); }}
      onClose={cerrar}
      onKeyDown={mantenerFoco}
    >
      <div className="dialogo-encabezado">
        <h2 id="dialogo-tareas-titulo">{titulo}</h2>
        <ThemeToggle />
      </div>
      {descripcion && <p id="dialogo-tareas-descripcion" className="texto-secundario">{descripcion}</p>}
      {children}
    </dialog>
  );
}

