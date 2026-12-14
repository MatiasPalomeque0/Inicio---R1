/**
 * Archivo: DialogoEliminacion.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useRef, useState } from "react";
import Dialogo from "./Dialogo";

export default function DialogoEliminacion({ titulo, confirmar, cerrar }: { titulo: string; confirmar: () => Promise<string>; cerrar: () => void }) {
  const [error, setError] = useState("");
  const ocupado = useRef(false);
  const [guardando, setGuardando] = useState(false);
  const cancelar = () => { if (!ocupado.current) cerrar(); };
  async function eliminar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setGuardando(true);
    const fallo = await confirmar();
    if (fallo) {
      setError(fallo);
      ocupado.current = false;
      setGuardando(false);
    }
  }
  return (
    <Dialogo titulo="¿Eliminar tarea?" descripcion={"Se eliminará «" + titulo + "»."} cerrar={cancelar}>
      {error && <p className="aviso-error" role="alert">{error}</p>}
      <div className="acciones-dialogo">
        <button type="button" data-foco disabled={guardando} onClick={cancelar}>Cancelar</button>
        <button type="button" className="boton-destructivo" disabled={guardando} onClick={() => void eliminar()}>Confirmar eliminación</button>
      </div>
    </Dialogo>
  );
}

