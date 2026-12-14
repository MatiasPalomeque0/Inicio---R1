import { useEffect, useState } from "react";
import { Task } from "../../../types";

export const TASK_STORAGE_KEY = "tp-react-tareas";

function esTarea(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const tarea = value as Partial<Task>;
  return (
    typeof tarea.id === "string" &&
    typeof tarea.texto === "string" &&
    typeof tarea.completada === "boolean" &&
    typeof tarea.createdAt === "string" &&
    tarea.texto.trim().length > 0
  );
}

export function leerTareas(): Task[] {
  try {
    const guardado = window.localStorage.getItem(TASK_STORAGE_KEY);
    if (!guardado) return [];
    const datos: unknown = JSON.parse(guardado);
    return Array.isArray(datos) ? datos.filter(esTarea) : [];
  } catch {
    return [];
  }
}

function crearId(tareas: Task[]): string {
  let id = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  while (tareas.some((tarea) => tarea.id === id)) {
    id = `${id}-${Math.random().toString(16).slice(2)}`;
  }
  return id;
}

function useTareas() {
  const [tareas, setTareas] = useState<Task[]>(leerTareas);
  const [tareaEditandoId, setTareaEditandoId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tareas));
    } catch {
      setError("No se pudieron guardar las tareas en este navegador.");
    }
  }, [tareas]);

  function agregarTarea(texto: string): boolean {
    const textoLimpio = texto.trim();
    if (!textoLimpio) {
      setError("La tarea no puede estar vacía.");
      return false;
    }

    setTareas((actuales) => [
      ...actuales,
      { id: crearId(actuales), texto: textoLimpio, completada: false, createdAt: new Date().toISOString() },
    ]);
    setError("");
    return true;
  }

  function alternarCompletada(id: string) {
    setTareas((actuales) =>
      actuales.map((tarea) => tarea.id === id ? { ...tarea, completada: !tarea.completada } : tarea),
    );
    setError("");
  }

  function eliminarTarea(id: string) {
    setTareas((actuales) => actuales.filter((tarea) => tarea.id !== id));
    setTareaEditandoId((actual) => actual === id ? null : actual);
    setError("");
  }

  function eliminarCompletadas() {
    setTareas((actuales) => actuales.filter((tarea) => !tarea.completada));
    setTareaEditandoId(null);
    setError("");
  }

  function comenzarEdicion(id: string) {
    setTareaEditandoId(id);
    setError("");
  }

  function cancelarEdicion() {
    setTareaEditandoId(null);
    setError("");
  }

  function guardarEdicion(id: string, texto: string): boolean {
    const textoLimpio = texto.trim();
    if (!textoLimpio) {
      setError("La edición no puede quedar vacía.");
      return false;
    }

    setTareas((actuales) =>
      actuales.map((tarea) => tarea.id === id ? { ...tarea, texto: textoLimpio } : tarea),
    );
    setTareaEditandoId(null);
    setError("");
    return true;
  }

  const tareasCompletadas = tareas.filter((tarea) => tarea.completada).length;

  return {
    tareas,
    tareasCompletadas,
    tareaEditandoId,
    error,
    agregarTarea,
    alternarCompletada,
    eliminarTarea,
    eliminarCompletadas,
    comenzarEdicion,
    cancelarEdicion,
    guardarEdicion,
  };
}

export default useTareas;
