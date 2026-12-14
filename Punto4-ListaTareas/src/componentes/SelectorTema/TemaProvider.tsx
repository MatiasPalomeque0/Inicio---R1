/**
 * Archivo: TemaProvider.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ContextoTema, type Tema } from "./ContextoTema";

const CLAVE = "r1-punto4-theme";

function temaInicial(): Tema {
  try {
    const guardado = window.localStorage.getItem(CLAVE);
    if (guardado === "light" || guardado === "dark") return guardado;
  } catch {
    // La preferencia del sistema funciona aunque no haya almacenamiento.
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState(temaInicial);
  const aplicado = useRef(tema);
  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    if (aplicado.current === tema) return;
    aplicado.current = tema;
    try {
      window.localStorage.setItem(CLAVE, tema);
    } catch {
      // El tema sigue disponible para la sesión actual.
    }
  }, [tema]);

  return (
    <ContextoTema.Provider value={{ tema, alternar: () => setTema((actual) => actual === "dark" ? "light" : "dark") }}>
      {children}
    </ContextoTema.Provider>
  );
}

