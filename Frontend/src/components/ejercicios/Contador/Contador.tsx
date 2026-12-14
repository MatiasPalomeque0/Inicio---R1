import { FormEvent, useState } from "react";
import {
  calcularSiguienteValor,
  crearBorrador,
  CounterConfig,
  CounterDraft,
  CounterField,
  normalizarConfig,
  validarBorrador,
} from "./contadorRules";
import "./Contador.css";

export type { CounterConfig } from "./contadorRules";

type ContadorProps = Partial<CounterConfig>;

/** Contador configurable; los cambios del formulario se aplican sólo al confirmar. */
function numeroValido(value: number): boolean {
  return Number.isFinite(value);
}

function Contador(props: ContadorProps) {
  const initialConfig = normalizarConfig(props);
  const [config, setConfig] = useState(initialConfig);
  const [contador, setContador] = useState(initialConfig.initialValue);
  const [borrador, setBorrador] = useState<CounterDraft>(() => crearBorrador(initialConfig));
  const [errores, setErrores] = useState<Partial<Record<CounterField, string>>>({});
  const [configAbierta, setConfigAbierta] = useState(false);
  const [confirmacion, setConfirmacion] = useState("");

  function actualizarCampo(campo: CounterField, value: string) {
    setBorrador((actual) => ({ ...actual, [campo]: value }));
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }));
    setConfirmacion("");
  }

  function alternarConfiguracion() {
    setBorrador(crearBorrador(config));
    setErrores({});
    setConfirmacion("");
    setConfigAbierta((abierta) => !abierta);
  }

  function aplicarConfiguracion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resultado = validarBorrador(borrador);
    setErrores(resultado.errors);

    if (!resultado.config) {
      setConfirmacion("");
      return;
    }

    setConfig(resultado.config);
    setContador(resultado.config.initialValue);
    setBorrador(crearBorrador(resultado.config));
    setErrores({});
    setConfigAbierta(false);
    setConfirmacion("Configuración aplicada.");
  }

  const siguienteIncremento = calcularSiguienteValor(contador, config.step, config);
  const siguienteDecremento = calcularSiguienteValor(contador, -config.step, config);
  const puedeIncrementar = numeroValido(contador) && siguienteIncremento !== contador &&
    (config.max === undefined || contador < config.max);
  const puedeDecrementar = numeroValido(contador) && siguienteDecremento !== contador &&
    (config.min === undefined || contador > config.min);

  function cambiarContador(delta: number) {
    setContador((valor) => calcularSiguienteValor(valor, delta, config));
  }

  function obtenerDescripciones(campo: CounterField) {
    return errores[campo] ? `contador-${campo}-error` : undefined;
  }

  return (
    <article className="contador">
      <div className="contador__encabezado">
        <p className="contador__etiqueta">Ejercicio 3 · useState</p>
        <h2 id="titulo-contador">Contador</h2>
        <p className="contador__introduccion">
          Configurá el paso y los límites; las operaciones usan actualizaciones funcionales.
        </p>
      </div>

      <p className="contador__valor" aria-live="polite" data-testid="contador-valor">
        {contador}
      </p>

      <div className="contador__acciones">
        <button
          className="contador__boton"
          type="button"
          aria-label="Decrementar contador"
          disabled={!puedeDecrementar}
          onClick={() => cambiarContador(-config.step)}
        >
          −
        </button>
        <button
          className="contador__boton contador__boton--principal"
          type="button"
          aria-label="Incrementar contador"
          disabled={!puedeIncrementar}
          onClick={() => cambiarContador(config.step)}
        >
          +
        </button>
      </div>

      <button className="contador__reiniciar" type="button" onClick={() => setContador(config.initialValue)}>
        Reiniciar contador
      </button>

      <button
        className="contador__configuracion-toggle"
        type="button"
        aria-expanded={configAbierta}
        aria-controls="panel-configuracion-contador"
        onClick={alternarConfiguracion}
      >
        <span aria-hidden="true">⚙</span>
        <span>Configuración</span>
        <span aria-hidden="true">{configAbierta ? "▴" : "▾"}</span>
      </button>

      <section
        id="panel-configuracion-contador"
        className={`contador__configuracion-panel${configAbierta ? " contador__configuracion-panel--abierto" : ""}`}
        aria-hidden={!configAbierta}
        aria-labelledby="titulo-configuracion-contador"
      >
        {configAbierta && (
          <form className="contador__configuracion" onSubmit={aplicarConfiguracion} noValidate>
            <h3 id="titulo-configuracion-contador">Configuración</h3>
            <div className="contador__campos">
              <label htmlFor="contador-inicial">
                Valor inicial
                <input
                  id="contador-inicial"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={borrador.initialValue}
                  aria-invalid={Boolean(errores.initialValue)}
                  aria-describedby={obtenerDescripciones("initialValue")}
                  onChange={(event) => actualizarCampo("initialValue", event.target.value)}
                />
                {errores.initialValue && <span className="contador__campo-error" id="contador-initialValue-error">{errores.initialValue}</span>}
              </label>
              <label htmlFor="contador-paso">
                Paso
                <input
                  id="contador-paso"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={borrador.step}
                  aria-invalid={Boolean(errores.step)}
                  aria-describedby={obtenerDescripciones("step")}
                  onChange={(event) => actualizarCampo("step", event.target.value)}
                />
                {errores.step && <span className="contador__campo-error" id="contador-step-error">{errores.step}</span>}
              </label>
              <label htmlFor="contador-minimo">
                Mínimo (opcional)
                <input
                  id="contador-minimo"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={borrador.min}
                  aria-invalid={Boolean(errores.min)}
                  aria-describedby={obtenerDescripciones("min")}
                  onChange={(event) => actualizarCampo("min", event.target.value)}
                />
                {errores.min && <span className="contador__campo-error" id="contador-min-error">{errores.min}</span>}
              </label>
              <label htmlFor="contador-maximo">
                Máximo (opcional)
                <input
                  id="contador-maximo"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={borrador.max}
                  aria-invalid={Boolean(errores.max)}
                  aria-describedby={obtenerDescripciones("max")}
                  onChange={(event) => actualizarCampo("max", event.target.value)}
                />
                {errores.max && <span className="contador__campo-error" id="contador-max-error">{errores.max}</span>}
              </label>
            </div>
            <button className="contador__aplicar" type="submit">Aplicar configuración</button>
            {Object.keys(errores).length > 0 && (
              <p className="contador__error" role="alert">
                Revisá los campos indicados antes de aplicar la configuración.
              </p>
            )}
          </form>
        )}
      </section>

      {confirmacion && <p className="contador__confirmacion" role="status">{confirmacion}</p>}
    </article>
  );
}

export default Contador;
