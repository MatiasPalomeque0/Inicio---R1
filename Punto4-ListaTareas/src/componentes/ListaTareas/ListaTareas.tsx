/**
 * Archivo: ListaTareas.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from "react";
import { combinarTareas, contarDuplicadosActivos, descargarTareas, leerRespaldo, type RespaldoTareas } from "./archivosTareas";
import DialogoEliminacion from "./DialogoEliminacion";
import DialogoImportacion from "./DialogoImportacion";
import EstadisticasTareas from "./EstadisticasTareas";
import FiltrosTareas, { type Filtros } from "./FiltrosTareas";
import FormularioTarea from "./FormularioTarea";
import ProximasEntregas from "./ProximasEntregas";
import TableroTareas from "./TableroTareas";
import { fechaLocal } from "./fechas";
import { esRespaldoLocal } from "./almacenamiento";
import type { AccionesTarea } from "./TarjetaTarea";
import type { DatosTarea, Tarea } from "./tipos";
import { SIN_FILTROS } from "./tipos";
import { useTareas } from "./useTareas";
import { mismoTablero, normalizarBusqueda } from "./validacion";
import "./ListaTareas.css";

type Modal = { tipo: "crear" } | { tipo: "editar" | "eliminar"; tarea: Tarea } | ({ tipo: "importar" } & RespaldoTareas);

export default function ListaTareas() {
  const gestion = useTareas();
  const { tareas } = gestion;
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [contraida, setContraida] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [leyendo, setLeyendo] = useState(false);
  const [hoy, setHoy] = useState(fechaLocal);
  const archivo = useRef<HTMLInputElement>(null);
  const botonCargar = useRef<HTMLButtonElement>(null);
  const cargando = useRef(false);
  const origenModal = useRef<HTMLElement | null>(null);
  const focoTarea = useRef<string | null>(null);

  useEffect(() => {
    let alarma: number;
    function actualizar() {
      setHoy(fechaLocal());
      programar();
    }
    function programar() {
      window.clearTimeout(alarma);
      const medianoche = new Date();
      medianoche.setHours(24, 0, 0, 0);
      alarma = window.setTimeout(actualizar, Math.max(1, medianoche.getTime() - Date.now()));
    }
    programar();
    window.addEventListener("focus", actualizar);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.removeEventListener("focus", actualizar);
      document.removeEventListener("visibilitychange", actualizar);
      window.clearTimeout(alarma);
    };
  }, []);

  useEffect(() => {
    if (modal) return;
    const origen = origenModal.current;
    const id = focoTarea.current;
    if (!origen && !id) return;
    const destino = id ? document.getElementById("tarea-" + id) : origen?.isConnected ? origen : null;
    const elemento = destino ?? document.getElementById("tablero-titulo");
    elemento?.focus({ preventScroll: true });
    if (id) elemento?.scrollIntoView?.({ block: "nearest" });
    focoTarea.current = null;
    origenModal.current = null;
  }, [modal, tareas, filtros, mensaje]);

  function abrir(siguiente: Modal, origen: HTMLElement) {
    if (cargando.current) return;
    origenModal.current = origen;
    setMensaje("");
    setError("");
    setModal(siguiente);
  }

  async function cargar(seleccion: File | undefined) {
    if (!seleccion || cargando.current) return;
    cargando.current = true;
    setLeyendo(true);
    setMensaje("");
    setError("");
    try {
      const respaldo = await leerRespaldo(seleccion);
      origenModal.current = botonCargar.current;
      setModal({ tipo: "importar", ...respaldo });
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : "No se pudo cargar el archivo.");
      botonCargar.current?.focus();
    } finally {
      cargando.current = false;
      setLeyendo(false);
    }
  }

  function descargar() {
    setError("");
    setMensaje("");
    try {
      descargarTareas(tareas);
      setMensaje("Se generó tareas.json.");
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : "No se pudo generar el archivo.");
    }
  }

  async function guardar(datos: DatosTarea) {
    const edicion = modal?.tipo === "editar" ? modal.tarea : undefined;
    const resultado = await gestion.guardarTarea(datos, edicion);
    if (resultado.error) return resultado.error;
    if (edicion) focoTarea.current = edicion.id;
    const texto = edicion ? resultado.sinCambios ? "No hubo cambios." : "Cambios guardados." : "Tarea creada.";
    setMensaje(texto + (resultado.tarea ? explicarVisibilidad(resultado.tarea) : ""));
    setModal(null);
    return "";
  }

  async function confirmarEliminacion() {
    if (modal?.tipo !== "eliminar") return "La tarea ya no está disponible.";
    const { error } = await gestion.eliminarTarea(modal.tarea);
    if (error) return error;
    setMensaje("Tarea eliminada.");
    setModal(null);
    return "";
  }

  async function importar(reemplazar: boolean) {
    if (modal?.tipo !== "importar") return "No se seleccionó ningún archivo.";
    const resultado = await gestion.importarTareas(modal, reemplazar, gestion.revision);
    if (resultado.error) return resultado.error;
    setMensaje(resultado.sinCambios ? "Los datos ya coinciden." : "Importadas: " + resultado.importadas + ". Omitidas: " + resultado.omitidas + ".");
    setModal(null);
    return "";
  }

  const acciones: AccionesTarea = {
    editar: (tarea, origen) => abrir({ tipo: "editar", tarea }, origen),
    eliminar: (tarea, origen) => abrir({ tipo: "eliminar", tarea }, origen),
    cambiarEstado: async (tarea, estado) => {
      setMensaje("");
      const resultado = await gestion.cambiarEstado(tarea, estado);
      setError(resultado.error);
      if (!resultado.error && !resultado.sinCambios && resultado.tarea) {
        focoTarea.current = tarea.id;
        setMensaje("Estado actualizado." + explicarVisibilidad(resultado.tarea));
      }
    },
  };
  const termino = normalizarBusqueda(filtros.texto);
  function coincide(tarea: Tarea) {
    return (!filtros.estado || tarea.estado === filtros.estado)
      && (!filtros.prioridad || tarea.prioridad === filtros.prioridad)
      && (!termino || normalizarBusqueda(tarea.titulo).includes(termino) || normalizarBusqueda(tarea.descripcion).includes(termino));
  }

  function explicarVisibilidad(tarea: Tarea) {
    if (!coincide(tarea)) return " Los filtros activos ocultan esta tarea.";
    if (tarea.estado === "completada" && contraida) return " La columna Completadas está contraída.";
    return "";
  }

  const visibles = tareas.filter(coincide);
  const duplicadas = modal?.tipo === "importar" ? contarDuplicadosActivos(modal.tareas) : 0;

  function localizar(id: string) {
    focoTarea.current = id;
    setFiltros({ ...SIN_FILTROS });
  }

  return (
    <div className="lista-tareas">
      <header className="lista-encabezado">
        <div>
          <h1>R1 - Lista de tareas</h1>
          <p className="texto-secundario">{tareas.length} {tareas.length === 1 ? "tarea" : "tareas"} en total</p>
        </div>
        <div className="lista-acciones">
          <button type="button" onClick={descargar} disabled={Boolean(gestion.bloqueo)}>Descargar</button>
          <button type="button" ref={botonCargar} onClick={() => { if (!cargando.current) archivo.current?.click(); }} aria-disabled={leyendo}>Cargar</button>
          <button type="button" className="boton-primario" disabled={leyendo} onClick={(evento) => abrir({ tipo: "crear" }, evento.currentTarget)}>Nueva tarea</button>
          <input
            ref={archivo}
            type="file"
            accept=".json,application/json"
            aria-label="Archivo de tareas"
            hidden
            onChange={(evento) => {
              void cargar(evento.currentTarget.files?.[0]);
              evento.currentTarget.value = "";
            }}
          />
        </div>
      </header>
      {gestion.bloqueo && <p className="aviso-error" role="alert">{gestion.bloqueo}</p>}
      {gestion.aviso && <p className="aviso">{gestion.aviso}</p>}
      {error && <p className="aviso-error" role="alert">{error}</p>}
      {mensaje && <p className="aviso" role="status">{mensaje}</p>}
      {leyendo && <p className="aviso" role="status">Leyendo el archivo…</p>}
      <EstadisticasTareas tareas={tareas} />
      <ProximasEntregas tareas={tareas} hoy={hoy} localizar={localizar} />
      <FiltrosTareas filtros={filtros} cambiar={setFiltros} />
      <TableroTareas
        tareas={visibles} hoy={hoy} acciones={acciones} contraida={contraida} alternar={() => setContraida((actual) => !actual)}
        sinCoincidencias={visibles.length === 0 && Boolean(termino || filtros.estado || filtros.prioridad)}
      />

      {(modal?.tipo === "crear" || modal?.tipo === "editar") && (
        <FormularioTarea inicial={modal.tipo === "editar" ? modal.tarea : undefined} hoy={hoy} guardar={guardar} cerrar={() => setModal(null)} />
      )}
      {modal?.tipo === "eliminar" && <DialogoEliminacion titulo={modal.tarea.titulo} confirmar={confirmarEliminacion} cerrar={() => setModal(null)} />}
      {modal?.tipo === "importar" && (
        <DialogoImportacion
          total={modal.tareas.length} omitidas={combinarTareas(tareas, modal.tareas).omitidas}
          duplicadas={duplicadas} permiteRestaurar={modal.duplicadosHistoricos || (duplicadas > 0 && esRespaldoLocal(modal.tareas))}
          equivalente={mismoTablero(tareas, modal.tareas)}
          actuales={tareas.length} importar={importar} cerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}

