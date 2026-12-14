import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { ProfileData } from "../../../types";
import "./TarjetaPresentacion.css";

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23e0e7ff'/%3E%3Ccircle cx='200' cy='150' r='70' fill='%236366f1'/%3E%3Cpath d='M80 360c20-92 220-92 240 0' fill='%236366f1'/%3E%3C/svg%3E";

/** Tarjeta reutilizable: todos los datos llegan por props y los cambios salen por onChange. */
export interface TarjetaPresentacionProps {
  initialData: ProfileData;
  onChange?: (data: ProfileData) => void;
  variant?: "editable" | "visual";
  visualLabel?: string;
}

function TarjetaPresentacion({ initialData, onChange, variant = "editable", visualLabel = "Tarjeta de presentación" }: TarjetaPresentacionProps) {
  const [datos, setDatos] = useState<ProfileData>(() => ({
    ...initialData,
    experiencia: [...initialData.experiencia],
  }));
  const [imagenVistaPrevia, setImagenVistaPrevia] = useState(initialData.imagen);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const inputImagenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (variant !== "visual") return;
    setDatos({ ...initialData, experiencia: [...initialData.experiencia] });
    setImagenVistaPrevia(initialData.imagen);
  }, [initialData, variant]);

  useEffect(() => () => {
    if (imagenVistaPrevia.startsWith("blob:")) URL.revokeObjectURL(imagenVistaPrevia);
  }, [imagenVistaPrevia]);

  function actualizarDatos(cambios: Partial<ProfileData>) {
    setDatos((actuales) => {
      const siguientes = { ...actuales, ...cambios };
      onChange?.(siguientes);
      return siguientes;
    });
    setExito("");
  }

  function manejarImagen(event: ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen válida.");
      event.target.value = "";
      return;
    }

    if (archivo.size > MAX_IMAGE_SIZE_BYTES) {
      setError("La imagen no puede superar los 2 MB.");
      event.target.value = "";
      return;
    }

    const nuevaUrl = URL.createObjectURL(archivo);
    setImagenVistaPrevia(nuevaUrl);
    actualizarDatos({ imagen: nuevaUrl });
    setError("");
    setExito("Vista previa actualizada.");
  }

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nombre = datos.nombre.trim();
    const apellido = datos.apellido.trim();
    const profesion = datos.profesion.trim();

    if (!nombre || !apellido || !profesion) {
      setError("Nombre, apellido y profesión son campos obligatorios.");
      setExito("");
      return;
    }

    const datosLimpios = {
      ...datos,
      nombre,
      apellido,
      profesion,
      descripcion: datos.descripcion.trim(),
    };
    setDatos(datosLimpios);
    onChange?.(datosLimpios);
    setError("");
    setExito("Datos actualizados correctamente.");
  }

  function restablecer() {
    const restaurados = { ...initialData, experiencia: [...initialData.experiencia] };
    setDatos(restaurados);
    setImagenVistaPrevia(initialData.imagen);
    setError("");
    setExito("Datos restaurados.");
    if (inputImagenRef.current) inputImagenRef.current.value = "";
    onChange?.(restaurados);
  }

  const imagen = imagenVistaPrevia || FALLBACK_IMAGE;

  const vista = (
    <div className="tarjeta-presentacion__vista">
      <img
        className="tarjeta-presentacion__imagen"
        src={imagen}
        alt={`Foto de perfil de ${datos.nombre} ${datos.apellido}`}
        onError={(event) => {
          event.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="tarjeta-presentacion__contenido">
        <p className="tarjeta-presentacion__etiqueta">{variant === "editable" ? "Ejercicio 2 · Props" : visualLabel}</p>
        <h2 id={variant === "editable" ? "titulo-tarjeta" : undefined}>
          {datos.nombre} {datos.apellido}
        </h2>
        <p className="tarjeta-presentacion__profesion">{datos.profesion}</p>
        {datos.descripcion && <p className="tarjeta-presentacion__descripcion">{datos.descripcion}</p>}
        {variant === "editable" && <>
          <div className="tarjeta-presentacion__datos">
            <p><strong>Ubicación:</strong> {datos.ubicacion}</p>
            <p><strong>Institución:</strong> {datos.institucion}</p>
          </div>
          <div className="tarjeta-presentacion__experiencia">
            <h3>Experiencia</h3>
            <ul>
              {datos.experiencia.map((tecnologia) => <li key={tecnologia}>{tecnologia}</li>)}
            </ul>
          </div>
        </>}
      </div>
    </div>
  );

  if (variant === "visual") return <article className="tarjeta-presentacion tarjeta-presentacion--visual">{vista}</article>;

  return (
    <article className="tarjeta-presentacion">
      {vista}

      <form className="tarjeta-presentacion__formulario" onSubmit={manejarEnvio} noValidate>
        <div className="tarjeta-presentacion__formulario-encabezado">
          <p className="tarjeta-presentacion__formulario-etiqueta">Editar presentación</p>
          <p>Los cambios se reflejan en la tarjeta y se validan al guardar.</p>
        </div>

        <div className="tarjeta-presentacion__campos">
          <label htmlFor="tarjeta-nombre">
            Nombre *
            <input
              id="tarjeta-nombre"
              type="text"
              value={datos.nombre}
              aria-invalid={Boolean(error && !datos.nombre.trim())}
              onChange={(event) => actualizarDatos({ nombre: event.target.value })}
            />
          </label>
          <label htmlFor="tarjeta-apellido">
            Apellido *
            <input
              id="tarjeta-apellido"
              type="text"
              value={datos.apellido}
              aria-invalid={Boolean(error && !datos.apellido.trim())}
              onChange={(event) => actualizarDatos({ apellido: event.target.value })}
            />
          </label>
          <label htmlFor="tarjeta-profesion">
            Profesión *
            <input
              id="tarjeta-profesion"
              type="text"
              value={datos.profesion}
              aria-invalid={Boolean(error && !datos.profesion.trim())}
              onChange={(event) => actualizarDatos({ profesion: event.target.value })}
            />
          </label>
          <label className="tarjeta-presentacion__campo-ancho" htmlFor="tarjeta-descripcion">
            Descripción personal
            <textarea
              id="tarjeta-descripcion"
              aria-label="Descripción personal"
              value={datos.descripcion}
              maxLength={280}
              rows={3}
              onChange={(event) => actualizarDatos({ descripcion: event.target.value })}
            />
            <small>{datos.descripcion.length}/280</small>
          </label>
          <label className="tarjeta-presentacion__campo-ancho" htmlFor="tarjeta-imagen">
            Imagen de perfil (máximo 2 MB)
            <input
              ref={inputImagenRef}
              id="tarjeta-imagen"
              type="file"
              accept="image/*"
              onChange={manejarImagen}
            />
          </label>
        </div>

        <div className="tarjeta-presentacion__acciones">
          <button className="tarjeta-presentacion__boton" type="submit">Guardar datos</button>
          <button className="tarjeta-presentacion__boton tarjeta-presentacion__boton--secundario" type="button" onClick={restablecer}>
            Restablecer
          </button>
        </div>

        {error && <p className="tarjeta-presentacion__error" role="alert">{error}</p>}
        {exito && <p className="tarjeta-presentacion__exito" role="status">{exito}</p>}
      </form>
    </article>
  );
}

export default TarjetaPresentacion;
