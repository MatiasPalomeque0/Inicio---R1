import { useEffect, useState } from "react";
import { Theme } from "../../../types";
import "./ThemeToggle.css";

export const THEME_STORAGE_KEY = "tp-react-theme";

function ThemeToggle() {
  const [tema, setTema] = useState<Theme>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, tema);
    } catch {
      // El tema sigue funcionando aunque el navegador bloquee el almacenamiento.
    }
  }, [tema]);

  const modoOscuroActivo = tema === "dark";

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={modoOscuroActivo ? "Activar modo claro" : "Activar modo oscuro"}
      aria-pressed={modoOscuroActivo}
      title={modoOscuroActivo ? "Modo claro" : "Modo oscuro"}
      onClick={() => setTema((actual) => (actual === "light" ? "dark" : "light"))}
    >
      <span aria-hidden="true">{modoOscuroActivo ? "☀️" : "🌙"}</span>
    </button>
  );
}

export default ThemeToggle;
