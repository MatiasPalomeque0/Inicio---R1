/**
 * Archivo: SelectorTema.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "r1-punto2-theme";

function getInitialTheme(): Theme {
  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch {
    // Se conserva un tema utilizable si la preferencia no está disponible.
  }
  const prefersDark = typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

/** Permite elegir el tema visual y conserva la preferencia de este proyecto. */
function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const appliedTheme = useRef(theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (appliedTheme.current === theme) return;
    appliedTheme.current = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // El tema sigue funcionando en memoria.
    }
  }, [theme]);

  const nextTheme = theme === "dark" ? "light" : "dark";
  const nextThemeLabel = nextTheme === "dark" ? "oscuro" : "claro";

  return (
    <button className="theme-toggle" type="button" onClick={() => setTheme(nextTheme)} aria-label={`Cambiar a modo ${nextThemeLabel}`} title={`Cambiar a modo ${nextThemeLabel}`}>
      <span aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
    </button>
  );
}

export default ThemeToggle;
