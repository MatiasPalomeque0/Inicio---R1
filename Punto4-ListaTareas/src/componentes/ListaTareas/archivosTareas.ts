/**
 * Archivo: archivosTareas.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { esInstante } from "./fechas";
import type { Tarea } from "./tipos";
import { claveTarea, esObjeto, leerTarea, mismaTarea } from "./validacion";

export const VERSION_TAREAS = 1;
export const MAX_ARCHIVO = 5_000_000;
const MAX_RESPALDO = 20_000_000;

export interface RespaldoTareas {
  tareas: Tarea[];
  duplicadosHistoricos: boolean;
}

export function generarId(): string {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
}

export function leerLista(valor: unknown): Tarea[] {
  if (!Array.isArray(valor)) throw new Error("El archivo debe contener una lista de tareas.");
  const ids = new Set<string>();
  return valor.map((item, index) => {
    const tarea = leerTarea(item);
    if (!tarea) throw new Error("La tarea " + (index + 1) + " contiene datos inválidos.");
    if (ids.has(tarea.id)) throw new Error("El archivo contiene identificadores repetidos.");
    ids.add(tarea.id);
    return tarea;
  });
}

export function prepararExportacion(tareas: Tarea[], respaldoDelTablero = false): string {
  return JSON.stringify({
    version: VERSION_TAREAS,
    exportadoEn: new Date().toISOString(),
    tareas,
    ...(respaldoDelTablero && contarDuplicadosActivos(tareas) ? { duplicadosHistoricos: true } : {}),
  });
}

export function descargarTareas(tareas: Tarea[]): void {
  leerLista(tareas);
  const archivo = new Blob([prepararExportacion(tareas, true)], { type: "application/json" });
  if (archivo.size > MAX_RESPALDO) throw new Error("El respaldo supera el límite de 20 MB.");
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "tareas.json";
  try {
    document.body.append(enlace);
    enlace.click();
  } finally {
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function leerRespaldo(archivo: File): Promise<RespaldoTareas> {
  if (!/\.json$/i.test(archivo.name)) throw new Error("Elegí un archivo JSON.");
  if (!archivo.size) throw new Error("El archivo está vacío.");
  if (archivo.size > MAX_RESPALDO) throw new Error("El respaldo supera el límite de 20 MB.");
  try {
    return parsearRespaldo(await leerTexto(archivo));
  } catch (error) {
    if (archivo.size > MAX_ARCHIVO) {
      throw new Error("Los archivos de más de 5 MB deben tener un formato de respaldo válido. " + (error instanceof Error ? error.message : ""));
    }
    throw error;
  }
}

export async function leerArchivo(archivo: File): Promise<Tarea[]> {
  return (await leerRespaldo(archivo)).tareas;
}

async function leerTexto(archivo: File) {
  try {
    return await archivo.text();
  } catch {
    throw new Error("No se pudo leer el archivo.");
  }
}

function parsearRespaldo(texto: string): RespaldoTareas {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error("El archivo no contiene JSON válido.");
  }
  if (!esObjeto(datos) || datos.version !== VERSION_TAREAS || !Object.hasOwn(datos, "tareas") || !esInstante(datos.exportadoEn)
    || Object.keys(datos).some((clave) => !["version", "exportadoEn", "tareas", "duplicadosHistoricos"].includes(clave))
    || (Object.hasOwn(datos, "duplicadosHistoricos") && datos.duplicadosHistoricos !== true)) {
    throw new Error("El formato o la versión del archivo es incompatible.");
  }
  const tareas = leerLista(datos.tareas);
  const duplicadosHistoricos = datos.duplicadosHistoricos === true;
  if (duplicadosHistoricos && !contarDuplicadosActivos(tareas)) throw new Error("El respaldo declara duplicados históricos que no contiene.");
  return { tareas, duplicadosHistoricos };
}

export function contarDuplicadosActivos(tareas: Tarea[]): number {
  const claves = new Set<string>();
  let repetidas = 0;
  for (const tarea of tareas) {
    if (tarea.estado === "completada") continue;
    const clave = claveTarea(tarea);
    if (claves.has(clave)) repetidas++;
    claves.add(clave);
  }
  return repetidas;
}

export function combinarTareas(actuales: Tarea[], nuevas: Tarea[]) {
  const existentes = new Map(actuales.map((tarea) => [tarea.id, tarea]));
  const reservados = new Set(nuevas.map((tarea) => tarea.id));
  const copias = new Map<string, Tarea[]>();
  for (const tarea of actuales) {
    const base = /^(.*):importada:[1-9]\d*$/.exec(tarea.id)?.[1];
    if (base === undefined) continue;
    const grupo = copias.get(base) ?? [];
    grupo.push(tarea);
    copias.set(base, grupo);
  }
  const claves = new Set(actuales.filter((tarea) => tarea.estado !== "completada").map(claveTarea));
  const agregadas: Tarea[] = [];
  for (const tarea of nuevas) {
    const activa = tarea.estado !== "completada";
    const clave = claveTarea(tarea);
    if (activa && claves.has(clave)) continue;

    // El ID de una colisión se deriva del original para detectar reimportaciones.
    const originales = copias.get(tarea.id) ?? [];
    if (originales.some((copia) => mismaTarea(copia, { ...tarea, id: copia.id }))) continue;
    const original = existentes.get(tarea.id);
    if (original && mismaTarea(original, tarea)) continue;
    let id = tarea.id;
    if (original) {
      let sufijo = 1;
      id = tarea.id + ":importada:" + sufijo;
      while (existentes.has(id) || reservados.has(id)) {
        const anterior = existentes.get(id);
        if (anterior && mismaTarea(anterior, { ...tarea, id })) break;
        id = tarea.id + ":importada:" + ++sufijo;
      }
      if (existentes.has(id)) continue;
    }
    const nueva = id === tarea.id ? tarea : { ...tarea, id };
    agregadas.push(nueva);
    existentes.set(id, nueva);
    if (activa) claves.add(clave);
  }
  return { tareas: [...actuales, ...agregadas], importadas: agregadas.length, omitidas: nuevas.length - agregadas.length };
}

