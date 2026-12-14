import { FormEvent, useEffect, useRef, useState } from "react";
import { DEFAULT_NAME_MAX_LENGTH, nameErrorMessage, normalizeName, validateName } from "./formularioRules";
import "./FormularioSimple.css";

/** Formulario controlado que valida, normaliza y anuncia la bienvenida sin recargar. */
interface FormularioSimpleProps {
  maxLength?: number;
}

function FormularioSimple({ maxLength = DEFAULT_NAME_MAX_LENGTH }: FormularioSimpleProps) {
  const limite = Number.isInteger(maxLength) && maxLength >= 2 ? maxLength : DEFAULT_NAME_MAX_LENGTH;
  const [nombre, setNombre] = useState("");
  const [nombreEnviado, setNombreEnviado] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!nombreEnviado) inputRef.current?.focus();
  }, [nombreEnviado]);

  function manejarCambio(value: string) {
    setNombre(value);
    if (error) setError("");
  }

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resultado = validateName(nombre, limite);

    if (!resultado.valid) {
      setNombreEnviado("");
      setError(nameErrorMessage(resultado.error, limite));
      return;
    }

    setNombreEnviado(resultado.normalized);
    setError("");
  }

  function ingresarOtroNombre() {
    setNombre("");
    setNombreEnviado("");
    setError("");
  }

  const descripcionInput = error ? "nombre-error nombre-ayuda" : "nombre-ayuda";
  const cantidadCaracteres = Array.from(normalizeName(nombre)).length;

  return (
    <article className="formulario-simple">
      <div className="formulario-simple__encabezado">
        <p className="formulario-simple__etiqueta">Ejercicio 5 · formularios</p>
        <h2 id="titulo-formulario">Formulario simple</h2>
        <p className="formulario-simple__introduccion">
          Escribí tu nombre para probar un formulario controlado, accesible y sin recargar la página.
        </p>
      </div>

      {!nombreEnviado ? (
        <form className="formulario-simple__formulario" onSubmit={manejarEnvio} noValidate>
          <div className="formulario-simple__formulario-encabezado">
            <p className="formulario-simple__vista-etiqueta">Comencemos</p>
            <h3>¡Bienvenido!</h3>
            <p>Ingresá tu nombre para continuar.</p>
          </div>
          <label htmlFor="nombre-usuario">Nombre</label>
          <input
            ref={inputRef}
            id="nombre-usuario"
            name="nombre"
            type="text"
            value={nombre}
            required
            autoComplete="name"
            aria-invalid={Boolean(error)}
            aria-describedby={descripcionInput}
            onChange={(event) => manejarCambio(event.target.value)}
          />
          <small id="nombre-ayuda">{cantidadCaracteres}/{limite} caracteres · Se aceptan tildes, guiones y apóstrofes.</small>
          {error && <p className="formulario-simple__error" id="nombre-error" role="alert">{error}</p>}
          <div className="formulario-simple__acciones">
            <button className="formulario-simple__boton" type="submit">Continuar</button>
            <button className="formulario-simple__boton formulario-simple__boton--secundario" type="button" onClick={ingresarOtroNombre}>Limpiar</button>
          </div>
        </form>
      ) : (
        <section className="formulario-simple__bienvenida" role="status" aria-live="polite" aria-labelledby="titulo-bienvenida">
          <span className="formulario-simple__confirmacion-icono" aria-hidden="true">✓</span>
          <p className="formulario-simple__vista-etiqueta">Envío confirmado</p>
          <h2 id="titulo-bienvenida">¡Bienvenido!</h2>
          <p className="formulario-simple__saludo">¡Hola, <strong>{nombreEnviado}</strong>!</p>
          <p className="formulario-simple__bienvenida-texto">El formulario se envió correctamente.</p>
          <button className="formulario-simple__boton" type="button" onClick={ingresarOtroNombre}>Ingresar otro nombre</button>
        </section>
      )}
    </article>
  );
}

export default FormularioSimple;
