import { useState } from "react";
import "../styles/Contador.css";

function Contador() {
  const [contador, setContador] = useState(0);

  function incrementar() {
    setContador((valorActual) => valorActual + 1);
  }

  function decrementar() {
    setContador((valorActual) => valorActual - 1);
  }

  return (
    <article className="contador">
      <h2 id="titulo-contador">Contador</h2>
      <p className="contador__valor" aria-live="polite">
        {contador}
      </p>
      <div className="contador__acciones">
        <button
          className="contador__boton"
          type="button"
          aria-label="Decrementar contador"
          onClick={decrementar}
        >
          −
        </button>
        <button
          className="contador__boton contador__boton--principal"
          type="button"
          aria-label="Incrementar contador"
          onClick={incrementar}
        >
          +
        </button>
      </div>
    </article>
  );
}

export default Contador;
