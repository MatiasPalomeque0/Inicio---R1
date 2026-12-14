/**
 * Archivo: FormularioNombre.tsx
 * Proyecto: R1 Punto 5.
 * Propósito: formulario controlado, validación y saludo según hora local.
 */
import { useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import { contieneCaracteresInvisibles, ERROR_CARACTERES, momentoDelDia, saludos, validarNombre, type Momento } from "./reglasSaludo";
import "./FormularioNombre.css";

const iconos: Record<Momento, string> = {
  manana: "M3 19h18M7 16a5 5 0 0 1 10 0M12 3v3M4 8l2 2m14-2-2 2",
  tarde: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  noche: "M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z",
};

function FormularioNombre() {
  const [nombre, setNombre] = useState("");
  const [saludo, setSaludo] = useState<{ nombre: string; momento: Momento } | null>(null);
  const [error, setError] = useState("");
  const [pegadoRechazado, setPegadoRechazado] = useState(false);
  const campoNombre = useRef<HTMLInputElement>(null);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (pegadoRechazado) {
      campoNombre.current?.focus();
      return;
    }
    const resultado = validarNombre(nombre);
    setError(resultado.error);
    if (resultado.error) {
      campoNombre.current?.focus();
      return;
    }
    setSaludo({ nombre: resultado.nombre, momento: momentoDelDia(new Date().getHours()) });
  }

  function pegar(evento: ClipboardEvent<HTMLInputElement>) {
    // El campo de una línea puede quitar controles antes de que onChange vea el texto.
    const texto = evento.clipboardData.getData("text");
    if (!contieneCaracteresInvisibles(texto)) {
      if (pegadoRechazado) {
        const { selectionStart, selectionEnd } = evento.currentTarget;
        const nuevo = nombre.slice(0, selectionStart ?? nombre.length) + texto + nombre.slice(selectionEnd ?? nombre.length);
        setPegadoRechazado(false);
        setError(validarNombre(nuevo).error);
      }
      return;
    }
    evento.preventDefault();
    setPegadoRechazado(true);
    setError(ERROR_CARACTERES);
  }

  function reiniciar() {
    setNombre("");
    setPegadoRechazado(false);
    setError("");
    setSaludo(null);
    campoNombre.current?.focus();
  }

  return (
    <section className="formulario" aria-label="Formulario de saludo">
      <form onSubmit={enviar} noValidate>
        <div className="formulario__campo">
          <label htmlFor="nombre">Nombre</label>
          <input
            ref={campoNombre}
            id="nombre"
            name="nombre"
            autoComplete="given-name"
            placeholder="Ingresá tu nombre"
            required
            value={nombre}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "nombre-error" : undefined}
            onChange={(evento) => {
              const nuevoNombre = evento.currentTarget.value;
              setNombre(nuevoNombre);
              setPegadoRechazado(false);
              if (error) setError(validarNombre(nuevoNombre).error);
            }}
            onPaste={pegar}
          />
          {error && <p id="nombre-error" className="formulario__error" role="alert">{error}</p>}
        </div>
        <div className="formulario__acciones">
          <button type="submit" className="formulario__saludar">Saludar</button>
          <button type="button" onClick={reiniciar}>Reiniciar</button>
        </div>
      </form>

      <div className="formulario__respuesta" role="status" aria-live="polite" aria-atomic="true">
        {saludo && (
          <p className="formulario__mensaje">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={iconos[saludo.momento]} />
            </svg>
            <span>¡{saludos[saludo.momento]}, {saludo.nombre}!</span>
          </p>
        )}
      </div>
    </section>
  );
}

export default FormularioNombre;
