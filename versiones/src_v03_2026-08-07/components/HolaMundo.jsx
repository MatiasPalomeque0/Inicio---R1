import "../styles/HolaMundo.css";

function HolaMundo() {
  return (
    <article className="hola-mundo">
      <p className="hola-mundo__etiqueta">Primer componente</p>
      <h2 id="titulo-hola-mundo">Hola, mundo!</h2>
      <p className="hola-mundo__descripcion">
        Un mensaje simple presentado con estilos CSS separados del JSX.
      </p>
    </article>
  );
}

export default HolaMundo;
