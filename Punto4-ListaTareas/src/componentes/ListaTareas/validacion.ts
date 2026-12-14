/**
 * Archivo: validation.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { esFechaValida, esInstante } from "./fechas";
import { ESTADOS, PRIORIDADES, type DatosTarea, type ErroresTarea, type Estado, type Prioridad, type Tarea } from "./tipos";

export const MAX_TITULO = 100;
export const MAX_DESCRIPCION = 500;
const CONTROL = /\p{Cc}/u;
const INVISIBLE = /[\u00ad\u061c\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u;

export function esEstado(valor: unknown): valor is Estado {
  return ESTADOS.some((estado) => estado === valor);
}

export function esPrioridad(valor: unknown): valor is Prioridad {
  return PRIORIDADES.some((prioridad) => prioridad === valor);
}

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function normalizarTitulo(texto: string): string {
  return texto.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function normalizarTarea(datos: DatosTarea): DatosTarea {
  return {
    titulo: normalizarTitulo(datos.titulo),
    descripcion: datos.descripcion.normalize("NFC").replace(/\r\n?/g, "\n").trim(),
    prioridad: datos.prioridad,
    estado: datos.estado,
    entrega: datos.entrega,
  };
}

export function validarTarea(datos: DatosTarea): ErroresTarea {
  const errores: ErroresTarea = {};
  const { titulo, descripcion } = normalizarTarea(datos);
  if (CONTROL.test(datos.titulo) || INVISIBLE.test(datos.titulo)) errores.titulo = "Quitá los caracteres invisibles o de control del título.";
  else if (!titulo) errores.titulo = "Escribí un título.";
  else if ([...titulo].length > MAX_TITULO) errores.titulo = "El título admite hasta 100 caracteres.";
  else if (!/[\p{L}\p{N}]/u.test(titulo)) errores.titulo = "Incluí al menos una letra o un número en el título.";

  if (CONTROL.test(datos.descripcion.replace(/[\r\n\t]/g, "")) || INVISIBLE.test(datos.descripcion)) errores.descripcion = "Quitá los caracteres de control de la descripción.";
  else if ([...descripcion].length > MAX_DESCRIPCION) errores.descripcion = "La descripción admite hasta 500 caracteres.";

  if (!esPrioridad(datos.prioridad)) errores.prioridad = "Seleccioná una prioridad válida.";
  if (!esEstado(datos.estado)) errores.estado = "Seleccioná un estado válido.";
  if (datos.entrega && !esFechaValida(datos.entrega)) errores.entrega = "Ingresá una fecha de entrega válida.";
  return errores;
}

export function normalizarBusqueda(texto: string): string {
  return texto.normalize("NFD").replace(/[\p{M}\u00ad\u200b\u2060\ufeff]/gu, "").toLowerCase().trim().replace(/\s+/gu, " ");
}

export function claveTarea(tarea: DatosTarea): string {
  return JSON.stringify([normalizarBusqueda(tarea.titulo), normalizarBusqueda(tarea.descripcion), tarea.entrega]);
}


export function mismosDatos(a: DatosTarea, b: DatosTarea): boolean {
  return a.titulo === b.titulo && a.descripcion === b.descripcion && a.prioridad === b.prioridad
    && a.estado === b.estado && a.entrega === b.entrega;
}

export function mismaTarea(a: Tarea, b: Tarea): boolean {
  return a.id === b.id && mismosDatos(a, b) && a.creadaEn === b.creadaEn && a.modificadaEn === b.modificadaEn;
}

export function mismoTablero(a: Tarea[], b: Tarea[]): boolean {
  if (a.length !== b.length) return false;
  const originales = new Map(a.map((tarea) => [tarea.id, tarea]));
  return b.every((tarea) => {
    const original = originales.get(tarea.id);
    return original !== undefined && mismaTarea(original, tarea);
  });
}

export function esDuplicada(datos: DatosTarea, tareas: Tarea[], actual?: Tarea): boolean {
  if (datos.estado === "completada") return false;
  const clave = claveTarea(datos);
  // Permite conservar una coincidencia histórica si la tarea ya estaba activa con esos datos.
  if (actual && actual.estado !== "completada" && claveTarea(actual) === clave) return false;
  return tareas.some((tarea) => tarea.id !== actual?.id && tarea.estado !== "completada" && claveTarea(tarea) === clave);
}

export function leerTarea(valor: unknown): Tarea | null {
  if (!esObjeto(valor)) return null;
  const { id, titulo, descripcion, prioridad, estado, entrega, creadaEn, modificadaEn } = valor;
  if (Object.keys(valor).length !== 8 || typeof id !== "string" || !id.trim() || CONTROL.test(id) || INVISIBLE.test(id)
    || typeof titulo !== "string" || typeof descripcion !== "string" || !esPrioridad(prioridad) || !esEstado(estado)
    || typeof entrega !== "string" || !(creadaEn === null || esInstante(creadaEn))
    || !(modificadaEn === null || esInstante(modificadaEn))) return null;
  const datos = { titulo, descripcion, prioridad, estado, entrega };
  if (Object.keys(validarTarea(datos)).length) return null;
  return { id, ...normalizarTarea(datos), creadaEn, modificadaEn };
}

