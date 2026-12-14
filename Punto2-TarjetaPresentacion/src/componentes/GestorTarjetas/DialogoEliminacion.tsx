/**
 * Archivo: DialogoEliminacion.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from "react";

interface DialogoEliminacionProps {
  nombreCompleto: string;
  onCancelar: () => void;
  onConfirmar: () => Promise<string | undefined>;
}

export default function DialogoEliminacion({ nombreCompleto, onCancelar, onConfirmar }: DialogoEliminacionProps) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const confirmar = useRef<HTMLButtonElement>(null);
  const confirmando = useRef(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (dialogo.current && !dialogo.current.open) dialogo.current.showModal();
    cancelar.current?.focus();
  }, []);

  const mantenerFoco = (evento: React.KeyboardEvent<HTMLDialogElement>) => {
    if (evento.key !== "Tab") return;
    evento.preventDefault();
    if (confirmando.current) return;
    const siguiente = document.activeElement === cancelar.current ? confirmar.current : cancelar.current;
    siguiente?.focus();
  };

  const eliminar = async () => {
    if (confirmando.current) return;
    confirmando.current = true;
    setEliminando(true);
    const fallo = await onConfirmar();
    if (fallo) {
      confirmando.current = false;
      setEliminando(false);
      cancelar.current?.focus();
      setError(fallo);
    }
  };

  return (
    <dialog
      ref={dialogo}
      className="gestor-tarjetas__dialogo"
      aria-modal="true"
      aria-labelledby="titulo-confirmacion"
      aria-describedby="detalle-confirmacion"
      onCancel={(evento) => { evento.preventDefault(); if (!confirmando.current) onCancelar(); }}
      onClose={onCancelar}
      onKeyDown={mantenerFoco}
    >
      <h2 id="titulo-confirmacion">¿Eliminar tarjeta?</h2>
      <p id="detalle-confirmacion">Se eliminará la tarjeta de {nombreCompleto}.</p>
      {error && <p className="formulario-tarjeta__error-guardado" role="alert">{error}</p>}
      <div className="gestor-tarjetas__dialogo-acciones">
        <button type="button" ref={confirmar} className="gestor-tarjetas__confirmar" aria-disabled={eliminando} onClick={eliminar}>Confirmar eliminación</button>
        <button type="button" ref={cancelar} className="gestor-tarjetas__cancelar" aria-disabled={eliminando} onClick={() => { if (!confirmando.current) onCancelar(); }}>Cancelar</button>
      </div>
    </dialog>
  );
}
