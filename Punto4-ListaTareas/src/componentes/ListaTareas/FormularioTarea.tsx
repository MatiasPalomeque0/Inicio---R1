/**
 * Archivo: FormularioTarea.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { esFechaValida } from "./fechas";
import Dialogo from "./Dialogo";
import { ESTADOS, OPCIONES_ESTADO, PRIORIDADES, NOMBRES_PRIORIDAD, TAREA_NUEVA, type DatosTarea, type ErroresTarea } from "./tipos";
import { mismosDatos, normalizarTarea, validarTarea } from "./validacion";

interface Props {
  inicial?: DatosTarea;
  hoy: string;
  guardar: (datos: DatosTarea) => Promise<string>;
  cerrar: () => void;
}

export default function FormularioTarea({ inicial, hoy, guardar, cerrar }: Props) {
  const [datos, setDatos] = useState(inicial ?? TAREA_NUEVA);
  const [errores, setErrores] = useState<ErroresTarea>({});
  const [errorGuardado, setErrorGuardado] = useState("");
  const enviando = useRef(false);
  const [guardando, setGuardando] = useState(false);
  const [confirmarDescarte, setConfirmarDescarte] = useState(false);
  const seguir = useRef<HTMLButtonElement>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (confirmarDescarte) seguir.current?.focus();
    else if (focoAnterior.current) {
      focoAnterior.current.focus();
      focoAnterior.current = null;
    }
  }, [confirmarDescarte]);
  const fecha = useRef<HTMLInputElement>(null);

  function actualizar<K extends keyof DatosTarea>(campo: K, valor: DatosTarea[K]) {
    const nuevos = { ...datos, [campo]: valor };
    setDatos(nuevos);
    if (errores[campo]) setErrores((actuales) => ({ ...actuales, [campo]: validarTarea(nuevos)[campo] }));
    setErrorGuardado("");
  }

  function solicitarCierre() {
    if (enviando.current) return;
    if (confirmarDescarte) {
      setConfirmarDescarte(false);
      return;
    }
    if (!mismosDatos(normalizarTarea(datos), normalizarTarea(inicial ?? TAREA_NUEVA)) || fecha.current?.validity.badInput) {
      focoAnterior.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmarDescarte(true);
    } else cerrar();
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current || confirmarDescarte) return;
    const erroresNuevos = validarTarea(datos);
    if (fecha.current?.validity.badInput) erroresNuevos.entrega = "Ingresá una fecha de entrega válida.";
    setErrores(erroresNuevos);
    const primerError = Object.keys(erroresNuevos)[0];
    if (primerError) {
      (evento.currentTarget.elements.namedItem(primerError) as HTMLElement | null)?.focus();
      return;
    }
    enviando.current = true;
    setGuardando(true);
    const error = await guardar(datos);
    if (error) {
      setErrorGuardado(error);
      enviando.current = false;
      setGuardando(false);
    }
  }

  const vencida = datos.estado !== "completada" && esFechaValida(datos.entrega) && datos.entrega < hoy;
  function atributos(campo: keyof DatosTarea, nota?: string) {
    return { name: campo, id: "tarea-form-" + campo, "aria-invalid": Boolean(errores[campo]),
      "aria-describedby": errores[campo] ? "tarea-error-" + campo : nota };
  }
  const errorDe = (campo: keyof DatosTarea) => errores[campo] && (
    <small className="error-campo" role="alert" id={"tarea-error-" + campo}>{errores[campo]}</small>
  );

  return (
    <Dialogo titulo={inicial ? "Editar tarea" : "Nueva tarea"} cerrar={solicitarCierre}>
      <form className="formulario-tarea" hidden={confirmarDescarte} aria-busy={guardando} noValidate onSubmit={enviar} aria-label="Formulario de tarea">
        <div className="campo-tarea">
          <label htmlFor="tarea-form-titulo">Título</label>
          <input {...atributos("titulo")} data-foco required value={datos.titulo} onChange={(evento) => actualizar("titulo", evento.target.value)} />
          {errorDe("titulo")}
        </div>
        <div className="campo-tarea">
          <label htmlFor="tarea-form-descripcion">Descripción <span className="texto-secundario">(opcional)</span></label>
          <textarea {...atributos("descripcion")} rows={4} value={datos.descripcion} onChange={(evento) => actualizar("descripcion", evento.target.value)} />
          {errorDe("descripcion")}
        </div>
        <div className="campos-tarea-par">
          <div className="campo-tarea">
            <label htmlFor="tarea-form-prioridad">Prioridad</label>
            <select {...atributos("prioridad")} value={datos.prioridad} onChange={(evento) => actualizar("prioridad", evento.target.value as DatosTarea["prioridad"])}>
              {PRIORIDADES.map((prioridad) => <option key={prioridad} value={prioridad}>{NOMBRES_PRIORIDAD[prioridad]}</option>)}
            </select>
            {errorDe("prioridad")}
          </div>
          <div className="campo-tarea">
            <label htmlFor="tarea-form-estado">Estado</label>
            <select {...atributos("estado")} value={datos.estado} onChange={(evento) => actualizar("estado", evento.target.value as DatosTarea["estado"])}>
              {ESTADOS.map((estado) => <option key={estado} value={estado}>{OPCIONES_ESTADO[estado]}</option>)}
            </select>
            {errorDe("estado")}
          </div>
        </div>
        <div className="campo-tarea">
          <label htmlFor="tarea-form-entrega">Fecha de entrega <span className="texto-secundario">(opcional)</span></label>
          <input {...atributos("entrega", vencida ? "aviso-entrega" : undefined)} ref={fecha} type="date" value={datos.entrega} onChange={(evento) => actualizar("entrega", evento.target.value)} />
          {errorDe("entrega")}
          {vencida && <small id="aviso-entrega" className="entrega-vencida" role="status">La tarea quedará vencida.</small>}
        </div>
        {errorGuardado && <p className="aviso-error" role="alert">{errorGuardado}</p>}
        <div className="acciones-dialogo">
          <button type="submit" className="boton-primario" disabled={guardando}>{inicial ? "Guardar cambios" : "Crear tarea"}</button>
          <button type="button" onClick={solicitarCierre} disabled={guardando}>Cancelar</button>
        </div>
      </form>
      {confirmarDescarte && (
        <div className="descartar-tarea">
          <p role="alert">Hay cambios sin guardar. ¿Querés descartarlos?</p>
          <div className="acciones-dialogo">
            <button type="button" ref={seguir} onClick={() => setConfirmarDescarte(false)}>Seguir editando</button>
            <button type="button" className="boton-peligro" onClick={cerrar}>Descartar cambios</button>
          </div>
        </div>
      )}
    </Dialogo>
  );
}

