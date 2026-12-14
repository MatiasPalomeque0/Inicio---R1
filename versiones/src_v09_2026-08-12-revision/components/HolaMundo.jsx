import { useState } from "react";
import "../styles/HolaMundo.css";

function HolaMundo() {
  const [estiloAlternativo, setEstiloAlternativo] = useState(false);

  function cambiarEstilo() {
    setEstiloAlternativo((estiloActual) => !estiloActual);
  }

  return (
    <article
      className={`hola-mundo${estiloAlternativo ? " hola-mundo--alternativo" : ""}`}
    >
      <p className="hola-mundo__etiqueta">Primer componente</p>
      <h2 id="titulo-hola-mundo">Hola, mundo!</h2>
      <p className="hola-mundo__descripcion">
        Probá el botón para experimentar con tipografía, color, bordes y
        espaciado usando CSS.
      </p>
      <button
        className="hola-mundo__boton-estilo"
        type="button"
        aria-pressed={estiloAlternativo}
        onClick={cambiarEstilo}
      >
        {estiloAlternativo ? "Usar estilo original" : "Cambiar estilo"}
      </button>
    </article>
  );
}

export default HolaMundo;
