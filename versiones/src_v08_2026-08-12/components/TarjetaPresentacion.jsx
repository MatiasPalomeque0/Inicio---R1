import "../styles/TarjetaPresentacion.css";

function TarjetaPresentacion({ nombre, apellido, profesion, imagen }) {
  return (
    <article className="tarjeta-presentacion">
      <img
        className="tarjeta-presentacion__imagen"
        src={imagen}
        alt={`Foto ilustrativa de ${nombre} ${apellido}`}
      />
      <div className="tarjeta-presentacion__contenido">
        <p className="tarjeta-presentacion__etiqueta">Tarjeta de presentación</p>
        <h2 id="titulo-tarjeta">
          {nombre} {apellido}
        </h2>
        <p className="tarjeta-presentacion__profesion">{profesion}</p>
      </div>
    </article>
  );
}

export default TarjetaPresentacion;
