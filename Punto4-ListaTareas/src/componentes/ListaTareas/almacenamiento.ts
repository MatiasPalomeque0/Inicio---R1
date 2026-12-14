/**
 * Archivo: storage.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { prepararExportacion, VERSION_TAREAS, generarId, leerLista } from "./archivosTareas";
import { TAREA_NUEVA, type Tarea } from "./tipos";
import { esObjeto, leerTarea, MAX_DESCRIPCION, MAX_TITULO, normalizarTitulo } from "./validacion";

export const TAREAS_STORAGE_KEY = "r1-punto4-tablero-v1";
export const CLAVE_ANTERIOR = "r1-punto4-tareas";
export const PREFIJO_RESPALDO = "r1-punto4-respaldo-";

export interface CargaTareas {
  tareas: Tarea[];
  guardado: string | null;
  legado?: string;
  bloqueo: string;
  aviso: string;
}

export function mismaVersion(a: CargaTareas, b: CargaTareas): boolean {
  return a.guardado === b.guardado && a.legado === b.legado && a.bloqueo === b.bloqueo;
}

function migrarTarea(valor: unknown): Tarea | null {
  if (!esObjeto(valor) || typeof valor.id !== "string" || !valor.id.trim() || /\p{Cc}/u.test(valor.id)
    || typeof valor.texto !== "string" || !valor.texto.trim() || [...valor.texto].length > 120
    || typeof valor.completada !== "boolean") return null;

  const texto = valor.texto.replace(/[\p{Cc}\u00ad\u061c\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu, (caracter) => "\\u" + caracter.charCodeAt(0).toString(16).padStart(4, "0"));
  if ([...texto].length > MAX_DESCRIPCION) return null;
  const corto = [...normalizarTitulo(texto)].slice(0, MAX_TITULO).join("").trimEnd();
  const titulo = /[\p{L}\p{N}]/u.test(corto) ? corto : "Tarea recuperada";
  return leerTarea({
    id: valor.id, ...TAREA_NUEVA, titulo,
    descripcion: titulo === valor.texto ? "" : texto,
    estado: valor.completada ? "completada" : "pendiente", creadaEn: null, modificadaEn: null,
  });
}

export function cargarTareas(almacen?: Storage): CargaTareas {
  const base: CargaTareas = { tareas: [], guardado: null, bloqueo: "", aviso: "" };
  try {
    const origen = almacen ?? window.localStorage;
    const guardado = origen.getItem(TAREAS_STORAGE_KEY);
    if (guardado !== null) {
      const datos: unknown = JSON.parse(guardado);
      if (!esObjeto(datos) || datos.version !== VERSION_TAREAS) throw new Error();
      return { ...base, guardado, tareas: leerLista(datos.tareas) };
    }

    const legado = origen.getItem(CLAVE_ANTERIOR);
    if (legado === null) return base;
    const datos: unknown = JSON.parse(legado);
    if (!Array.isArray(datos)) throw new Error();
    const ids = new Set<string>();
    const tareas: Tarea[] = [];
    for (const valor of datos) {
      const tarea = migrarTarea(valor);
      if (!tarea || ids.has(tarea.id)) continue;
      ids.add(tarea.id);
      tareas.push(tarea);
    }
    if (tareas.length !== datos.length) {
      return { ...base, tareas, legado, bloqueo: "Las tareas anteriores contienen datos incompatibles. El original se conservó y el guardado está suspendido." };
    }
    return { ...base, tareas, legado, aviso: tareas.length ? "Se recuperaron las tareas de la versión anterior." : "" };
  } catch {
    return { ...base, bloqueo: "No se pudieron leer las tareas guardadas. Los datos originales se conservaron y el guardado está suspendido." };
  }
}

export function esRespaldoLocal(tareas: Tarea[]): boolean {
  try {
    const almacen = window.localStorage;
    const esperado = JSON.stringify(tareas);
    for (let indice = 0; indice < almacen.length; indice++) {
      const clave = almacen.key(indice);
      if (!clave?.startsWith(PREFIJO_RESPALDO)) continue;
      try {
        const datos: unknown = JSON.parse(almacen.getItem(clave) ?? "null");
        if (esObjeto(datos) && datos.version === VERSION_TAREAS
          && JSON.stringify(leerLista(datos.tareas)) === esperado) return true;
      } catch {
        // Un respaldo corrupto no impide comprobar los siguientes.
      }
    }
  } catch {
    return false;
  }
  return false;
}

export function persistirTareas(carga: CargaTareas, tareas: Tarea[], reemplazar: boolean, almacen = window.localStorage): string {
  if (carga.bloqueo) throw new Error(carga.bloqueo);
  if (almacen.getItem(TAREAS_STORAGE_KEY) !== carga.guardado
    || (carga.guardado === null && almacen.getItem(CLAVE_ANTERIOR) !== (carga.legado ?? null))) {
    throw new Error("Las tareas cambiaron en otra pestaña. Recargá antes de guardar.");
  }
  if (reemplazar) {
    almacen.setItem(PREFIJO_RESPALDO + generarId(), prepararExportacion(carga.tareas, true));
  }
  const guardado = JSON.stringify({ version: VERSION_TAREAS, tareas });
  almacen.setItem(TAREAS_STORAGE_KEY, guardado);
  return guardado;
}

