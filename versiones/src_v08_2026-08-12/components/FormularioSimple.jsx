import { useState } from "react";
import "../styles/FormularioSimple.css";

function FormularioSimple() {
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  function manejarEnvio(event) {
    event.preventDefault();

    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
      setError("Por favor, ingresá tu nombre.");
      setMensaje("");
      return;
    }

    setMensaje(`Bienvenido, ${nombreLimpio}`);
    setError("");
  }

  return (
    <article className="formulario-simple">
      <p className="formulario-simple__etiqueta">Estado y eventos</p>
      <h2 id="titulo-formulario">Formulario simple</h2>

      <form className="formulario-simple__formulario" onSubmit={manejarEnvio}>
        <label htmlFor="nombre-usuario">Nombre de usuario</label>
        <input
          id="nombre-usuario"
          type="text"
          value={nombre}
          onChange={(event) => setNombre(event.target.value)}
        />
        <button className="formulario-simple__boton" type="submit">
          Enviar
        </button>
      </form>

      {error && (
        <p className="formulario-simple__error" role="alert">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="formulario-simple__mensaje" aria-live="polite">
          {mensaje}
        </p>
      )}
    </article>
  );
}

export default FormularioSimple;
