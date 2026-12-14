/**
 * Archivo: DialogoImportacion.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useRef, useState } from "react";
import Dialogo from "./Dialogo";

interface Props {
  total: number;
  omitidas: number;
  duplicadas: number;
  permiteRestaurar: boolean;
  equivalente: boolean;
  actuales: number;
  importar: (reemplazar: boolean) => Promise<string>;
  cerrar: () => void;
}

export default function DialogoImportacion({ total, omitidas, duplicadas, permiteRestaurar, equivalente, actuales, importar, cerrar }: Props) {
  const [error, setError] = useState("");
  const ocupado = useRef(false);
  const [guardando, setGuardando] = useState(false);
  const cancelar = () => { if (!ocupado.current) cerrar(); };
  async function aplicar(reemplazar: boolean) {
    if (ocupado.current) return;
    ocupado.current = true;
    setGuardando(true);
    const fallo = await importar(reemplazar);
    if (fallo) {
      setError(fallo);
      ocupado.current = false;
      setGuardando(false);
    }
  }
  return (
    <Dialogo titulo="Cargar tareas" descripcion={total + (total === 1 ? " tarea detectada." : " tareas detectadas.")} cerrar={cancelar}>
      <p>Al combinar se importarán {total - omitidas} y se omitirán {omitidas}.</p>
      <p className="texto-secundario">{equivalente ? "Los datos ya coinciden con el tablero actual."
        : `Confirmar el reemplazo eliminará las ${actuales} tareas actuales del tablero después de guardar una copia.`}</p>
      {duplicadas > 0 && !equivalente && <p className="aviso-error">
        {permiteRestaurar ? "Confirmar el reemplazo restaurará también los duplicados históricos del respaldo."
          : "El archivo contiene tareas activas duplicadas. Solo se pueden combinar."}
      </p>}
      {error && <p className="aviso-error" role="alert">{error}</p>}
      <div className="acciones-dialogo">
        <button type="button" data-foco disabled={guardando} onClick={cancelar}>Cancelar</button>
        <button type="button" className="boton-primario" disabled={guardando} onClick={() => void aplicar(false)}>Combinar</button>
        <button type="button" className="boton-destructivo" disabled={(duplicadas > 0 && !permiteRestaurar && !equivalente) || guardando} onClick={() => void aplicar(true)}>Confirmar reemplazo</button>
      </div>
    </Dialogo>
  );
}

