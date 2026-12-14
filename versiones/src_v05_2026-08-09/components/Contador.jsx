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
      <p className="contador__etiqueta">Estado de React</p>
      <h2 id="titulo-contador">Contador</h2>
      <p className="contador__valor" aria-live="polite">
        {contador}
      </p>
      <div className="contador__acciones">
        <button className="contador__boton" type="button" onClick={decrementar}>
          Decrementar
        </button>
        <button className="contador__boton contador__boton--principal" type="button" onClick={incrementar}>
          Incrementar
        </button>
      </div>
    </article>
  );
}

export default Contador;
