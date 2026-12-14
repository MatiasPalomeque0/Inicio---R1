import { useEffect, useState } from "react";
import "../styles/ThemeToggle.css";

const THEME_STORAGE_KEY = "tp-react-theme";

function ThemeToggle() {
  const [tema, setTema] = useState(() => {
    const temaGuardado = window.localStorage.getItem(THEME_STORAGE_KEY);
    return temaGuardado === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    window.localStorage.setItem(THEME_STORAGE_KEY, tema);
  }, [tema]);

  function alternarTema() {
    setTema((temaActual) => (temaActual === "light" ? "dark" : "light"));
  }

  const modoOscuroActivo = tema === "dark";

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={
        modoOscuroActivo ? "Activar modo claro" : "Activar modo oscuro"
      }
      title={modoOscuroActivo ? "Modo claro" : "Modo oscuro"}
      onClick={alternarTema}
    >
      <span aria-hidden="true">{modoOscuroActivo ? "☀️" : "🌙"}</span>
    </button>
  );
}

export default ThemeToggle;
