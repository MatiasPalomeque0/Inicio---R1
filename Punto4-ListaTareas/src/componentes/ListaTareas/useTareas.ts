/**
 * Archivo: useTareas.ts
 * Proyecto: R1 Punto 4.
 * Propósito: gestionar tareas, duplicados, importación y persistencia.
 */
import { useEffect, useRef, useState } from "react";
import { combinarTareas, contarDuplicadosActivos, generarId, type RespaldoTareas } from "./archivosTareas";
import { cargarTareas, CLAVE_ANTERIOR, esRespaldoLocal, mismaVersion, persistirTareas, TAREAS_STORAGE_KEY, type CargaTareas } from "./almacenamiento";
import type { DatosTarea, Estado, Tarea } from "./tipos";
import { esDuplicada, esEstado, mismoTablero, mismosDatos, mismaTarea, normalizarTarea, validarTarea } from "./validacion";

export const ERROR_DUPLICADA = "Ya existe una tarea activa con esos datos.";
const ERROR_CAMBIO = "La tarea cambió en otra pestaña. Cerrá el diálogo y abrila nuevamente para revisar los datos.";

interface Resultado {
  error: string;
  sinCambios?: boolean;
  tarea?: Tarea;
  importadas?: number;
  omitidas?: number;
}

export function useTareas() {
  const [carga, setCarga] = useState(cargarTareas);
  const actual = useRef(carga);

  function publicar(nueva: CargaTareas) {
    if (mismaVersion(nueva, actual.current)) return;
    actual.current = nueva;
    setCarga(nueva);
  }

  useEffect(() => {
    function sincronizar(evento: StorageEvent) {
      if (evento.key !== null && evento.key !== TAREAS_STORAGE_KEY && evento.key !== CLAVE_ANTERIOR) return;
      const nueva = cargarTareas();
      if (!mismaVersion(actual.current, nueva)) {
        actual.current = nueva;
        setCarga(nueva);
      }
    }
    window.addEventListener("storage", sincronizar);
    return () => window.removeEventListener("storage", sincronizar);
  }, []);

  async function operar(aplicar: (vigente: CargaTareas) => Resultado): Promise<Resultado> {
    const transaccion = () => {
      const vigente = cargarTareas();
      publicar(vigente);
      return vigente.bloqueo ? { error: vigente.bloqueo } : aplicar(vigente);
    };
    try {
      // Serializa la lectura y la escritura entre pestañas del mismo origen.
      if (!navigator.locks) return { error: "El navegador no permite coordinar el guardado entre pestañas. Los datos se conservaron." };
      return await navigator.locks.request(TAREAS_STORAGE_KEY, transaccion);
    } catch (error) {
      if (error instanceof DOMException) {
        return { error: error.name === "QuotaExceededError"
          ? "El almacenamiento está lleno. Las tareas anteriores se conservaron."
          : "No se pudo acceder al almacenamiento. Las tareas anteriores se conservaron." };
      }
      return { error: error instanceof Error ? error.message : "No se pudieron guardar los cambios." };
    }
  }

  function guardar(vigente: CargaTareas, siguientes: Tarea[], reemplazar = false) {
    const guardado = persistirTareas(vigente, siguientes, reemplazar);
    publicar({ tareas: siguientes, guardado, bloqueo: "", aviso: "" });
  }

  function guardarTarea(datos: DatosTarea, esperada?: Tarea): Promise<Resultado> {
    return operar((vigente) => {
      const error = Object.values(validarTarea(datos))[0];
      if (error) return { error };
      const lista = vigente.tareas;
      const anterior = esperada ? lista.find((item) => item.id === esperada.id) : undefined;
      if (esperada && !anterior) return { error: "La tarea ya no está disponible." };
      if (esperada && anterior && !mismaTarea(esperada, anterior)) return { error: ERROR_CAMBIO };
      const normalizada = normalizarTarea(datos);
      if (anterior && mismosDatos(anterior, normalizada)) return { error: "", sinCambios: true, tarea: anterior };
      if (esDuplicada(normalizada, lista, anterior)) return { error: ERROR_DUPLICADA };

      let id = anterior?.id ?? generarId();
      if (!anterior) {
        const ids = new Set(lista.map((item) => item.id));
        while (ids.has(id)) id = generarId();
      }
      const ahora = new Date().toISOString();
      const tarea: Tarea = { id, ...normalizada, creadaEn: anterior ? anterior.creadaEn : ahora, modificadaEn: ahora };
      guardar(vigente, anterior ? lista.map((item) => item.id === id ? tarea : item) : [...lista, tarea]);
      return { error: "", tarea };
    });
  }

  async function cambiarEstado(tarea: Tarea, estado: Estado): Promise<Resultado> {
    if (!esEstado(estado)) return { error: "El estado no es válido." };
    return guardarTarea({ ...tarea, estado }, tarea);
  }

  function eliminarTarea(esperada: Tarea): Promise<Resultado> {
    return operar((vigente) => {
      const tarea = vigente.tareas.find((item) => item.id === esperada.id);
      if (!tarea) return { error: "La tarea ya no está disponible." };
      if (!mismaTarea(esperada, tarea)) return { error: ERROR_CAMBIO };
      guardar(vigente, vigente.tareas.filter((item) => item.id !== tarea.id));
      return { error: "" };
    });
  }

  function importarTareas({ tareas: nuevas, duplicadosHistoricos }: RespaldoTareas, reemplazar: boolean, previa: CargaTareas): Promise<Resultado> {
    return operar((vigente) => {
      if (!mismaVersion(previa, vigente)) {
        return { error: "El tablero cambió mientras se revisaba el archivo. Revisá la vista previa y confirmá nuevamente." };
      }
      if (reemplazar && mismoTablero(vigente.tareas, nuevas)) return { error: "", sinCambios: true };
      if (reemplazar && contarDuplicadosActivos(nuevas) && !duplicadosHistoricos && !esRespaldoLocal(nuevas)) {
        return { error: "El archivo contiene tareas activas duplicadas." };
      }
      const resultado = reemplazar
        ? { tareas: nuevas, importadas: nuevas.length, omitidas: 0 }
        : combinarTareas(vigente.tareas, nuevas);
      if (reemplazar || resultado.importadas > 0) guardar(vigente, resultado.tareas, reemplazar);
      return { error: "", importadas: resultado.importadas, omitidas: resultado.omitidas };
    });
  }

  return { ...carga, revision: carga, guardarTarea, cambiarEstado, eliminarTarea, importarTareas };
}

